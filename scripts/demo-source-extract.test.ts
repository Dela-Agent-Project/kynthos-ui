// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { extractDemoSources, unusedImportLocals } from './demo-source-extract.ts';

const FILE = 'site/src/components/Widget/Widget.demo.tsx';

describe('extractDemoSources', () => {
  it('每个示例只带自己用到的 import specifier 与声明', () => {
    const code = [
      "import { useState } from 'react';",
      "import { ArrowRight, Check } from 'lucide-react';",
      "import { Button } from '@kynthos/ui';",
      "import type { DemoEntry } from '@/docs/types';",
      '',
      'const LABEL = "Save";',
      '',
      'function VariantsDemo() {',
      '  return <Button>{LABEL}<ArrowRight /></Button>;',
      '}',
      '',
      'function LoadingDemo() {',
      '  const [busy, setBusy] = useState(false);',
      '  return <Button isLoading={busy} onClick={() => setBusy(true)}><Check /></Button>;',
      '}',
      '',
      'export const demos: DemoEntry[] = [',
      "  { id: 'variants', title: 'Variants', render: VariantsDemo },",
      "  { id: 'loading', title: 'Loading', render: LoadingDemo },",
      '];',
    ].join('\n');

    const sources = extractDemoSources(code, FILE);

    expect(sources.variants).toContain("import { ArrowRight } from 'lucide-react';");
    expect(sources.variants).not.toContain('Check');
    expect(sources.variants).not.toContain('useState');
    expect(sources.variants).toContain('const LABEL = "Save";');
    expect(sources.variants).toContain('function VariantsDemo()');
    expect(sources.variants).not.toContain('LoadingDemo');
    expect(sources.variants).not.toContain('DemoEntry');

    expect(sources.loading).toContain("import { useState } from 'react';");
    expect(sources.loading).toContain("import { Check } from 'lucide-react';");
    expect(sources.loading).not.toContain('ArrowRight');
    expect(sources.loading).not.toContain('LABEL');
  });

  it('认 `const demos = […]` + `export { demos }` 的写法', () => {
    const code = [
      "import { Button } from '@kynthos/ui';",
      'function OnlyDemo() {',
      '  return <Button />;',
      '}',
      'const demos = [{ id: "only", title: "Only", render: OnlyDemo }];',
      'export { demos };',
    ].join('\n');

    const sources = extractDemoSources(code, FILE);
    expect(Object.keys(sources)).toEqual(['only']);
    expect(sources.only).toContain('function OnlyDemo()');
    expect(sources.only).not.toContain('const demos');
  });

  it('保留没有 specifier 的副作用 import', () => {
    const code = [
      "import './widget.css';",
      "import { Button } from '@kynthos/ui';",
      'function OnlyDemo() {',
      '  return <Button />;',
      '}',
      "export const demos = [{ id: 'only', title: 'Only', render: OnlyDemo }];",
    ].join('\n');

    expect(extractDemoSources(code, FILE).only).toContain("import './widget.css';");
  });

  it('引用闭包会把模块级辅助声明带上', () => {
    const code = [
      "import { Button } from '@kynthos/ui';",
      'interface Row { id: string }',
      'const ROWS: Row[] = [{ id: "a" }];',
      'function renderRow(row: Row) {',
      '  return <Button>{row.id}</Button>;',
      '}',
      'function TableDemo() {',
      '  return <>{ROWS.map(renderRow)}</>;',
      '}',
      "export const demos = [{ id: 'table', title: 'Table', render: TableDemo }];",
    ].join('\n');

    const source = extractDemoSources(code, FILE).table;
    expect(source).toContain('interface Row');
    expect(source).toContain('const ROWS');
    expect(source).toContain('function renderRow');
  });

  it('render 不是顶层声明时报错并带上文件名', () => {
    const code = [
      "import { Button } from '@kynthos/ui';",
      "export const demos = [{ id: 'x', title: 'X', render: Missing }];",
    ].join('\n');

    expect(() => extractDemoSources(code, FILE)).toThrow(/Widget\.demo\.tsx/);
  });

  it('demos 条目缺少 id 或 render 时报错', () => {
    const code = [
      "import { Button } from '@kynthos/ui';",
      'function OnlyDemo() {',
      '  return <Button />;',
      '}',
      "export const demos = [{ title: 'Only', render: OnlyDemo }];",
    ].join('\n');

    expect(() => extractDemoSources(code, FILE)).toThrow(/demos\[0\]/);
  });

  it('id 不是 kebab-case 时报错', () => {
    const code = [
      "import { Button } from '@kynthos/ui';",
      'function OnlyDemo() {',
      '  return <Button />;',
      '}',
      "export const demos = [{ id: 'Not Kebab', title: 'Only', render: OnlyDemo }];",
    ].join('\n');

    expect(() => extractDemoSources(code, FILE)).toThrow(/kebab-case/);
  });

  it('id 重复时报错', () => {
    const code = [
      "import { Button } from '@kynthos/ui';",
      'function OnlyDemo() {',
      '  return <Button />;',
      '}',
      'export const demos = [',
      "  { id: 'only', title: 'Only', render: OnlyDemo },",
      "  { id: 'only', title: 'Again', render: OnlyDemo },",
      '];',
    ].join('\n');

    expect(() => extractDemoSources(code, FILE)).toThrow(/重复/);
  });
});

describe('unusedImportLocals', () => {
  it('干净片段返回空数组', () => {
    const source = [
      "import { Button } from '@kynthos/ui';",
      'function Demo() {',
      '  return <Button />;',
      '}',
    ].join('\n');
    expect(unusedImportLocals(source)).toEqual([]);
  });

  it('指出没用到的本地名', () => {
    const source = [
      "import { Button, Card } from '@kynthos/ui';",
      'function Demo() {',
      '  return <Button />;',
      '}',
    ].join('\n');
    expect(unusedImportLocals(source)).toEqual(['Card']);
  });
});
