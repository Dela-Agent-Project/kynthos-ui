// 校验“每个公开组件都有文档、demo、测试、导出”（GOAL.md 每组件完成定义 1–4）。
// 数据源是 packages/kynthos/package.json 的 exports：凡是 ./PascalCase 子路径就是一个公开组件。
// 对每个组件检查四件事，缺一即失败：
//   1. 根 barrel packages/kynthos/src/index.ts 有 export * from './Name';
//   2. site/src/components/<Name>/<Name>.doc.ts 存在；
//   3. site/src/components/<Name>/<Name>.demo.tsx 存在；
//   4. 包内有测试覆盖：components/<Name>/ 下有 *.test.tsx，或有测试文件提到该组件名。
// 用法：node scripts/check-docs-coverage.ts
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pkgDir = join(root, 'packages', 'kynthos');
const pkgSrc = join(pkgDir, 'src');
const siteComponents = join(root, 'site', 'src', 'components');

interface PackageManifest {
  exports?: Record<string, unknown>;
}

const manifest = JSON.parse(readFileSync(join(pkgDir, 'package.json'), 'utf8')) as PackageManifest;
const exportKeys = Object.keys(manifest.exports ?? {});

// 只认 ./PascalCase；排除 '.', './kynthos.css', './package.json' 等非组件入口。
const componentNames = exportKeys
  .filter((key) => /^\.\/[A-Z][A-Za-z0-9]*$/.test(key))
  .map((key) => key.slice(2))
  .sort();

const barrelPath = join(pkgSrc, 'index.ts');
const barrel = readFileSync(barrelPath, 'utf8');
const barrelExports = new Set(
  [...barrel.matchAll(/^export \* from '\.\/([A-Za-z0-9]+)';$/gm)].map((match) => match[1] ?? ''),
);

// 测试文件的兜底来源：组件目录下没有自己的 *.test.tsx 时，
// 允许有测试文件直接提到该组件名（覆盖跨目录组合测试的情况）。
function collectTestFiles(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      files.push(...collectTestFiles(full));
      continue;
    }
    if (/\.test\.tsx?$/.test(entry)) files.push(full);
  }
  return files;
}

const testFiles = collectTestFiles(pkgSrc);
const testSources = testFiles.map((file) => ({ file, source: readFileSync(file, 'utf8') }));

function hasTestCoverage(name: string): boolean {
  const componentDir = join(pkgSrc, 'components', name);
  if (existsSync(componentDir)) {
    const own = readdirSync(componentDir).filter((file) => /\.test\.tsx?$/.test(file));
    if (own.length > 0) return true;
  }
  // 兜底：任何包内测试文件 import 或引用了该组件名。
  return testSources.some(({ source }) => new RegExp(`\\b${name}\\b`).test(source));
}

const missingBarrel: string[] = [];
const missingDoc: string[] = [];
const missingDemo: string[] = [];
const missingTest: string[] = [];

for (const name of componentNames) {
  if (!barrelExports.has(name)) missingBarrel.push(name);
  if (!existsSync(join(siteComponents, name, `${name}.doc.ts`))) missingDoc.push(name);
  if (!existsSync(join(siteComponents, name, `${name}.demo.tsx`))) missingDemo.push(name);
  if (!hasTestCoverage(name)) missingTest.push(name);
}

const failures = [
  ...missingBarrel.map((name) => `${name}：packages/kynthos/src/index.ts 缺少 export * from './${name}';`),
  ...missingDoc.map((name) => `${name}：缺少 site/src/components/${name}/${name}.doc.ts`),
  ...missingDemo.map((name) => `${name}：缺少 site/src/components/${name}/${name}.demo.tsx`),
  ...missingTest.map((name) => `${name}：缺少测试（components/${name}/*.test.tsx 或引用该组件的测试文件）`),
];

if (componentNames.length === 0) {
  console.error('check-docs-coverage 失败：packages/kynthos/package.json 的 exports 里没有组件子路径。');
  process.exit(1);
}

if (failures.length > 0) {
  console.error(`check-docs-coverage 失败：${failures.length} 个问题（${componentNames.length} 个公开组件）`);
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}

console.log(
  `check-docs-coverage 通过：${componentNames.length} 个公开组件全部具备 barrel 导出、文档、demo 与测试（包内 ${testFiles.length} 个测试文件）。`,
);
