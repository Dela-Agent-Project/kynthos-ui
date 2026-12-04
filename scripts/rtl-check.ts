// RTL 门禁：在真实 Chromium 里把文档站设为 dir="rtl"，检查关键组件页的
// 横向溢出、文字裁剪、图标越界、焦点环与方向键行为。
//
// 用法：node scripts/rtl-check.ts
// 前置：npm run build 之后（脚本用 vite preview 读 site/public 产物）。
// 截图写到 research/screenshots/m7-rtl/（research/ 不进仓库）。
import { mkdirSync } from 'node:fs';
import { createServer } from 'node:net';
import { join } from 'node:path';
import { chromium } from 'playwright';
import type { Page } from 'playwright';
import { preview } from 'vite';

const root = join(import.meta.dirname, '..');
const outDir = join(root, 'research', 'screenshots', 'm7-rtl');
mkdirSync(outDir, { recursive: true });

const routes = [
  { slug: 'button', path: '/components/button' },
  { slug: 'input', path: '/components/input' },
  { slug: 'select', path: '/components/select' },
  { slug: 'tabs', path: '/components/tabs' },
  { slug: 'side-nav', path: '/components/side-nav' },
  { slug: 'breadcrumbs', path: '/components/breadcrumbs' },
  { slug: 'pagination', path: '/components/pagination' },
  { slug: 'table', path: '/components/table' },
];

const failures: string[] = [];
const passes: string[] = [];

function pass(route: string, detail: string): void {
  passes.push(`${route}: ${detail}`);
}
function fail(route: string, detail: string): void {
  failures.push(`${route}: ${detail}`);
  console.error(`FAIL ${route} — ${detail}`);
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
const browser = await chromium.launch();

interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
  width: number;
  height: number;
}

async function boxes(page: Page, selector: string): Promise<Box[]> {
  return page.$$eval(selector, (nodes) =>
    nodes
      .map((node) => {
        const rect = node.getBoundingClientRect();
        return { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom, width: rect.width, height: rect.height };
      })
      .filter((box) => box.width > 0 && box.height > 0),
  );
}

function intersects(a: Box, b: Box): number {
  const width = Math.min(a.right, b.right) - Math.max(a.left, b.left);
  const height = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
  return width > 1 && height > 1 ? width * height : 0;
}

async function applyRtl(page: Page): Promise<void> {
  await page.evaluate(() => {
    document.documentElement.dir = 'rtl';
    document.documentElement.lang = 'ar';
  });
  await page.waitForTimeout(120);
}

try {
  for (const route of routes) {
    const page = await browser.newPage({ viewport: { width: 1120, height: 900 } });
    const consoleErrors: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') consoleErrors.push(message.text());
    });
    page.on('pageerror', (error) => consoleErrors.push(error.message));

    await page.goto(`${base}${route.path}`, { waitUntil: 'networkidle' });
    await page.waitForSelector('h1', { timeout: 15000 });
    await applyRtl(page);

    // 1. 页面级横向溢出。
    const overflow = await page.evaluate(() => {
      const viewport = document.documentElement.clientWidth;
      const rootScroll = document.documentElement.scrollWidth;
      const offenders = [...document.querySelectorAll('main *')]
        .filter((node) => {
          const rect = node.getBoundingClientRect();
          if (rect.width === 0) return false;
          if (!(rect.right > viewport + 1 || rect.left < -1)) return false;
          // 祖先有横向滚动/裁剪时，宽内容属于可滚动代码块这类设计，不算页面溢出。
          let parent = node.parentElement;
          while (parent != null && parent !== document.body) {
            const overflowX = getComputedStyle(parent).overflowX;
            if (overflowX === 'auto' || overflowX === 'scroll' || overflowX === 'hidden' || overflowX === 'clip') {
              return false;
            }
            parent = parent.parentElement;
          }
          return true;
        })
        .slice(0, 6)
        .map((node) => {
          const rect = node.getBoundingClientRect();
          const tag = node.tagName.toLowerCase();
          const cls = typeof node.className === 'string' ? node.className.slice(0, 80) : '';
          return `${tag}.${cls} [${Math.round(rect.left)}, ${Math.round(rect.right)}]`;
        });
      return { viewport, rootScroll, offenders };
    });
    if (overflow.rootScroll > overflow.viewport + 1) {
      fail(route.slug, `页面横向溢出 ${overflow.rootScroll}px > ${overflow.viewport}px`);
    } else if (overflow.offenders.length > 0) {
      fail(route.slug, `元素越过视口：${overflow.offenders.join(' | ')}`);
    } else {
      pass(route.slug, `无横向溢出（${overflow.viewport}px）`);
    }

    // 2. 文本裁剪 / 控件内容溢出（排除刻意截断的 ellipsis 元素）。
    const clipped = await page.evaluate(() => {
      const nodes = [...document.querySelectorAll('main button, main a, main th, main td, main [role="tab"]')];
      return nodes
        .filter((node) => (node.textContent ?? '').trim() !== '')
        .filter((node) => {
          const style = getComputedStyle(node);
          if (style.textOverflow === 'ellipsis') return false;
          if (style.overflowX === 'hidden' || style.overflowX === 'clip') return false;
          return node.scrollWidth > node.clientWidth + 2 && node.clientWidth > 0;
        })
        .slice(0, 5)
        .map((node) => `${node.tagName.toLowerCase()} "${(node.textContent ?? '').trim().slice(0, 40)}"`);
    });
    if (clipped.length > 0) fail(route.slug, `控件内容被裁剪：${clipped.join(' | ')}`);

    // 3. 图标越界与零尺寸。只检查实际渲染的图标：代码视图等 hidden 面板里的
    // SVG 没有 client rect，不应算作零尺寸缺陷。横向滚动容器里的图标允许落在
    // 视口外，与上面的页面溢出判断同一口径（表格排序图标初始就在可视区左侧）；
    // 零尺寸仍然要查，因为滚动容器里的图标也该有尺寸。
    const icons = await page.evaluate(() => {
      const viewport = document.documentElement.clientWidth;
      return [...document.querySelectorAll('main svg')]
        .filter((node) => node.getClientRects().length > 0)
        .map((node) => {
          const rect = node.getBoundingClientRect();
          let inScrollContainer = false;
          let parent = node.parentElement;
          while (parent != null && parent !== document.body) {
            const overflowX = getComputedStyle(parent).overflowX;
            if (overflowX === 'auto' || overflowX === 'scroll') {
              inScrollContainer = true;
              break;
            }
            parent = parent.parentElement;
          }
          return {
            width: rect.width,
            height: rect.height,
            right: rect.right,
            left: rect.left,
            inScrollContainer,
          };
        })
        .filter(
          (box) =>
            box.width === 0 ||
            box.height === 0 ||
            (!box.inScrollContainer && (box.right > viewport + 1 || box.left < -1)),
        )
        .slice(0, 5);
    });
    if (icons.length > 0) fail(route.slug, `${icons.length} 个图标零尺寸或越界`);
    else pass(route.slug, '图标均在视口内且有尺寸');

    // 4. 横向成员之间不重叠（面包屑 / 分页 / 标签条；这些容器是 inline-flex）。
    const overlapGroups = [
      { selector: 'nav[aria-label="Breadcrumb"] [data-slot="breadcrumb-item"]', name: 'breadcrumbs' },
      { selector: 'nav[aria-label="Pagination"] a, nav[aria-label="Pagination"] button', name: 'pagination' },
      { selector: '[role="tablist"] > *', name: 'tabs' },
    ];
    for (const group of overlapGroups) {
      const groupBoxes = await boxes(page, group.selector);
      let hit: string | null = null;
      for (let i = 0; i < groupBoxes.length; i += 1) {
        for (let j = i + 1; j < groupBoxes.length; j += 1) {
          const area = intersects(groupBoxes[i]!, groupBoxes[j]!);
          if (area > 4) {
            hit = `第 ${i + 1} 与第 ${j + 1} 项重叠 ${area.toFixed(0)}px²`;
            break;
          }
        }
        if (hit != null) break;
      }
      if (hit != null) fail(route.slug, `${group.name} ${hit}`);
    }

    // 5. 焦点环：Tab 进入页面，第一个可聚焦元素必须有可见 outline 或阴影。
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await page.keyboard.press('Tab');
    const focus = await page.evaluate(() => {
      const active = document.activeElement as HTMLElement | null;
      if (active == null) return null;
      const style = getComputedStyle(active);
      return {
        tag: active.tagName.toLowerCase(),
        label: (active.getAttribute('aria-label') ?? active.textContent ?? '').trim().slice(0, 40),
        outlineWidth: style.outlineWidth,
        outlineStyle: style.outlineStyle,
        boxShadow: style.boxShadow,
      };
    });
    const hasRing =
      focus != null &&
      ((focus.outlineStyle !== 'none' && Number.parseFloat(focus.outlineWidth) > 0) ||
        (focus.boxShadow !== 'none' && focus.boxShadow !== ''));
    if (!hasRing) fail(route.slug, `首个焦点元素无可见焦点环（${focus?.tag ?? 'none'} ${focus?.label ?? ''}）`);
    else pass(route.slug, `焦点环可见（${focus.tag} "${focus.label}"）`);

    // 6. 方向键：Tabs 左右键切换选中；Select 下键打开、Esc 关闭。
    if (route.slug === 'tabs') {
      const tablist = page.locator('[role="tablist"]').first();
      const tabs = tablist.locator('[role="tab"]');
      const count = await tabs.count();
      if (count < 2) {
        fail(route.slug, '找不到至少两个 tab');
      } else {
        const selected = () => tablist.locator('[role="tab"][aria-selected="true"]').first();
        await tabs.nth(0).click();
        const beforeText = await selected().innerText();
        await page.keyboard.press('ArrowRight');
        const afterText = await selected().innerText();
        await page.keyboard.press('ArrowLeft');
        const backText = await selected().innerText();
        if (beforeText === afterText) fail(route.slug, 'ArrowRight 未切换 tab');
        else if (backText !== beforeText) fail(route.slug, 'ArrowLeft 未回到原 tab');
        else pass(route.slug, `方向键切换正常（${beforeText} → ${afterText} → ${backText}）`);
      }
    }
    if (route.slug === 'select') {
      const trigger = page.locator('[role="combobox"]').first();
      if ((await trigger.count()) === 0) {
        fail(route.slug, '找不到 combobox 触发器');
      } else {
        await trigger.click();
        const listbox = page.locator('[role="listbox"]').first();
        const opened = (await listbox.count()) > 0 && (await listbox.isVisible());
        await page.keyboard.press('Escape');
        await page.waitForTimeout(100);
        const closed = (await page.locator('[role="listbox"]:visible').count()) === 0;
        if (!opened) fail(route.slug, '点击后 listbox 未打开');
        else if (!closed) fail(route.slug, 'Esc 未关闭 listbox');
        else pass(route.slug, 'Select 打开/关闭正常');
      }
    }

    if (consoleErrors.length > 0) fail(route.slug, `${consoleErrors.length} 条控制台错误：${consoleErrors[0]}`);
    else pass(route.slug, '控制台 0 error');

    await page.screenshot({ path: join(outDir, `${route.slug}.png`), fullPage: false });
    await page.close();
  }
} finally {
  await browser.close();
  await server.close();
}

console.log(`\nRTL check: ${passes.length} PASS, ${failures.length} FAIL`);
for (const line of passes) console.log(`PASS ${line}`);
if (failures.length > 0) {
  console.error(`\n${failures.length} 项失败：`);
  for (const line of failures) console.error(`  ${line}`);
  process.exitCode = 1;
}
