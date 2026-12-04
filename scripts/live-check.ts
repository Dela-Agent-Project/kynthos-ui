// 线上抽查：部署后打开 ui.changyo.me 的关键路由，确认 HTTP 200、7 品牌、
// 搜索入口存在、控制台 0 error。
//
// 用法：node scripts/live-check.ts [--base https://ui.changyo.me] [--no-proxy]
// 截图写到 research/screenshots/m7-live/。
// 本机系统代理关闭后 Chromium 仍可能指向失效的 127.0.0.1:10808；--no-proxy 让浏览器直连。
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright';

const args = process.argv.slice(2);
const baseIndex = args.indexOf('--base');
const base = (baseIndex >= 0 ? args[baseIndex + 1] : undefined) ?? 'https://ui.changyo.me';

const outDir = join(import.meta.dirname, '..', 'research', 'screenshots', 'm7-live');
mkdirSync(outDir, { recursive: true });

const routes = [
  { slug: 'home', path: '/' },
  { slug: 'button', path: '/components/button' },
  { slug: 'chat', path: '/components/chat' },
  { slug: 'swipe', path: '/components/swipe' },
  { slug: 'themes', path: '/themes' },
  { slug: 'changelog', path: '/changelog' },
];

const failures: string[] = [];
const passes: string[] = [];

function record(label: string, ok: boolean, detail: string): void {
  const line = `${label}: ${detail}`;
  if (ok) {
    passes.push(line);
    console.log(`PASS ${line}`);
  } else {
    failures.push(line);
    console.error(`FAIL ${line}`);
  }
}

const browser = await chromium.launch(
  args.includes('--no-proxy')
    ? {
        args: [
          '--no-proxy-server',
          '--proxy-server=direct://',
          '--proxy-bypass-list=*',
        ],
      }
    : undefined,
);
try {
  for (const route of routes) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    const errors: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    page.on('pageerror', (error) => errors.push(error.message));

    try {
      const response = await page.goto(`${base}${route.path}`, {
        waitUntil: 'networkidle',
        timeout: 45000,
      });
      record(`${route.path} status`, response?.status() === 200, `HTTP ${response?.status() ?? 'no response'}`);
      await page.waitForSelector('main h1', { timeout: 20000 });
      record(`${route.path} heading`, true, 'main h1 visible');

      if (route.slug === 'home') {
        // 页头品牌选择器是 Kynthos Select（自定义 listbox），选项只在展开后出现。
        const trigger = page.locator('#brand-select');
        let brands = 0;
        if ((await trigger.count()) > 0) {
          await trigger.click();
          await page
            .locator('[role="listbox"]:visible')
            .first()
            .waitFor({ state: 'visible', timeout: 5000 })
            .catch(() => {});
          brands = await page.locator('[role="option"]:visible').count();
          await page.keyboard.press('Escape');
        }
        record('home brands', brands === 7, `${brands} options`);
        // 触发器用可见文字命名（桌面端为 “Search Ctrl K”），见 WCAG 2.5.3。
        const search = page.getByRole('button', { name: /^Search/ });
        const searchVisible = (await search.count()) > 0 && (await search.first().isVisible());
        record('home search button', searchVisible, searchVisible ? 'visible' : 'missing');
      }

      await page.screenshot({ path: join(outDir, `${route.slug}.png`), fullPage: false });
    } catch (error) {
      record(route.path, false, error instanceof Error ? error.message : String(error));
    }

    record(`${route.path} console`, errors.length === 0, errors.length === 0 ? '0 error' : `${errors.length} error: ${errors[0]}`);
    await page.close();
  }
} finally {
  await browser.close();
}

console.log(`\nLive check: ${passes.length} PASS, ${failures.length} FAIL (${base})`);
if (failures.length > 0) {
  console.error(`\n${failures.length} 项失败：`);
  for (const line of failures) console.error(`  ${line}`);
  process.exitCode = 1;
}
