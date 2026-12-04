// 构建后处理：把 dist 中 .d.ts 的相对导入补成带 .js 扩展名的形式，并收拾两个
// 与声明/导出相关的产物。
//
// 为什么需要这一步：源码按 bundler resolution 写无扩展名相对导入，Vite 输出
// 的 JS 已经带 .js；但 tsc 生成声明时原样保留无扩展名路径。包的 exports 是
// 标准 ESM，Node 的 node16 解析要求相对导入必须带扩展名，否则
// arethetypeswrong 报 InternalResolutionError、消费者的 node16 类型解析失败。
// 这个脚本只改 dist，不动源码，且可重复执行（已带扩展名的会跳过）。
//
// 另外两件事：
// - Vite 的 styles 入口只用来抽出 dist/kynthos.css，产出的 dist/styles.js 是
//   0 字节且不在 exports 里，留着只会让人误以为有个可导入的 JS 样式入口，删掉。
// - package.json 给 ./kynthos.css 声明了 types 条件，指向 dist/kynthos.d.css.ts；
//   样式文件本身没有类型，生成一个空模块即可让 TS 与 attw 解析成功。
import { existsSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const packageDir = join(root, 'packages', 'kynthos');
const distDir = join(packageDir, 'dist');
if (!existsSync(distDir)) {
  console.error(`找不到 ${distDir}，请先运行 build:package`);
  process.exit(1);
}

const declarationFiles: string[] = [];
function walk(dir: string): void {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      walk(full);
    } else if (entry.endsWith('.d.ts')) {
      declarationFiles.push(full);
    }
  }
}
walk(distDir);

/** 相对导入补 .js；已有扩展名或指向目录的保持不变。 */
function normalizeSpecifier(specifier: string): string | null {
  if (!specifier.startsWith('./') && !specifier.startsWith('../')) return null;
  const lastSegment = specifier.split('/').pop() ?? '';
  if (lastSegment.includes('.')) return null;
  return `${specifier}.js`;
}

/** 校验补完后的 .js 能在 dist 里找到同名 .d.ts，避免写坏声明。 */
function declarationTargetExists(fromFile: string, specifier: string): boolean {
  const base = resolve(dirname(fromFile), specifier.replace(/\.js$/, ''));
  return existsSync(`${base}.d.ts`) || existsSync(join(base, 'index.d.ts'));
}

let rewritten = 0;
let checked = 0;
const missing: string[] = [];

// 覆盖 from '...' 与 import('...') 两种写法。
const specifierPattern = /((?:\bfrom\s*|import\s*\(\s*)['"])(\.{1,2}\/[^'"]+)(['"])/g;

for (const file of declarationFiles) {
  const original = readFileSync(file, 'utf8');
  const next = original.replace(specifierPattern, (match, before: string, specifier: string, after: string) => {
    checked += 1;
    const normalized = normalizeSpecifier(specifier);
    if (!normalized) {
      if (!declarationTargetExists(file, specifier)) {
        missing.push(`${relative(distDir, file)} -> ${specifier}`);
      }
      return match;
    }
    if (!declarationTargetExists(file, normalized)) {
      missing.push(`${relative(distDir, file)} -> ${normalized}`);
      return match;
    }
    rewritten += 1;
    return `${before}${normalized}${after}`;
  });
  if (next !== original) {
    writeFileSync(file, next, 'utf8');
  }
}

if (missing.length > 0) {
  console.error(`声明文件里有 ${missing.length} 个导入找不到对应 .d.ts：`);
  for (const entry of missing.slice(0, 20)) console.error(`  ${entry}`);
  process.exit(1);
}

// 删掉 Vite styles 入口留下的空 JS：它不在 exports 里，CSS 走 ./kynthos.css。
// 同一入口由 tsc 产出的 styles-entry.d.ts 失去对应实现后同样没有意义，一并删掉。
const emptyStyles = join(distDir, 'styles.js');
if (existsSync(emptyStyles) && statSync(emptyStyles).size === 0) {
  rmSync(emptyStyles);
  const orphanDeclaration = join(distDir, 'styles-entry.d.ts');
  if (existsSync(orphanDeclaration)) rmSync(orphanDeclaration);
  console.log('fix-dts-extensions: 删除 0 字节的 dist/styles.js 及其孤儿声明（未导出，样式走 ./kynthos.css）。');
}

// 按 package.json 的 ./kynthos.css 导出生成类型入口，让 types 条件有文件可指。
const packageJson = JSON.parse(readFileSync(join(packageDir, 'package.json'), 'utf8')) as {
  exports?: Record<string, unknown>;
};
const cssExport = packageJson.exports?.['./kynthos.css'];
const cssTarget =
  typeof cssExport === 'string'
    ? cssExport
    : cssExport != null && typeof cssExport === 'object'
      ? ((cssExport as Record<string, unknown>).default as string | undefined)
      : undefined;
if (cssTarget == null) {
  console.error('package.json 的 exports 里没有 ./kynthos.css，无法生成类型入口');
  process.exit(1);
}
const cssFile = join(packageDir, cssTarget);
if (!existsSync(cssFile)) {
  console.error(`找不到 ${cssFile}，请先运行 build:package`);
  process.exit(1);
}
const cssTypes = join(dirname(cssFile), `${basename(cssFile, '.css')}.d.css.ts`);
writeFileSync(
  cssTypes,
  `// 由 scripts/fix-dts-extensions.ts 生成：${cssTarget} 的类型入口。\n// 样式文件本身没有类型，导出空模块即可让 TS 与 arethetypeswrong 解析成功。\nexport {};\n`,
  'utf8',
);

console.log(
  `fix-dts-extensions: ${declarationFiles.length} 个声明文件，检查 ${checked} 个相对导入，改写 ${rewritten} 个；` +
    `类型入口 ${relative(packageDir, cssTypes)}。`,
);
