import type { DemoEntry } from '@/docs/types';
import { Icon } from '@kynthos/ui';
import { Bell, CircleCheck, CircleX, Info, Search, TriangleAlert } from 'lucide-react';

function SizesDemo() {
  return (
    <div className="k:flex k:items-end k:gap-4">
      {(['xsm', 'sm', 'md', 'lg'] as const).map((size) => (
        <div key={size} className="k:flex k:flex-col k:items-center k:gap-2">
          <Icon icon={Search} size={size} color="secondary" />
          <span className="k:text-xs k:text-ink-3">{size}</span>
        </div>
      ))}
    </div>
  );
}

function ColorsDemo() {
  return (
    <div className="k:flex k:flex-wrap k:items-center k:gap-4">
      <Icon icon={Bell} color="primary" />
      <Icon icon={Bell} color="secondary" />
      <Icon icon={Bell} color="tertiary" />
      <Icon icon={Bell} color="accent" />
      <Icon icon={CircleCheck} color="success" />
      <Icon icon={TriangleAlert} color="warning" />
      <Icon icon={CircleX} color="error" />
      <Icon icon={Bell} color="disabled" />
    </div>
  );
}

function InlineDemo() {
  return (
    <p className="k:flex k:items-center k:gap-2 k:text-sm k:text-ink">
      <Icon icon={Info} size="sm" color="accent" />
      The icon is decorative and hidden from screen readers; the sentence carries the meaning.
    </p>
  );
}

function LabelDemo() {
  return (
    <div className="k:flex k:items-center k:gap-3">
      <span className="k:inline-flex k:size-control-md k:items-center k:justify-center k:rounded-control k:bg-inset">
        <Icon icon={Search} label="Search courses" color="secondary" />
      </span>
      <span className="k:text-sm k:text-ink-2">Standalone icon with an accessible name.</span>
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'sizes',
    title: 'Size steps',
    description: 'xsm, sm, md and lg map to 12, 16, 20 and 24px squares.',
    render: SizesDemo,
  },
  {
    id: 'colors',
    title: 'Semantic colors',
    description: 'Colors come from token roles, not raw palette values; disabled dims the icon.',
    render: ColorsDemo,
  },
  {
    id: 'inline',
    title: 'Inline with text',
    description: 'Decorative icons are aria-hidden by default, so the sentence is read once.',
    render: InlineDemo,
  },
  {
    id: 'label',
    title: 'Standalone icon',
    description: 'label turns the icon into role="img" with a name; the hit area still belongs to the parent control.',
    render: LabelDemo,
  },
];
