// 校验 PARITY.md 与 astryx core 源码的组件目录是否一一对应，
// 并核对 Kynthos 的公开导出面与本表是否一致。
// 任何漏行、多行、重复行、非法处置、空证据、失效路径、统计表漂移、
// 导出与本表对不上都会失败退出。
// 用法：node scripts/check-parity.ts
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const core = join(root, 'astryx', 'packages', 'core', 'src');
const parityFile = join(root, 'PARITY.md');
const uiPackageDir = join(root, 'packages', 'kynthos');

const dispositions = new Set(['已有补深度', '新建', '组合', '内部等价', '不适用']);
const COLUMNS = 5;

function sourceComponents(): string[] {
  return readdirSync(core)
    .filter((name) => /^[A-Z]/.test(name))
    .filter((name) => statSync(join(core, name)).isDirectory())
    .sort();
}

interface Row {
  line: number;
  name: string;
  category: string;
  disposition: string;
  counterpart: string;
  evidence: string;
}

function parseRows(markdown: string): {rows: Row[]; errors: string[]} {
  const rows: Row[] = [];
  const errors: string[] = [];
  // 只看主表：统计表在 “## 统计” 之后，列数不同，不参与行比对。
  const mainTable = markdown.split(/^## 统计/m)[0] ?? markdown;
  mainTable.split('\n').forEach((line, index) => {
    const trimmed = line.trim();
    if (!trimmed.startsWith('|')) return;
    const cells = trimmed
      .replace(/^\|/, '')
      .replace(/\|$/, '')
      .split('|')
      .map((cell) => cell.trim());
    if (cells[0] === 'Astryx 名称' || /^-+$/.test(cells[0]?.replaceAll(' ', '') ?? '')) return;
    if (cells.length !== COLUMNS) {
      errors.push(`PARITY.md:${index + 1} 列数为 ${cells.length}，应为 ${COLUMNS}`);
      return;
    }
    const [name = '', category = '', disposition = '', counterpart = '', evidence = ''] = cells;
    rows.push({line: index + 1, name, category, disposition, counterpart, evidence});
  });
  return {rows, errors};
}

function checkStats(markdown: string, rows: Row[]): string[] {
  const errors: string[] = [];
  const counts = new Map<string, number>();
  for (const row of rows) counts.set(row.disposition, (counts.get(row.disposition) ?? 0) + 1);
  for (const row of rows) {
    if (!dispositions.has(row.disposition)) {
      errors.push(`PARITY.md:${row.line} ${row.name} 的处置“${row.disposition}”不合法`);
    }
  }
  for (const line of markdown.split('\n')) {
    const match = line.trim().match(/^\|\s*(已有补深度|新建|组合|内部等价|不适用)\s*\|\s*(\d+)\s*\|$/);
    if (!match) continue;
    const [, disposition = '', value = '0'] = match;
    const actual = counts.get(disposition) ?? 0;
    if (Number(value) !== actual) {
      errors.push(`统计表 ${disposition} 写 ${value}，实际 ${actual}`);
    }
  }
  const totalLine = markdown.match(/^\|\s*合计\s*\|\s*(\d+)\s*\|$/m);
  if (totalLine && Number(totalLine[1]) !== rows.length) {
    errors.push(`统计表合计写 ${totalLine[1]}，实际 ${rows.length}`);
  }
  return errors;
}

function checkRowFields(rows: Row[]): string[] {
  const errors: string[] = [];
  for (const row of rows) {
    if (!row.name) errors.push(`PARITY.md:${row.line} 名称为空`);
    if (!row.category) errors.push(`PARITY.md:${row.line} ${row.name} 分类为空`);
    if (!row.counterpart) errors.push(`PARITY.md:${row.line} ${row.name} 对应列为空`);
    if (!row.evidence || row.evidence === '-' || row.evidence === '—') {
      errors.push(`PARITY.md:${row.line} ${row.name} 证据为空`);
      continue;
    }
    if (row.disposition === '不适用' && !row.evidence.includes('待用户确认')) {
      errors.push(`PARITY.md:${row.line} ${row.name} 标为不适用，但证据里没有“待用户确认”`);
    }
    if (row.disposition === '已有补深度') {
      // W0 起实现归 packages/kynthos；文档与 demo 仍在 site。
      const paths = [
        ...row.evidence.matchAll(/(?:packages\/kynthos|site)\/src\/components\/[^\s；;，,)]+/g),
      ].map((match) => match[0]);
      if (paths.length === 0) {
        errors.push(`PARITY.md:${row.line} ${row.name} 标为已有补深度，但证据里没有 Kynthos 实现路径`);
      }
      for (const path of paths) {
        if (!existsSync(join(root, path))) {
          errors.push(`PARITY.md:${row.line} ${row.name} 的证据路径不存在：${path}`);
        }
      }
    }
    if (row.disposition === '新建' && !/packages\/core\/src\//.test(row.evidence)) {
      errors.push(`PARITY.md:${row.line} ${row.name} 标为新建，但证据里没有 astryx 源码路径`);
    }
  }
  return errors;
}

/** 组件名是否作为独立词出现在文本里（避免 Alert 命中 AlertDialog）。 */
function mentions(text: string, name: string): boolean {
  return new RegExp(`(^|[^A-Za-z0-9])${name}([^A-Za-z0-9]|$)`).test(text);
}

/** package.json 里形如 `./Button` 的组件子路径（去掉 `./` 前缀）。 */
function exportedComponents(): string[] {
  const packageJson = JSON.parse(readFileSync(join(uiPackageDir, 'package.json'), 'utf8')) as {
    exports?: Record<string, unknown>;
  };
  return Object.keys(packageJson.exports ?? {})
    .filter((key) => /^\.\/[A-Z][A-Za-z0-9]*$/.test(key))
    .map((key) => key.slice(2));
}

/**
 * 公开导出面必须与本表一致：
 * - `src/index.ts` 的 `export * from './<Name>'` 与 `package.json` 的 `./<Name>` 子路径一一对应；
 * - 每个导出组件都要在「Kynthos 对应」列或文末「Kynthos 独有」清单里被提到，
 *   避免导出了却没人认领，或表里写了却没导出。
 */
function checkPublicSurface(markdown: string, rows: Row[]): string[] {
  const errors: string[] = [];
  const indexPath = join(uiPackageDir, 'src', 'index.ts');
  const packageJsonPath = join(uiPackageDir, 'package.json');
  if (!existsSync(indexPath) || !existsSync(packageJsonPath)) {
    return [`找不到 ${indexPath} 或 ${packageJsonPath}，无法核对公开导出面`];
  }

  const indexNames = [
    ...readFileSync(indexPath, 'utf8').matchAll(/export \* from '\.\/([A-Za-z0-9]+)'/g),
  ].map((match) => match[1] as string);
  const exportNames = exportedComponents();

  const indexSet = new Set(indexNames);
  const exportSet = new Set(exportNames);
  for (const name of indexNames) {
    if (!exportSet.has(name)) errors.push(`导出缺口：src/index.ts 导出 ${name}，package.json exports 没有 ./${name}`);
  }
  for (const name of exportNames) {
    if (!indexSet.has(name)) errors.push(`导出缺口：package.json exports 有 ./${name}，src/index.ts 没有导出 ${name}`);
  }

  const counterparts = rows.map((row) => row.counterpart).join(' | ');
  const exclusive = markdown.split(/^## Kynthos 独有/m)[1] ?? '';
  for (const name of new Set([...indexNames, ...exportNames])) {
    if (!mentions(counterparts, name) && !mentions(exclusive, name)) {
      errors.push(`PARITY.md 没有交代导出的组件 ${name}（既不在「Kynthos 对应」列，也不在「Kynthos 独有」清单）`);
    }
  }
  return errors;
}

const source = sourceComponents();
const markdown = readFileSync(parityFile, 'utf8');
const {rows, errors: parseErrors} = parseRows(markdown);
const errors: string[] = [...parseErrors];

const seen = new Map<string, number>();
for (const row of rows) {
  const previous = seen.get(row.name);
  if (previous !== undefined) {
    errors.push(`PARITY.md:${row.line} ${row.name} 重复（首次在第 ${previous} 行）`);
  }
  seen.set(row.name, row.line);
}

const sourceSet = new Set(source);
const rowSet = new Set(rows.map((row) => row.name));
for (const name of source) {
  if (!rowSet.has(name)) errors.push(`漏行：astryx 有 ${name}，PARITY.md 没有`);
}
for (const row of rows) {
  if (!sourceSet.has(row.name)) errors.push(`多行：PARITY.md 有 ${row.name}，astryx core 没有这个目录`);
}

errors.push(
  ...checkRowFields(rows),
  ...checkStats(markdown, rows),
  ...checkPublicSurface(markdown, rows),
);

if (errors.length > 0) {
  console.error(`check-parity 失败：${errors.length} 个问题`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}

const publicSurface = exportedComponents();

console.log(
  `check-parity 通过：astryx ${source.length} 个组件目录与 PARITY.md ${rows.length} 行一一对应；` +
    `Kynthos 公开导出 ${publicSurface.length} 个组件子路径，全部在本表里有交代。`,
);
