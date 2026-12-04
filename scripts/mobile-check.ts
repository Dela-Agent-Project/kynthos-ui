// 移动端门禁：用真实的触摸上下文（375×812 / 390×844 / 横屏）跑文档站，
// 检查页面级横向溢出、重复 id、粘性页头高度、输入框字号、站点层触控目标、
// 移动抽屉与全局搜索的开合/排序，以及矮视口下 CommandPalette 是否完整可见。
//
// 用法：
//   node scripts/mobile-check.ts                # build + 全量 111 路由
//   node scripts/mobile-check.ts --skip-build   # 复用 site/public
//   node scripts/mobile-check.ts --routes /,/components/table
//   node scripts/mobile-check.ts --width 375    # 只跑一个宽度
//
// 前置：npm run build（或用 --skip-build 复用现有产物）。截图与 JSON 报告写到
// research/mobile-check/（research/ 不进仓库）。
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { join } from 'node:path';
import { chromium } from 'playwright';
import type { Browser, Page } from 'playwright';
import { build, preview } from 'vite';

const args = process.argv.slice(2);
function arg(name: string, fallback?: string): string | undefined {
  const index = args.indexOf(`--${name}`);
  return index >= 0 ? args[index + 1] : fallback;
}
const hasFlag = (name: string) => args.includes(`--${name}`);

const root = join(import.meta.dirname, '..');
const outDir = join(root, 'research', 'mobile-check');
mkdirSync(outDir, { recursive: true });

// 组件路由从 .doc.ts 的 slug 读取，与 a11y-check 保持一致。
const staticRoutes = ['/', '/components', '/foundations', '/tokens', '/themes', '/changelog'];
function componentRoutes(): string[] {
  const docsDir = join(root, 'site', 'src', 'components');
  const slugs: string[] = [];
  for (const dir of readdirSync(docsDir)) {
    const folder = join(docsDir, dir);
    for (const file of readdirSync(folder).filter((entry) => entry.endsWith('.doc.ts'))) {
      const source = readFileSync(join(folder, file), 'utf8');
      const match = source.match(/\bslug:\s*'([^']+)'/);
      if (!match?.[1]) throw new Error(`${join(folder, file)} 里找不到 slug`);
      slugs.push(`/components/${match[1]}`);
    }
  }
  return slugs.sort();
}
const routesArg = arg('routes');
const routes = routesArg
  ? routesArg.split(',').map((route) => route.trim()).filter(Boolean)
  : [...staticRoutes, ...componentRoutes()];

const widths = (arg('width') ?? '375')
  .split(',')
  .map((value) => Number.parseInt(value, 10))
  .filter((value) => Number.isFinite(value));

if (!hasFlag('skip-build')) {
  console.log('building site…');
  await build({ configFile: join(root, 'vite.config.ts') });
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

const browser: Browser = await chromium.launch({
  args: ['--no-proxy-server', '--proxy-server=direct://', '--proxy-bypass-list=*'],
});

interface Failure {
  route: string;
  width: number;
  kind: string;
  detail: string;
}
const failures: Failure[] = [];
const passes: string[] = [];
const pageHeights: Record<string, number> = {};

function fail(route: string, width: number, kind: string, detail: string): void {
  failures.push({ route, width, kind, detail });
  console.error(`FAIL ${route} @${width} [${kind}] ${detail}`);
}
function pass(route: string, width: number, detail: string): void {
  passes.push(`${route} @${width}: ${detail}`);
}

async function newPage(width: number, height = 812): Promise<Page> {
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2,
  });
  page.setDefaultTimeout(15000);
  return page;
}

interface RouteAudit {
  viewport: number;
  scrollWidth: number;
  headerHeight: number;
  duplicateIds: string[];
  smallInputs: { tag: string; size: number; label: string }[];
  smallTargets: { tag: string; label: string; width: number; height: number }[];
  smallTargetsInDemos: number;
  labelMismatches: string[];
}

function collectAudit(page: Page): Promise<RouteAudit> {
  return page.evaluate(() => {
    const duplicateIds = (() => {
      const seen = new Map<string, number>();
      for (const node of document.querySelectorAll('[id]')) {
        const id = node.getAttribute('id');
        if (id == null || id === '') continue;
        seen.set(id, (seen.get(id) ?? 0) + 1);
      }
      return [...seen.entries()].filter(([, count]) => count > 1).map(([id, count]) => `${id} ×${count}`);
    })();

    const smallInputs: { tag: string; size: number; label: string }[] = [];
    const inputSelector =
      'input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="file"]):not([type="submit"]):not([type="button"]), textarea, select';
    for (const element of document.querySelectorAll<HTMLElement>(inputSelector)) {
      const rect = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      if (rect.width === 0 || rect.height === 0) continue;
      if (style.visibility === 'hidden' || style.display === 'none') continue;
      const size = Number.parseFloat(style.fontSize);
      if (size >= 16) continue;
      const label =
        element.getAttribute('aria-label') ??
        element.getAttribute('placeholder') ??
        (element.closest('label')?.textContent ?? '').trim().slice(0, 40);
      smallInputs.push({ tag: element.tagName.toLowerCase(), size, label: label || '(unnamed)' });
    }

    const smallTargets: { tag: string; label: string; width: number; height: number }[] = [];
    let smallTargetsInDemos = 0;
    const targetSelector =
      'button, [role="button"], summary, [role="tab"], a, input:not([type="hidden"]), select, textarea';
    for (const element of document.querySelectorAll<HTMLElement>(targetSelector)) {
      const rect = element.getBoundingClientRect();
      // 1×1 的跳过链接（sr-only）不是指针目标；展开后才可点。
      if (rect.width <= 1 || rect.height <= 1) continue;
      const style = getComputedStyle(element);
      if (style.visibility === 'hidden' || style.display === 'none') continue;
      if (element.closest('[aria-hidden="true"], [inert]') != null) continue;
      const type = element.getAttribute('type');
      if (
        element.tagName === 'INPUT' &&
        (type === 'checkbox' || type === 'radio' || type === 'range' || type === 'file')
      ) {
        // 这些控件的命中区由相邻的透明层扩大，单独量原生框会误报。
        continue;
      }
      // WCAG 2.5.8 的行内链接例外。
      if (element.tagName === 'A' && style.display === 'inline') continue;
      if (rect.width < 24 || rect.height < 24) {
        if (element.closest('[data-demo-frame], [data-slot="demo-source"], #props-playground') != null) {
          smallTargetsInDemos += 1;
          continue;
        }
        const label = (
          element.getAttribute('aria-label') ??
          element.textContent ??
          element.getAttribute('title') ??
          ''
        )
          .trim()
          .slice(0, 40);
        smallTargets.push({
          tag: element.tagName.toLowerCase(),
          label: label || '(unnamed)',
          width: Math.round(rect.width),
          height: Math.round(rect.height),
        });
      }
    }

    const labelMismatches: string[] = [];
    for (const label of document.querySelectorAll<HTMLLabelElement>('label[for]')) {
      const id = label.getAttribute('for');
      if (id == null) continue;
      const target = document.getElementById(id);
      if (target == null) {
        labelMismatches.push(`label[for="${id}"] 找不到控件`);
        continue;
      }
      const labelFrame = label.closest('[data-demo-frame]');
      const targetFrame = target.closest('[data-demo-frame]');
      if (labelFrame != null && targetFrame != null && labelFrame !== targetFrame) {
        labelMismatches.push(`label[for="${id}"] 指向另一帧的控件（重复 id）`);
      }
    }

    const header = document.querySelector('header');
    return {
      viewport: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
      headerHeight: header == null ? 0 : Math.round(header.getBoundingClientRect().height),
      duplicateIds,
      smallInputs: smallInputs.slice(0, 8),
      smallTargets: smallTargets.slice(0, 8),
      smallTargetsInDemos,
      labelMismatches: labelMismatches.slice(0, 5),
    };
  });
}

async function closeOverlays(page: Page): Promise<void> {
  await page.keyboard.press('Escape').catch(() => {});
  await page.waitForTimeout(120);
}

try {
  for (const width of widths) {
    for (const route of routes) {
      const page = await newPage(width);
      const consoleErrors: string[] = [];
      page.on('console', (message) => {
        if (message.type() === 'error') consoleErrors.push(message.text());
      });
      page.on('pageerror', (error) => consoleErrors.push(error.message));

      try {
        await page.goto(`${base}${route}`, { waitUntil: 'networkidle' });
        await page.waitForSelector('h1', { timeout: 15000 });
        const audit = await collectAudit(page);
        pageHeights[`${width}${route}`] = await page.evaluate(
          () => Math.round(document.documentElement.scrollHeight),
        );

        if (audit.scrollWidth > audit.viewport + 1) {
          fail(route, width, 'overflow', `页面横向溢出 ${audit.scrollWidth}px > ${audit.viewport}px`);
          await page.screenshot({ path: join(outDir, `overflow-${width}-${route.replaceAll('/', '_') || 'home'}.png`) });
        }
        if (audit.headerHeight > 64) {
          fail(route, width, 'header', `粘性页头 ${audit.headerHeight}px，目标 ≤64px`);
        }
        if (audit.duplicateIds.length > 0) {
          fail(route, width, 'duplicate-id', audit.duplicateIds.join('；'));
        }
        if (audit.labelMismatches.length > 0) {
          fail(route, width, 'label', audit.labelMismatches.join('；'));
        }
        if (audit.smallInputs.length > 0) {
          fail(
            route,
            width,
            'input-font',
            audit.smallInputs
              .map((entry) => `${entry.tag} ${entry.size}px "${entry.label}"`)
              .join('；'),
          );
        }
        if (audit.smallTargets.length > 0) {
          fail(
            route,
            width,
            'target',
            audit.smallTargets
              .map((entry) => `${entry.tag} ${entry.width}×${entry.height} "${entry.label}"`)
              .join('；'),
          );
        }
        if (consoleErrors.length > 0) {
          fail(route, width, 'console', `${consoleErrors.length} 条：${consoleErrors[0]}`);
        }
        if (
          audit.scrollWidth <= audit.viewport + 1 &&
          audit.headerHeight <= 64 &&
          audit.duplicateIds.length === 0 &&
          audit.labelMismatches.length === 0 &&
          audit.smallInputs.length === 0 &&
          audit.smallTargets.length === 0 &&
          consoleErrors.length === 0
        ) {
          pass(route, width, `无溢出、页头 ${audit.headerHeight}px、输入 ≥16px、站点目标 ≥24px`);
        }

        // 只在首条路由上验证一次全局壳层交互。
        if (route === '/' && width === 375) {
          const trigger = page.locator('header button[aria-label="Open navigation menu"]');
          if ((await trigger.count()) === 0) {
            fail(route, width, 'menu', '找不到移动导航触发按钮');
          } else {
            await trigger.click();
            const drawer = page.locator('[data-slot="mobile-nav-content"]');
            await drawer.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
            if (!(await drawer.isVisible())) {
              fail(route, width, 'menu', '点击后抽屉未打开');
            } else {
              const links = drawer.locator('nav[aria-label="Mobile"] a');
              if ((await links.count()) !== 5) {
                fail(route, width, 'menu', `抽屉导航项 ${await links.count()} 个，预期 5`);
              }
              const brandTrigger = page.locator('#brand-select-mobile');
              if ((await brandTrigger.count()) === 0) {
                fail(route, width, 'menu', '抽屉里没有品牌选择器');
              } else {
                await brandTrigger.click();
                await page.locator('[role="listbox"]:visible').first().waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
                const options = await page.locator('[role="option"]:visible').count();
                if (options !== 7) fail(route, width, 'menu', `品牌选项 ${options} 个，预期 7`);
                await closeOverlays(page);
              }
              const modes = drawer.locator('[role="group"][aria-label="Color mode"] button');
              if ((await modes.count()) !== 3) {
                fail(route, width, 'menu', `明暗按钮 ${await modes.count()} 个，预期 3`);
              }
              await page.keyboard.press('Escape');
              await page.waitForTimeout(200);
              if (await drawer.isVisible().catch(() => false)) {
                fail(route, width, 'menu', 'Escape 未关闭抽屉');
              }
              if (!(await trigger.evaluate((element) => document.activeElement === element))) {
                fail(route, width, 'menu', '关闭抽屉后焦点没有回到触发按钮');
              }
            }
          }

          const search = page.locator('header').getByRole('button', { name: /^Search/ });
          if ((await search.count()) === 0) {
            fail(route, width, 'search', '找不到全局搜索按钮');
          } else {
            const box = await search.boundingBox();
            if (box == null || box.width < 40 || box.height < 40) {
              fail(route, width, 'search', `搜索按钮 ${Math.round(box?.width ?? 0)}×${Math.round(box?.height ?? 0)}，目标 40×40`);
            }
            await search.click();
            const input = page.locator('[data-slot="command-palette-search"]');
            await input.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
            if (!(await input.isVisible())) {
              fail(route, width, 'search', '点击后搜索面板未打开');
            } else {
              await input.fill('table');
              await page.waitForTimeout(150);
              const first = page.locator('[data-slot="command-palette-option"]').first();
              const text = (await first.innerText().catch(() => '')) || '';
              if (!text.startsWith('Table')) {
                fail(route, width, 'search', `输入 table 后首项是 "${text.split('\n')[0] ?? ''}"，预期 Table`);
              }
              await page.keyboard.press('Escape');
              await page.waitForTimeout(150);
            }
          }

          const viewportMeta = await page
            .locator('meta[name="viewport"]')
            .getAttribute('content');
          if (!(viewportMeta ?? '').includes('viewport-fit=cover')) {
            fail(route, width, 'safe-area', 'viewport 缺少 viewport-fit=cover');
          }
        }

        if (route === '/components/table' && width === 375) {
          const details = page.locator('main details').first();
          if ((await details.count()) > 0) {
            await details.locator('summary').click();
            await page.waitForTimeout(150);
            const active = details.locator('[aria-current="page"]').first();
            const visible = await active.isVisible().catch(() => false);
            if (!visible) {
              fail(route, width, 'components-nav', '展开 All components 后当前项不在可视区');
            } else {
              const inView = await active.evaluate((element) => {
                const nav = element.closest('nav');
                if (nav == null) return false;
                const item = element.getBoundingClientRect();
                const box = nav.getBoundingClientRect();
                return item.top >= box.top - 1 && item.bottom <= Math.min(box.bottom, window.innerHeight) + 1;
              });
              if (!inView) fail(route, width, 'components-nav', '当前项在导航容器之外');
            }
          }
        }
      } catch (error) {
        fail(route, width, 'load', error instanceof Error ? error.message : String(error));
      } finally {
        await closeOverlays(page);
        await page.close();
      }
    }
  }

  // 横屏/矮视口：搜索面板必须完整落在视口内。
  const landscape = await newPage(812, 375);
  const landscapeErrors: string[] = [];
  landscape.on('console', (message) => {
    if (message.type() === 'error') landscapeErrors.push(message.text());
  });
  landscape.on('pageerror', (error) => landscapeErrors.push(error.message));
  try {
    await landscape.goto(`${base}/`, { waitUntil: 'networkidle' });
    await landscape.locator('header').getByRole('button', { name: /^Search/ }).click();
    const panel = landscape.locator('[data-slot="command-palette"]');
    await panel.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
    const box = await panel.boundingBox();
    if (box == null) {
      fail('/', 812, 'palette', '横屏下搜索面板未出现');
    } else if (box.y < 0 || box.y + box.height > 375 + 1) {
      fail('/', 812, 'palette', `搜索面板 ${Math.round(box.y)}–${Math.round(box.y + box.height)}px 超出 375px 视口`);
    } else {
      pass('/', 812, `横屏搜索面板完整可见（${Math.round(box.height)}px）`);
    }
    if (landscapeErrors.length > 0) {
      fail('/', 812, 'console', `${landscapeErrors.length} 条：${landscapeErrors[0]}`);
    }
  } catch (error) {
    fail('/', 812, 'palette', error instanceof Error ? error.message : String(error));
  } finally {
    await landscape.close();
  }
} finally {
  await browser.close();
  await server.close();
}

writeFileSync(
  join(outDir, 'report.json'),
  JSON.stringify({ routes: routes.length, widths, failures, passes, pageHeights }, null, 2),
);

console.log(`\nMobile check: ${passes.length} PASS, ${failures.length} FAIL`);
console.log(`报告：${join(outDir, 'report.json')}`);
if (failures.length > 0) {
  console.error(`\n${failures.length} 项失败：`);
  for (const entry of failures.slice(0, 60)) {
    console.error(`  ${entry.route} @${entry.width} [${entry.kind}] ${entry.detail}`);
  }
  if (failures.length > 60) console.error(`  …其余 ${failures.length - 60} 项见报告`);
  process.exitCode = 1;
}
