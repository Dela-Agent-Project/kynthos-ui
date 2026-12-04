// 无障碍门禁：对文档站全部路由跑 axe-core（WCAG 2.1 A/AA），只把
// impact 为 serious / critical 的 violation 记为失败（GOAL.md 质量门禁）。
//
// 用法：
//   node scripts/a11y-check.ts                 # vite build + preview + 全量 light
//   node scripts/a11y-check.ts --skip-build    # 复用现有 site/public
//   node scripts/a11y-check.ts --theme dark    # 暗色一轮
//   node scripts/a11y-check.ts --theme both    # 明暗各一轮（页面数与检查点翻倍）
//   node scripts/a11y-check.ts --routes /components/button,/themes
//   node scripts/a11y-check.ts --verbose       # 连 non-serious 的节点也打印
//   node scripts/a11y-check.ts --no-code-open  # 组件页不再审计“第一张卡切到 Code”的状态
//   node scripts/a11y-check.ts --allow-console-errors
//                                              # 排查用：控制台报错只记录，不判失败
//
// 默认严格模式：任何页面出现 console error（含未捕获异常）都会 exit 1。
// 不允许用全局 disable 规则换绿（M10）。
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { join } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { chromium } from 'playwright';
import type { Page } from 'playwright';
import { build, preview } from 'vite';

const args = process.argv.slice(2);
function arg(name: string, fallback?: string): string | undefined {
  const index = args.indexOf(`--${name}`);
  return index >= 0 ? args[index + 1] : fallback;
}
const hasFlag = (name: string) => args.includes(`--${name}`);
const allowConsoleErrors = hasFlag('allow-console-errors');
// 组件页默认再审计一遍“第一张示例卡切到 Code”的状态：代码面板是按需渲染的，
// 静态扫描看不到它，而折叠代码块的可滚动性、文件名行与行号的对比度都只在这个状态出现。
const codeOpen = !hasFlag('no-code-open');

const root = join(import.meta.dirname, '..');
const configFile = join(root, 'vite.config.ts');
const siteDir = join(root, 'site');
const docsDir = join(siteDir, 'src', 'components');

const themeArg = arg('theme', 'light') ?? 'light';
if (!['light', 'dark', 'both'].includes(themeArg)) {
  throw new Error(`未知 --theme：${themeArg}（light / dark / both）`);
}
const themes = themeArg === 'both' ? ['light', 'dark'] : [themeArg];

// 组件路由从 .doc.ts 的 slug 读取，非组件页在这里显式列出（与 App.tsx 的 resolveRoute 对应）。
const staticRoutes = ['/', '/components', '/foundations', '/tokens', '/themes', '/changelog'];
function componentRoutes(): string[] {
  const slugs: string[] = [];
  for (const dir of readdirSync(docsDir)) {
    const folder = join(docsDir, dir);
    const docFiles = readdirSync(folder).filter((file) => file.endsWith('.doc.ts'));
    for (const file of docFiles) {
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

// 与 visual-check 相同的端口策略：4200–4799 不落在 Chromium 的封锁表里，
// 使用前实际绑定一次，避免残留 preview 进程撞端口。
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
    probe.listen(port, '127.0.0.1', () => {
      probe.close(() => resolvePort(port));
    });
  };
  tryPort();
});

const outDir = join(root, 'research', 'a11y');
mkdirSync(outDir, { recursive: true });

if (!hasFlag('skip-build')) {
  console.log('构建文档站……');
  await build({ configFile, logLevel: 'warn' });
}
const server = await preview({
  configFile,
  preview: { host: '127.0.0.1', port: previewPort, strictPort: true },
});
const base = `http://127.0.0.1:${previewPort}`;

interface PageResult {
  route: string;
  theme: string;
  title: string;
  rules: number;
  checkedNodes: number;
  serious: ViolationSummary[];
  nonSerious: ViolationSummary[];
  consoleErrors: string[];
  /** 页面里是否仍显示 Playground 的兜底错误文案（console.warn 不触发控制台门禁）。 */
  staleFallbacks: number;
}

interface ViolationSummary {
  id: string;
  impact: string;
  nodes: number;
  firstTarget: string;
  help: string;
  samples: string[];
  detail: string;
  html: string;
}

const results: PageResult[] = [];
const browser = await chromium.launch();

function summarize(target: unknown): string {
  if (Array.isArray(target)) return target.join(' >> ');
  return String(target);
}

interface Audit {
  rules: number;
  checkedNodes: number;
  serious: ViolationSummary[];
  nonSerious: ViolationSummary[];
}

async function audit(page: Page): Promise<Audit> {
  const analysis = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();

  const serious: ViolationSummary[] = [];
  const nonSerious: ViolationSummary[] = [];
  for (const violation of analysis.violations) {
    const summary: ViolationSummary = {
      id: violation.id,
      impact: violation.impact ?? 'unknown',
      nodes: violation.nodes.length,
      firstTarget: summarize(violation.nodes[0]?.target),
      help: violation.help,
      samples: violation.nodes
        .slice(0, 5)
        .map((node) => summarize(node.target))
        .filter(Boolean),
      detail: (violation.nodes[0]?.failureSummary ?? '').replaceAll('\n', ' ').slice(0, 400),
      html: (violation.nodes[0]?.html ?? '').slice(0, 300),
    };
    if (violation.impact === 'serious' || violation.impact === 'critical') {
      serious.push(summary);
    } else {
      nonSerious.push(summary);
    }
  }

  // 检查点 = axe 实际判定过的节点（通过 + 不通过 + 需人工复核）。
  const checkedNodes =
    analysis.passes.reduce((sum, rule) => sum + rule.nodes.length, 0) +
    analysis.violations.reduce((sum, rule) => sum + rule.nodes.length, 0) +
    analysis.incomplete.reduce((sum, rule) => sum + rule.nodes.length, 0);

  return {
    rules: analysis.passes.length + analysis.violations.length + analysis.incomplete.length,
    checkedNodes,
    serious,
    nonSerious,
  };
}

function logResult(result: Audit, route: string, theme: string): void {
  const status = result.serious.length === 0 ? 'PASS' : 'FAIL';
  console.log(
    `${status} ${theme.padEnd(5)} ${route.padEnd(34)} ${result.serious.length} serious/critical, ${result.nonSerious.length} non-serious, ${result.checkedNodes} nodes`,
  );
  for (const violation of result.serious) {
    console.error(
      `  - ${violation.id} [${violation.impact}] ${violation.nodes} node(s): ${violation.firstTarget} — ${violation.help}`,
    );
    if (violation.detail) console.error(`      ${violation.detail}`);
  }
  if (hasFlag('verbose')) {
    for (const violation of result.nonSerious) {
      console.log(
        `  · ${violation.id} [${violation.impact}] ${violation.nodes} node(s): ${violation.firstTarget} — ${violation.help}`,
      );
    }
  }
}

try {
  for (const theme of themes) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    // 站点主题来自 localStorage；在页面脚本执行前写入，避免 system 模式受宿主机影响。
    await context.addInitScript((value) => {
      localStorage.setItem('kynthos-theme', value);
    }, theme);
    const page = await context.newPage();
    const consoleErrors: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') consoleErrors.push(message.text());
    });
    page.on('pageerror', (error) => consoleErrors.push(error.message));

    for (const route of routes) {
      consoleErrors.length = 0;
      await page.goto(`${base}${route}`, { waitUntil: 'networkidle', timeout: 45000 });
      await page.waitForSelector('main h1', { timeout: 20000 });

      // 兜底错误只走 console.warn，控制台门禁抓不到；直接检查页面文案。
      const staleFallbacks = await page
        .getByText(/This prop combination failed to render/i)
        .count();

      const baseAudit = await audit(page);
      results.push({
        route,
        theme,
        title: await page.title(),
        rules: baseAudit.rules,
        checkedNodes: baseAudit.checkedNodes,
        serious: baseAudit.serious,
        nonSerious: baseAudit.nonSerious,
        consoleErrors: [...consoleErrors],
        staleFallbacks,
      });
      logResult(baseAudit, route, theme);

      // 代码面板只在点开 Code 之后才存在，静态扫描看不到它。组件页再审计一遍这个状态。
      if (codeOpen && route.startsWith('/components/')) {
        const firstCard = page.locator('[data-demo]').first();
        const codeTab = firstCard.getByRole('tab', { name: /code/i });
        if ((await codeTab.count()) === 1) {
          const codeRoute = `${route} (code open)`;
          await codeTab.click();
          let opened = true;
          try {
            await firstCard.locator('[data-slot="demo-source"] .shiki').waitFor({ timeout: 15000 });
          } catch {
            opened = false;
          }
          const codeAudit: Audit = opened
            ? await audit(page)
            : {
                rules: 0,
                checkedNodes: 0,
                nonSerious: [],
                serious: [
                  {
                    id: 'demo-code-panel',
                    impact: 'serious',
                    nodes: 1,
                    firstTarget: '[data-slot="demo-source"]',
                    help: 'Code 面板没有渲染出源码',
                    samples: [],
                    detail: '点开第一张示例卡的 Code 之后，面板里没有 .shiki',
                    html: '',
                  },
                ],
              };
          results.push({
            route: codeRoute,
            theme,
            title: await page.title(),
            rules: codeAudit.rules,
            checkedNodes: codeAudit.checkedNodes,
            serious: codeAudit.serious,
            nonSerious: codeAudit.nonSerious,
            consoleErrors: [...consoleErrors],
            staleFallbacks,
          });
          logResult(codeAudit, codeRoute, theme);
        }
      }
    }
    await page.close();
    await context.close();
  }
} finally {
  await browser.close();
  await server.close();
}

// 明细写进 research/（不进仓库），便于修复时翻查。
const report = {
  generatedAt: new Date().toISOString(),
  base,
  pages: results.length,
  checkedNodes: results.reduce((sum, result) => sum + result.checkedNodes, 0),
  serious: results.reduce((sum, result) => sum + result.serious.length, 0),
  nonSerious: results.reduce((sum, result) => sum + result.nonSerious.length, 0),
  consoleErrors: results.filter((result) => result.consoleErrors.length > 0).length,
  results,
};
writeFileSync(join(outDir, 'report.json'), JSON.stringify(report, null, 2));

const failing = results.filter((result) => result.serious.length > 0);
const withNonSerious = results.filter((result) => result.nonSerious.length > 0);
const consoleErrorPages = results.filter((result) => result.consoleErrors.length > 0);
const staleFallbackPages = results.filter((result) => result.staleFallbacks > 0);
const totalNodes = report.checkedNodes;
const totalSeriousNodes = results.reduce(
  (sum, result) => sum + result.serious.reduce((count, violation) => count + violation.nodes, 0),
  0,
);

console.log('');
console.log(
  `a11y：${results.length} 页（${themes.join('+')}），${totalNodes} 个检查点；` +
    `serious/critical ${failing.length} 页 / ${totalSeriousNodes} 个节点；` +
    `non-serious ${withNonSerious.length} 页；控制台报错 ${consoleErrorPages.length} 页` +
    `${allowConsoleErrors ? '（允许，--allow-console-errors）' : '（严格模式，有报错即失败）'}；` +
    `Playground 兜底文案 ${staleFallbackPages.length} 页。`,
);
if (withNonSerious.length > 0) {
  console.log('non-serious 汇总（不阻断）：');
  const byRule = new Map<string, {pages: number; nodes: number; impact: string}>();
  for (const result of withNonSerious) {
    for (const violation of result.nonSerious) {
      const current = byRule.get(violation.id);
      if (current) {
        current.pages += 1;
        current.nodes += violation.nodes;
      } else {
        byRule.set(violation.id, {pages: 1, nodes: violation.nodes, impact: violation.impact});
      }
    }
  }
  for (const [id, info] of byRule) {
    console.log(`  · ${id} [${info.impact}] ${info.pages} 页 / ${info.nodes} 节点`);
  }
}
if (consoleErrorPages.length > 0) {
  if (allowConsoleErrors) {
    console.error('控制台报错的页面（--allow-console-errors：只记录，不判失败）：');
  } else {
    console.error('控制台报错的页面（门禁失败）：');
  }
  for (const result of consoleErrorPages) {
    const first = (result.consoleErrors[0] ?? '').replaceAll('\n', ' ').trim();
    console.error(
      `  - ${result.theme} ${result.route}（${result.consoleErrors.length} 条）: ${first.slice(0, 300)}`,
    );
  }
}
const consoleFailure = !allowConsoleErrors && consoleErrorPages.length > 0;
if (staleFallbackPages.length > 0) {
  console.error('Playground 仍在显示兜底错误文案的页面（门禁失败）：');
  for (const result of staleFallbackPages) {
    console.error(`  - ${result.theme} ${result.route}（${result.staleFallbacks} 处）`);
  }
}
if (failing.length > 0) {
  console.error(`\n${failing.length} 页存在 serious/critical：`);
  for (const result of failing) {
    console.error(`  - ${result.theme} ${result.route}`);
    for (const violation of result.serious) {
      console.error(`      ${violation.id} [${violation.impact}] ×${violation.nodes} ${violation.firstTarget}`);
    }
  }
}
if (failing.length > 0 || consoleFailure || staleFallbackPages.length > 0) {
  console.error(`\n明细：${join(outDir, 'report.json')}`);
  process.exit(1);
}
console.log(`明细：${join(outDir, 'report.json')}`);
