// 守住 Kynthos 的 token 体系：
// 1. 组件与页面不得出现裸色值、Tailwind 原生色板、任意值、默认圆角/时长、全局 z 数字；
// 2. 扫描到的工具类必须真的生成 CSS（防拼错与已失效的类名）；
// 3. 全仓库禁止 .mjs/.cjs/裸 .js 脚本（用户规范）。
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { isMarkerClass, literalParts, looksLikeClassName } from './class-literals.ts';
import { createRequire } from 'node:module';
import { dirname, join, relative, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const siteSrc = join(root, 'site', 'src');
const packageSrc = join(root, 'packages', 'kynthos', 'src');
const srcRoots = [siteSrc, packageSrc];

// 这两类文件是 token 与主题映射本身，允许出现色值与 Tailwind 主题键。
const tokenFiles = new Set([
  'packages/kynthos/src/tokens/tokens.css',
  'packages/kynthos/src/foundations/tailwind-theme.css',
  'packages/kynthos/src/foundations/reset.css',
  'packages/kynthos/src/foundations/base.css',
  'packages/kynthos/src/kynthos.css',
]);

// 文档站里的代码示例是展示内容，不是样式代码。
const rawColorExempt = new Set(['site/src/docs/snippets.ts']);

const palette =
  'slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose';
const prefix = '(?<![\\w-])(?:[\\w-]+:|\\[[^\\]]+\\]:)*';

const rules: Record<string, RegExp> = {
  // 任意值：Tailwind 3 的 w-[3px] 与 Tailwind 4 的变量简写 w-(--var)（可再带 /50 透明度）。
  arbitrary: new RegExp(`${prefix}[\\w-]+-(?:\\[[^\\]\\s]*\\]|\\(--[\\w-]+\\))`, 'g'),
  palette: new RegExp(
    `${prefix}(?:bg|text|border(?:-[trblxy])?|ring|outline|fill|stroke|divide|from|via|to|shadow|decoration|caret|placeholder|accent)-(?:${palette})(?:-\\d{2,3})?(?![\\w-])`,
    'g',
  ),
  'default-radius': new RegExp(`${prefix}rounded(?:-[trblse]{1,2})?-(?:sm|md|lg|xl|2xl|3xl)(?![\\w-])`, 'g'),
  'numeric-duration': new RegExp(`${prefix}duration-[1-9]\\d*(?![\\w-])`, 'g'),
  'numeric-z': new RegExp(`${prefix}z-(?:[3-9]\\d|\\d{3,})(?![\\w-])`, 'g'),
  'raw-color': /#[0-9a-fA-F]{3,8}\b|(?:rgba?|hsla?|oklch|oklab|lab|lch|color-mix)\(/g,
};

function* walk(dir: string): Generator<string> {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* walk(path);
    else yield path;
  }
}

const violations: string[] = [];
const forbiddenScripts: string[] = [];

for (const path of srcRoots.flatMap((srcRoot) => [...walk(srcRoot)])) {
  const file = relative(root, path).replaceAll('\\', '/');
  if (/\.(mjs|cjs)$/.test(nameOf(path))) forbiddenScripts.push(file);
  if (!/\.(tsx?|css)$/.test(nameOf(path))) continue;
  if (tokenFiles.has(file) || /\.test\.tsx?$/.test(file)) continue;

  readFileSync(path, 'utf8')
    .split('\n')
    .forEach((line, index) => {
      // 注释行不是样式代码：//、/*、* 、*/ 开头的行跳过，避免把文档里的反例写法当成违规。
      const trimmed = line.trim();
      if (trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*')) return;
      for (const [rule, pattern] of Object.entries(rules)) {
        if (rule === 'raw-color' && rawColorExempt.has(file)) continue;
        if (rule === 'raw-color' && file.endsWith('.css')) continue;
        for (const match of line.matchAll(pattern)) {
          violations.push(`  [${rule}] ${file}:${index + 1}  ${match[0]}`);
        }
      }
    });
}

function nameOf(path: string): string {
  return path.split(/[\\/]/).pop() ?? path;
}

// 仓库根与 scripts/ 下也不允许 .mjs/.cjs/裸 .js（网站构建产物 site/public 除外）。
for (const dir of [join(root, 'scripts'), siteRoot()]) {
  try {
    for (const path of walk(dir)) {
      const file = relative(root, path).replaceAll('\\', '/');
      if (file.includes('/node_modules/') || file.startsWith('site/public/')) continue;
      if (/\.(mjs|cjs|js)$/.test(nameOf(path))) forbiddenScripts.push(file);
    }
  } catch {
    /* 目录不存在时跳过。 */
  }
}

function siteRoot(): string {
  return join(root, 'site');
}

// 工具类必须真的生成 CSS。
const require = createRequire(join(root, 'package.json'));
const viteRequire = createRequire(require.resolve('@tailwindcss/vite'));
const { compile } = viteRequire('@tailwindcss/node') as typeof import('@tailwindcss/node');

// 用包自己的样式入口编译：它没有别名依赖，和 npm 产物走同一条 Tailwind 管线。
const entry = join(packageSrc, 'kynthos.css');

const utilityCache = new Map<string, boolean>();
/** 这个已带 k: 前缀的类名是否真的生成 CSS。每个 token 用独立 compiler，避免累积状态互相干扰。 */
async function isUtility(token: string): Promise<boolean> {
  const cached = utilityCache.get(token);
  if (cached !== undefined) return cached;
  const isolated = await compile(readFileSync(entry, 'utf8'), {
    base: dirname(entry),
    onDependency: () => {},
  });
  const before = isolated.build([]).length;
  const after = isolated.build([token]).length;
  const result = after > before;
  utilityCache.set(token, result);
  return result;
}

// 只检查“类名字符串”里的 token：注释和英文散文里的旧类名不算样式代码。
// 判定：整段字面量至少两个 token、每个都像类名、且至少一个已带 k: 前缀。
// 这样散文（含 disabled 这类词）不会被误判，而未加前缀的类名会被点名。
const cssProperties = new Set([
  'border-left',
  'border-radius',
  'border-top',
  'font-family',
  'font-size',
  'font-src',
  'font-synthesis',
  'font-weight',
  'stroke-dashoffset',
  'stroke-linecap',
  'stroke-linejoin',
  'stroke-width',
  'text-align',
  'text-decoration',
  'text-underline-offset',
  'transition-duration',
  'transition-property',
  'transition-timing-function',
  'grid-column',
  'grid-row',
  'object-cover',
]);

const tokenNames = new Set<string>();
for (const cssFile of [
  'packages/kynthos/src/tokens/tokens.css',
  'packages/kynthos/src/foundations/tailwind-theme.css',
]) {
  const content = readFileSync(join(root, cssFile), 'utf8');
  for (const match of content.matchAll(/--([\w-]+)\s*:/g)) {
    if (match[1]) tokenNames.add(match[1]);
  }
}
const isTokenName = (candidate: string) =>
  tokenNames.has(candidate) ||
  [...tokenNames].some((token) => token.endsWith(`-${candidate}`));

const candidates = new Set<string>();
for (const srcRoot of srcRoots) {
  for (const path of walk(srcRoot)) {
    if (!/\.(tsx?)$/.test(nameOf(path))) continue;
    const text = readFileSync(path, 'utf8');
    for (const part of literalParts(text)) {
      const tokens = text.slice(part.start, part.end).match(/\S+/g);
      if (!tokens || tokens.length < 2) continue;
      if (!tokens.every(looksLikeClassName)) continue;
      if (!tokens.some((token) => token.startsWith('k:'))) continue;
      for (const token of tokens) candidates.add(token);
    }
  }
}

const checked = [...candidates]
  .filter((candidate) => !cssProperties.has(candidate))
  .filter((candidate) => !isTokenName(candidate))
  .sort();

const missingPrefix: string[] = [];
const unknown: string[] = [];
for (const candidate of checked) {
  if (isMarkerClass(candidate)) continue;
  if (!candidate.startsWith('k:')) {
    missingPrefix.push(candidate);
    continue;
  }
  if (!(await isUtility(candidate))) unknown.push(candidate);
}

if (violations.length > 0) {
  console.log(`token 体系之外的写法 ${violations.length} 处：\n${violations.join('\n')}`);
}
if (unknown.length > 0) {
  console.log(`不生成 CSS 的类名 ${unknown.length} 个：\n${unknown.join('\n')}`);
}
if (forbiddenScripts.length > 0) {
  console.log(`禁止的脚本扩展名 ${forbiddenScripts.length} 个：\n${forbiddenScripts.map((f) => `  ${f}`).join('\n')}`);
}

if (violations.length + missingPrefix.length + unknown.length + forbiddenScripts.length > 0) process.exit(1);
console.log(`lint-styles 通过：${checked.length} 个工具类全部生成 CSS，未发现越界写法。`);
