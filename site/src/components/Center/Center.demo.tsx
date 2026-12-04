import type { DemoEntry } from '@/docs/types';
import { Center } from '@kynthos/ui';

function EmptyStateDemo() {
  return (
    <Center
      className="k:w-full k:rounded-card k:border k:border-dashed k:border-line k:bg-surface"
      height={160}
      padding={6}
    >
      <div className="k:text-center">
        <p className="k:text-sm k:font-medium k:text-ink">No assignments yet</p>
        <p className="k:mt-1 k:text-xs k:text-ink-3">Work you add will appear here.</p>
      </div>
    </Center>
  );
}

function SingleAxisDemo() {
  return (
    <div className="k:flex k:w-full k:flex-col k:gap-3">
      <Center
        axis="horizontal"
        className="k:rounded-card k:bg-inset k:py-4"
        width="100%"
      >
        <span className="k:rounded-chip k:bg-surface k:px-3 k:py-1 k:text-xs k:text-ink-2">
          Horizontally centered
        </span>
      </Center>
      <Center axis="vertical" className="k:h-20 k:rounded-card k:bg-inset k:px-4">
        <span className="k:text-xs k:text-ink-2">Vertically centered</span>
      </Center>
    </div>
  );
}

function InlineDemo() {
  return (
    <p className="k:text-sm k:text-ink">
      Status{' '}
      <Center
        className="k:ms-1 k:size-5 k:rounded-full k:bg-success-tint k:text-xs k:text-success-ink"
        isInline
      >
        OK
      </Center>{' '}
      stays centered inside the line box.
    </p>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'empty-state',
    title: 'Centered empty state',
    description: 'A short height and padding give the content room; both axes are centered by default.',
    render: EmptyStateDemo,
  },
  {
    id: 'single-axis',
    title: 'One axis at a time',
    description: 'horizontal centers the main axis, vertical the cross axis; the other stays at the start.',
    render: SingleAxisDemo,
  },
  {
    id: 'inline',
    title: 'Inline badge',
    description: 'isInline keeps the container inside a line of text instead of taking the full width.',
    render: InlineDemo,
  },
];
