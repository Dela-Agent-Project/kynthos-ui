import type { DemoEntry } from '@/docs/types';
import { Code } from '@kynthos/ui';

function ProseDemo() {
  return (
    <p className="k:max-w-md k:text-sm k:leading-6 k:text-ink">
      Pass <Code>headingLevelStart</Code> when the Markdown sits below a page title, or wrap values in{' '}
      <Code color="secondary">backticks</Code> in your source.
    </p>
  );
}

function InheritDemo() {
  return (
    <p className="k:text-lg k:text-ink">
      The build stops on <Code size="inherit">npm run build</Code> when a type check fails.
    </p>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'prose',
    title: 'Inside prose',
    description: 'Inline code marks function names, props, and short commands without leaving the paragraph.',
    render: ProseDemo,
  },
  {
    id: 'inherit',
    title: 'Following the text size',
    description: 'size="inherit" matches larger surrounding text instead of forcing the code type scale.',
    render: InheritDemo,
  },
];
