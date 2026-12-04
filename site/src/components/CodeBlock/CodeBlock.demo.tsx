import type { DemoEntry } from '@/docs/types';
import { CodeBlock } from '@kynthos/ui';

const sample = `export function greet(name: string): string {
  return \`Hello, \${name}\`;
}

console.log(greet('Kynthos'));`;

function BasicDemo() {
  return (
    <div className="k:w-full">
      <CodeBlock code={sample} language="ts" title="greet.ts" />
    </div>
  );
}

function NumbersDemo() {
  return (
    <div className="k:w-full">
      <CodeBlock
        code={'const a = 1;\nconst b = 2;\nconst sum = a + b;\nconsole.log(sum);'}
        hasLineNumbers
        highlightLines={[16]}
        language="js"
        startLineNumber={14}
        title="sum.js"
      />
    </div>
  );
}

function DiffDemo() {
  return (
    <div className="k:w-full">
      <CodeBlock
        code={'--- a/index.ts\n+++ b/index.ts\n@@ -1,3 +1,3 @@\n-old name\n+new name\n keep this'}
        isDiff
        language="ts"
        title="index.ts"
      />
    </div>
  );
}

function CompactDemo() {
  return (
    <div className="k:w-full">
      <CodeBlock
        code={'npm install @kynthos/ui\nnpm run dev'}
        container="section"
        hasCopyButton={false}
        language="bash"
      />
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'basic',
    title: 'Header and copy',
    description: 'The title and language share the header with the copy button; the code stays selectable.',
    render: BasicDemo,
  },
  {
    id: 'numbers',
    title: 'Line numbers and highlight',
    description: 'startLineNumber shows file coordinates and highlightLines uses the same numbers.',
    render: NumbersDemo,
  },
  {
    id: 'diff',
    title: 'Unified diff',
    description: 'isDiff colors added, removed, and hunk lines; copy still returns the exact source.',
    render: DiffDemo,
  },
  {
    id: 'compact',
    title: 'Inside a panel',
    description: 'container="section" removes the card chrome so the block belongs to its host.',
    render: CompactDemo,
  },
];
