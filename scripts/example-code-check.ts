// 示例代码门禁：在真实浏览器里逐个打开组件页的示例 Code 视图，
// 断言「一个示例一段代码」——渲染出来的源码必须与构建期拆出的片段逐字一致，
// 同一时刻只有一张卡片处于 Code 视图，且全程没有控制台报错。
// 另在第一个路由上钉死三件事：复制按钮写入的是该示例源码；键盘能滚动代码区；
// 明暗两态各自解析到自己的 shiki 变量（内联色一旦回来，暗色会静默退回亮色配色）。
//
// 用法：
//   node scripts/example-code-check.ts                # build + 全部组件路由
//   node scripts/example-code-check.ts --skip-build   # 复用 site/public
//   node scripts/example-code-check.ts --routes /components/button,/components/tabs
//   node scripts/example-code-check.ts --limit 5      # 只跑前 5 个路由
//
// 前置：npm run build（或用 --skip-build 复用现有产物）。
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { basename, join } from 'node:path';
import { chromium } from 'playwright';
import type { Browser, Page } from 'playwright';
import { build, preview } from 'vite';
import { extractDemoSources } from './demo-source-extract.ts';

const args = process.argv.slice(2);
function arg(name: string, fallback?: string): string | undefined {
  const index = args.indexOf(`--${name}`);
  return index >= 0 ? args[index + 1] : fallback;
}
const hasFlag = (name: string) => args.includes(`--${name}`);

const root = join(import.meta.dirname, '..');
const outDir = join(root, 'research', 'example-code-check');
mkdirSync(outDir, { recursive: true });

const docsDir = join(root, 'site', 'src', 'components');

interface RouteEntry {
  route: string;
  file: string;
}

/** 组件路由与 demo 文件：目录名去掉连字符后与 slug 对齐（dropdown-menu ↔ DropdownMenu）。 */
function componentRoutes(): RouteEntry[] {
  const entries: RouteEntry[] = [];
  for (const dir of readdirSync(docsDir)) {
    const folder = join(docsDir, dir);
    if (!statSync(folder).isDirectory()) continue;
    for (const file of readdirSync(folder).filter((name) => name.endsWith('.doc.ts'))) {
      const source = readFileSync(join(folder, file), 'utf8');
      const match = source.match(/\bslug:\s*'([^']+)'/);
      if (!match?.[1]) throw new Error(`${join(folder, file)} 里找不到 slug`);
      const demoFile = join(folder, file.replace('.doc.ts', '.demo.tsx'));
      entries.push({ route: `/components/${match[1]}`, file: demoFile });
    }
  }
  return entries.sort((left, right) => left.route.localeCompare(right.route));
}

const routesArg = arg('routes');
const limit = Number.parseInt(arg('limit', '') ?? '', 10);
const allRoutes = componentRoutes();
const routes = routesArg
  ? routesArg
      .split(',')
      .map((route) => route.trim())
      .filter(Boolean)
      .map((route) => {
        const entry = allRoutes.find((candidate) => candidate.route === route);
        if (entry == null) throw new Error(`找不到路由 ${route} 对应的 demo 文件`);
        return entry;
      })
  : Number.isFinite(limit)
    ? allRoutes.slice(0, limit)
    : allRoutes;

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

/** shiki 输出里的换行与缩进会随窗口宽度变化；比较内容时去掉所有空白。 */
function squash(text: string): string {
  return text.replaceAll(/\s+/g, '');
}

const failures: string[] = [];
const checked: Array<{ route: string; demos: number }> = [];
const browser: Browser = await chromium.launch();

try {
  for (const entry of routes) {
    const expected = extractDemoSources(readFileSync(entry.file, 'utf8'), entry.file);
    const context = await browser.newContext({
      viewport: { width: 1280, height: 900 },
      permissions: ['clipboard-read', 'clipboard-write'],
    });
    const page: Page = await context.newPage();
    const consoleErrors: string[] = [];
    const scriptRequests: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') consoleErrors.push(message.text());
    });
    page.on('pageerror', (error) => consoleErrors.push(`pageerror: ${error.message}`));
    page.on('request', (request) => {
      if (request.resourceType() === 'script') scriptRequests.push(request.url());
    });

    await page.goto(`${base}${entry.route}`, { waitUntil: 'networkidle' });

    const ids = await page.$$eval('[data-demo]', (nodes) =>
      nodes
        .map((node) => node.getAttribute('data-demo'))
        .filter((id): id is string => Boolean(id)),
    );
    if (ids.length === 0) {
      failures.push(`${entry.route}: 页面上没有 [data-demo]`);
      await context.close();
      continue;
    }

    let demoCount = 0;
    let opened = 0;
    for (const id of ids) {
      const card = page.locator(`[data-demo="${id}"]`);
      const codeTab = card.getByRole('tab', { name: /code/i });
      if ((await codeTab.count()) !== 1) {
        failures.push(`${entry.route}#${id}: 找不到唯一的 Code tab`);
        continue;
      }
      const scriptsBefore = scriptRequests.length;
      await codeTab.click();
      const panel = card.locator('[data-slot="demo-source"] .shiki');
      try {
        await panel.waitFor({ timeout: 15000 });
      } catch {
        const alert = await card.locator('[data-slot="demo-source"] [role="alert"]').innerText();
        failures.push(`${entry.route}#${id}: 代码面板没有渲染出源码 — ${alert || '超时'}`);
        continue;
      }
      const rendered = await panel.innerText();
      // 折叠态的代码块是滚动区域：shiki 给 <pre> 写了 tabindex，键盘用户才滚得动。
      const tabIndex = await panel.getAttribute('tabindex');
      if (tabIndex !== '0') {
        failures.push(`${entry.route}#${id}: 代码面板 <pre> 的 tabindex 是 ${tabIndex}，键盘无法滚动`);
      }
      // 行号来自 CSS 伪元素，不进 innerText，所以要单独确认它真的在渲染。
      const lineNumber = await panel.evaluate((node) => {
        const line = node.querySelector('.line');
        return line == null ? null : getComputedStyle(line, '::before').content;
      });
      if (lineNumber == null || lineNumber === 'none' || lineNumber === 'normal') {
        failures.push(`${entry.route}#${id}: 代码面板没有渲染行号（.line::before content = ${lineNumber}）`);
      }
      // 文件名行必须在 .shiki 之外，既标出源码出处，也不混进被逐字比对的源码里。
      const fileName = (await card.locator('[data-slot="demo-source"] > p').innerText()).trim();
      if (fileName !== basename(entry.file)) {
        failures.push(`${entry.route}#${id}: 代码面板顶部的文件名是 ${fileName}，应为 ${basename(entry.file)}`);
      }
      const want = expected[id];
      if (want == null) {
        failures.push(`${entry.route}#${id}: 构建期没有拆出这个示例的片段`);
        continue;
      }
      if (squash(rendered) !== squash(want)) {
        failures.push(
          `${entry.route}#${id}: 渲染的源码与拆出的片段不一致（渲染 ${rendered.length} 字 / 期望 ${want.length} 字）`,
        );
      }
      opened += 1;
      // 源码片段与高亮器都必须是按需加载：第一次打开 Code 一定会多出脚本请求。
      if (opened === 1 && scriptRequests.length <= scriptsBefore) {
        failures.push(`${entry.route}#${id}: 打开 Code 没有触发任何新的脚本请求（源码或高亮器被打进了首屏）`);
      }
      // 每张卡片有独立的标签页状态：打开这一张不能顺手把别人的代码也翻出来。
      const visiblePanels = await page.locator('[data-slot="demo-source"]:not([hidden])').count();
      if (visiblePanels !== opened) {
        failures.push(
          `${entry.route}#${id}: 已打开 ${opened} 张卡片，却有 ${visiblePanels} 个可见代码面板`,
        );
      }
      demoCount += 1;
    }

    // 复制按钮必须把当前示例的源码写进剪贴板（只在第一个路由上验证，省时间）。
    if (checked.length === 0 && ids[0] != null) {
      const card = page.locator(`[data-demo="${ids[0]}"]`);
      await card.getByRole('button', { name: /copy code/i }).click();
      const clipboard = await page.evaluate(() => navigator.clipboard.readText());
      if (squash(clipboard) !== squash(expected[ids[0]] ?? '')) {
        failures.push(`${entry.route}#${ids[0]}: 复制按钮写入的内容不是该示例源码`);
      }

      // 明暗必须各自解析到自己的 shiki 变量：内联色一旦回来，暗色会静默退回亮色配色，
      // 只有对比度门禁能发现，这里直接钉死「计算色 == 该主题的变量值」。
      for (const theme of ['light', 'dark'] as const) {
        const themed = await browser.newContext({ viewport: { width: 1280, height: 900 } });
        await themed.addInitScript((value) => {
          localStorage.setItem('kynthos-theme', value);
        }, theme);
        const themedPage = await themed.newPage();
        await themedPage.goto(`${base}${entry.route}`, { waitUntil: 'networkidle' });
        const themedCard = themedPage.locator(`[data-demo="${ids[0]}"]`);
        await themedCard.getByRole('tab', { name: /code/i }).click();
        const themedPanel = themedCard.locator('[data-slot="demo-source"] .shiki');
        try {
          await themedPanel.waitFor({ timeout: 15000 });
        } catch {
          failures.push(`${entry.route}#${ids[0]} (${theme}): 代码面板没有渲染出源码`);
          await themed.close();
          continue;
        }
        const wrong = await themedPanel.evaluate((node, variable) => {
          const toRgb = (hex: string) => {
            const clean = hex.replace('#', '');
            const full = clean.length === 3 ? clean.replaceAll(/(.)/g, '$1$1') : clean;
            return `rgb(${[0, 2, 4].map((i) => Number.parseInt(full.slice(i, i + 2), 16)).join(', ')})`;
          };
          const bad: string[] = [];
          for (const span of node.querySelectorAll('span[style]')) {
            const declared = getComputedStyle(span).getPropertyValue(variable).trim();
            if (!declared.startsWith('#')) continue;
            const got = getComputedStyle(span).color;
            if (got !== toRgb(declared)) bad.push(`${declared} → ${got}`);
          }
          return bad;
        }, `--shiki-${theme}`);
        if (wrong.length > 0) {
          failures.push(
            `${entry.route}#${ids[0]} (${theme}): ${wrong.length} 个 token 的计算色不是 --shiki-${theme}（${wrong.slice(0, 3).join('；')}）`,
          );
        }
        await themed.close();
      }
    }

    if (consoleErrors.length > 0) {
      failures.push(`${entry.route}: 控制台报错 — ${consoleErrors.slice(0, 3).join(' | ')}`);
    }
    checked.push({ route: entry.route, demos: demoCount });
    await context.close();
  }
} finally {
  await browser.close();
  await new Promise<void>((resolveClose) => server.httpServer.close(() => resolveClose()));
}

writeFileSync(
  join(outDir, 'report.json'),
  `${JSON.stringify({ routes: checked, failures }, null, 2)}\n`,
);

if (failures.length > 0) {
  console.error(`示例代码门禁失败（${failures.length} 项）：`);
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}

const demoTotal = checked.reduce((sum, entry) => sum + entry.demos, 0);
console.log(`示例代码门禁通过：${checked.length} 个路由、${demoTotal} 个示例，代码视图逐字一致。`);
