import type { DemoEntry } from '@/docs/types';
import { Divider } from '@kynthos/ui';

function BasicDemo() {
  return (
    <div className="k:flex k:w-full k:flex-col k:gap-3">
      <p className="k:text-sm k:text-ink">Quiet by default: the subtle weight separates related rows.</p>
      <Divider />
      <p className="k:text-sm k:text-ink-2">A second paragraph after the rule.</p>
    </div>
  );
}

function LabelDemo() {
  return (
    <div className="k:flex k:w-full k:flex-col k:gap-3">
      <span className="k:text-sm k:text-ink">Before</span>
      <Divider label="Earlier this week" />
      <span className="k:text-sm k:text-ink-2">After</span>
    </div>
  );
}

function StrongDemo() {
  return (
    <div className="k:flex k:w-full k:flex-col k:gap-3">
      <div className="k:rounded-control k:bg-inset k:p-3 k:text-sm k:text-ink">Draft</div>
      <Divider variant="strong" />
      <div className="k:rounded-control k:bg-inset k:p-3 k:text-sm k:text-ink">Published</div>
    </div>
  );
}

function VerticalDemo() {
  return (
    <div className="k:flex k:h-16 k:items-stretch k:gap-4">
      <span className="k:self-center k:text-sm k:text-ink">Syllabus</span>
      <Divider orientation="vertical" />
      <span className="k:self-center k:text-sm k:text-ink">Assignments</span>
      <Divider orientation="vertical" />
      <span className="k:self-center k:text-sm k:text-ink">Grades</span>
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'basic',
    title: 'Horizontal',
    description: 'The default subtle divider separates related content without competing with it.',
    render: BasicDemo,
  },
  {
    id: 'label',
    title: 'With a label',
    description: 'The label sits between two decorative segments; the separator role stays on the container.',
    render: LabelDemo,
  },
  {
    id: 'strong',
    title: 'Strong boundary',
    description: 'Use the strong weight only where the boundary must survive a low-contrast surface.',
    render: StrongDemo,
  },
  {
    id: 'vertical',
    title: 'Vertical',
    description: 'A vertical divider stretches to the flex row height and keeps the same tokens.',
    render: VerticalDemo,
  },
];
