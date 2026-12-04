// 多浏览器关键路径：Chromium / WebKit / Firefox 各跑一遍文档站核心页面，
// 检查控制台 0 error、关键组件可见、主题切换生效、全局搜索可打开。
//
// 用法：node scripts/browser-check.ts [--browser chromium|webkit|firefox]
// 前置：npm run build（读取 site/public 产物）。截图写到
// research/screenshots/m7-browsers/<browser>/。
import { mkdirSync } from 'node:fs';
import { createServer } from 'node:net';
import { join } from 'node:path';
import { chromium, firefox, webkit } from 'playwright';
import type { Browser, BrowserType, Page } from 'playwright';
import { preview } from 'vite';

const args = process.argv.slice(2);
const only = args.includes('--browser') ? args[args.indexOf('--browser') + 1] : undefined;

const root = join(import.meta.dirname, '..');
const outRoot = join(root, 'research', 'screenshots', 'm7-browsers');
mkdirSync(outRoot, { recursive: true });

interface BrowserSpec {
  name: 'chromium' | 'webkit' | 'firefox';
  type: BrowserType;
}

const allBrowsers: BrowserSpec[] = [
  { name: 'chromium', type: chromium },
  { name: 'webkit', type: webkit },
  { name: 'firefox', type: firefox },
];
const browsers = only == null ? allBrowsers : allBrowsers.filter((entry) => entry.name === only);
if (browsers.length === 0) {
  console.error(`未知浏览器：${only ?? '(none)'}（chromium / webkit / firefox）`);
  process.exit(1);
}

const previewPort = await new Promise<number>((resolvePort, rejectPort) => {
  let attempts = 0;
  const tryPort = () => {
    attempts += 1;
    if (attempts > 20) {
      rejectPort(new Error('找不到可用的 preview 端口（4200–4799）'));
      return;
    }
    const port = 4200 + Math.floor(Math.random() * 600);
    const probe = createServer();
    probe.once('error', tryPort);
    probe.listen(port, '127.0.0.1', () => probe.close(() => resolvePort(port)));
  };
  tryPort();
});

const server = await preview({
  configFile: join(root, 'vite.config.ts'),
  preview: { host: '127.0.0.1', port: previewPort, strictPort: true },
});
const base = `http://127.0.0.1:${previewPort}`;

const failures: string[] = [];
const passes: string[] = [];

function record(browserName: string, label: string, ok: boolean, detail: string): void {
  const line = `[${browserName}] ${label}: ${detail}`;
  if (ok) {
    passes.push(line);
    console.log(`PASS ${line}`);
  } else {
    failures.push(line);
    console.error(`FAIL ${line}`);
  }
}

// 页头品牌选择器是 Kynthos Select（自定义 listbox），不是原生 <select>：
// 选项只在展开后的 portal 里出现，必须点开触发器再数 [role="option"]。
async function countBrandOptions(page: Page): Promise<number> {
  const trigger = page.locator('#brand-select');
  if ((await trigger.count()) === 0) return 0;
  await trigger.click();
  await page
    .locator('[role="listbox"]:visible')
    .first()
    .waitFor({ state: 'visible', timeout: 5000 })
    .catch(() => {});
  const count = await page.locator('[role="option"]:visible').count();
  await page.keyboard.press('Escape');
  return count;
}

// WebKit 不识别 Chrome 的 interactive-widget 视口提示，会按未知参数打印一条
// 控制台错误。该提示只改变 Chrome Android 虚拟键盘的缩放方式，WebKit 忽略它
// 不会产生行为差异；只豁免这一条原文，其他控制台错误仍照常失败。
const ignoredConsoleErrors = [
  /^Viewport argument key "interactive-widget" not recognized and ignored\.$/,
];

function isIgnoredConsoleError(text: string): boolean {
  return ignoredConsoleErrors.some((pattern) => pattern.test(text));
}

async function withPage(
  browser: Browser,
  browserName: string,
  route: string,
  fn: (page: Page) => Promise<void>,
): Promise<void> {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error' && !isIgnoredConsoleError(message.text())) errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.goto(`${base}${route}`, { waitUntil: 'networkidle' });
    await page.waitForSelector('main h1', { timeout: 20000 });
    await fn(page);
    await page.screenshot({
      path: join(outRoot, browserName, `${route.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'home'}.png`),
      fullPage: false,
    });
  } catch (error) {
    record(browserName, route, false, error instanceof Error ? error.message : String(error));
  }
  record(browserName, `${route} console`, errors.length === 0, errors.length === 0 ? '0 error' : `${errors.length} error: ${errors[0]}`);
  await page.close();
}

try {
  for (const spec of browsers) {
    mkdirSync(join(outRoot, spec.name), { recursive: true });
    let browser: Browser;
    try {
      browser = await spec.type.launch();
    } catch (error) {
      record(spec.name, 'launch', false, `浏览器启动失败：${error instanceof Error ? error.message : String(error)}`);
      continue;
    }
    try {
      // 首页：标题、7 个品牌、明暗切换。
      await withPage(browser, spec.name, '/', async (page) => {
        const brandCount = await countBrandOptions(page);
        record(spec.name, 'home brands', brandCount === 7, `${brandCount} options`);
        await page.locator('button[aria-label="Dark"]').click();
        const dark = await page.evaluate(() => document.documentElement.style.colorScheme);
        record(spec.name, 'home theme dark', dark === 'dark', `colorScheme=${dark}`);
        await page.locator('button[aria-label="Light"]').click();
        const light = await page.evaluate(() => document.documentElement.style.colorScheme);
        record(spec.name, 'home theme light', light === 'light', `colorScheme=${light}`);
      });

      await withPage(browser, spec.name, '/components/button', async (page) => {
        const buttons = await page.locator('main button:visible').count();
        record(spec.name, 'button visible', buttons > 0, `${buttons} visible buttons`);
      });

      await withPage(browser, spec.name, '/components/select', async (page) => {
        const trigger = page.locator('main [role="combobox"]').first();
        const visible = (await trigger.count()) > 0 && (await trigger.isVisible());
        record(spec.name, 'select visible', visible, visible ? 'combobox visible' : 'combobox missing');
        if (visible) {
          await trigger.click();
          const listbox = page.locator('[role="listbox"]:visible').first();
          const open = (await listbox.count()) > 0;
          record(spec.name, 'select opens', open, open ? 'listbox visible' : 'listbox missing');
          await page.keyboard.press('Escape');
        }
      });

      await withPage(browser, spec.name, '/components/dialog', async (page) => {
        const trigger = page.getByRole('button', { name: 'Edit profile' }).first();
        const visible = (await trigger.count()) > 0 && (await trigger.isVisible());
        record(spec.name, 'dialog trigger', visible, visible ? 'trigger visible' : 'trigger missing');
        if (visible) {
          await trigger.click();
          const dialog = page.locator('[role="dialog"]:visible').first();
          const open = (await dialog.count()) > 0;
          record(spec.name, 'dialog opens', open, open ? 'dialog visible' : 'dialog missing');
          await page.keyboard.press('Escape');
          await page.waitForTimeout(150);
          const closed = (await page.locator('[role="dialog"]:visible').count()) === 0;
          record(spec.name, 'dialog closes', closed, closed ? 'Escape closed dialog' : 'dialog still open');
        }
      });

      await withPage(browser, spec.name, '/components/table', async (page) => {
        const tables = await page.locator('main table:visible').count();
        record(spec.name, 'table visible', tables > 0, `${tables} tables`);
      });

      await withPage(browser, spec.name, '/themes', async (page) => {
        const brandCount = await countBrandOptions(page);
        record(spec.name, 'themes brands', brandCount === 7, `${brandCount} brand options`);
        const colorInputs = await page.locator('input[type="color"]').count();
        record(spec.name, 'theme editor', colorInputs === 4, `${colorInputs} color inputs`);
      });

      // CommandPalette：从首页用 Ctrl/Cmd+K 打开。
      await withPage(browser, spec.name, '/', async (page) => {
        await page.keyboard.press('Control+k');
        const dialog = page.locator('[role="dialog"]:visible').first();
        const paletteVisible = await dialog.isVisible().catch(() => false);
        record(spec.name, 'command palette', paletteVisible, paletteVisible ? 'dialog visible' : 'dialog missing');
        if (paletteVisible) {
          const input = page.locator('[role="dialog"] input').first();
          record(spec.name, 'command palette input', await input.isVisible(), 'search input visible');
          await page.keyboard.press('Escape');
        }
      });
    } finally {
      await browser.close();
    }
  }
} finally {
  await server.close();
}

console.log(`\nBrowser check: ${passes.length} PASS, ${failures.length} FAIL`);
if (failures.length > 0) {
  console.error(`\n${failures.length} 项失败：`);
  for (const line of failures) console.error(`  ${line}`);
  process.exitCode = 1;
}
