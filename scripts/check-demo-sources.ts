// 门禁：每个 demo 都能拆出独立、可解析、不泄漏站点内部类型的源码片段。
// 文档站的代码视图按示例展示源码（scripts/demo-source-extract.ts），
// 任何一个 demo 拆不出来或拆出来的片段不能独立解析，都会在构建期炸掉，
// 这里提前把它变成显式失败。
// 用法：node scripts/check-demo-sources.ts
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseAst } from 'vite';
import { extractDemoSources, unusedImportLocals } from './demo-source-extract.ts';

const root = resolve(import.meta.dirname, '..');
const componentsDir = join(root, 'site', 'src', 'components');

function demoFiles(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) files.push(...demoFiles(full));
    else if (entry.endsWith('.demo.tsx')) files.push(full);
  }
  return files.sort();
}

const failures: string[] = [];
let demoCount = 0;

for (const file of demoFiles(componentsDir)) {
  const code = readFileSync(file, 'utf8');
  const relative = file.slice(root.length + 1).replaceAll('\\', '/');
  let sources: Record<string, string>;
  try {
    sources = extractDemoSources(code, relative);
  } catch (error) {
    failures.push(`${relative}: ${error instanceof Error ? error.message : String(error)}`);
    continue;
  }

  for (const [id, source] of Object.entries(sources)) {
    demoCount += 1;
    if (source.trim().length === 0) {
      failures.push(`${relative}#${id}: 空片段`);
      continue;
    }
    try {
      parseAst(source, { lang: 'tsx' });
    } catch (error) {
      failures.push(
        `${relative}#${id}: 片段无法解析 — ${error instanceof Error ? error.message : String(error)}`,
      );
    }
    if (source.includes('@/docs/types') || source.includes('DemoEntry')) {
      failures.push(`${relative}#${id}: 片段泄漏了站点内部类型`);
    }
    const unused = unusedImportLocals(source);
    if (unused.length > 0) {
      failures.push(`${relative}#${id}: 片段带着没用到的 import — ${unused.join(', ')}`);
    }
    if (!source.includes('function ') && !source.includes('const ')) {
      failures.push(`${relative}#${id}: 片段里没有组件声明`);
    }
  }
}

if (failures.length > 0) {
  console.error(`demo 源码片段检查失败（${failures.length} 项）：`);
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}

console.log(`demo 源码片段检查通过：${demoCount} 个示例，全部可独立解析。`);
