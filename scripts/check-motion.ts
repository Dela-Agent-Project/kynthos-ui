// 校验“凡是写了过渡的实现都给了 prefers-reduced-motion 降级”（AGENTS.md 第 85 行
// 的状态矩阵把 reduced-motion 列为每个组件的必查项）。规则只有一条：源文件里
// 出现 k:transition / k:transition-*，就必须同时出现 motion-reduce 降级工具类。
// 两个范围：
//   1. packages/kynthos/src/components —— 组件自己的实现（跳过测试与 demo）；
//   2. site/src —— 文档站自身与可复制的 demo 代码（跳过测试）。
// 文档站的 demo 会被人抄进自己的项目，所以同样要求降级。
// 用法：node scripts/check-motion.ts
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const componentsDir = join(root, 'packages', 'kynthos', 'src', 'components');
const siteDir = join(root, 'site', 'src');

function walk(dir: string, keep: (file: string) => boolean): string[] {
  const found: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      found.push(...walk(full, keep));
    } else if (keep(entry)) {
      found.push(full);
    }
  }
  return found;
}

const isComponentSource = (file: string) =>
  file.endsWith('.tsx') && !file.endsWith('.test.tsx') && !file.endsWith('.demo.tsx');
const isSiteSource = (file: string) =>
  (file.endsWith('.tsx') || file.endsWith('.ts')) && !file.includes('.test.');

const scopes = [
  { label: '组件源文件', dir: componentsDir, files: walk(componentsDir, isComponentSource) },
  { label: '文档站源文件', dir: siteDir, files: walk(siteDir, isSiteSource) },
];

const failures: string[] = [];
const summaries: string[] = [];

for (const scope of scopes) {
  if (scope.files.length === 0) {
    console.error(`check-motion 失败：${relative(root, scope.dir)} 下没有找到源文件。`);
    process.exit(1);
  }
  let withTransition = 0;
  for (const path of scope.files) {
    const source = readFileSync(path, 'utf8');
    if (!/k:transition\b|k:transition-/.test(source)) continue;
    withTransition += 1;
    if (!/motion-reduce/.test(source)) {
      failures.push(
        `${relative(root, path)}：写了过渡但没有 motion-reduce 降级（给同一组类名加 k:motion-reduce:transition-none）`,
      );
    }
  }
  summaries.push(`${scope.label} ${scope.files.length} 个里 ${withTransition} 个写了过渡`);
}

if (failures.length > 0) {
  console.error(`check-motion 失败：${failures.length} 个文件缺少 reduced-motion 降级。`);
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}

console.log(`check-motion 通过：${summaries.join('；')}，全部带 motion-reduce 降级。`);
