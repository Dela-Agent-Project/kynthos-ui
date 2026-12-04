import type { DemoEntry } from '@/docs/types';
import { Badge } from '@kynthos/ui';
import { CircleCheck } from 'lucide-react';

function TonesDemo() {
  return (
    <div className="k:flex k:flex-wrap k:items-center k:gap-2">
      <Badge tone="neutral">Draft</Badge>
      <Badge tone="accent">In progress</Badge>
      <Badge tone="success">Done</Badge>
      <Badge tone="warning">In review</Badge>
      <Badge tone="danger">Failed</Badge>
      <Badge tone="success" icon={CircleCheck} dot={false}>
        Synced
      </Badge>
    </div>
  );
}

function SizesDemo() {
  return (
    <div className="k:flex k:flex-wrap k:items-center k:gap-3">
      <Badge size="2xs">2xs</Badge>
      <Badge size="xs">xs</Badge>
      <Badge size="2xs" tone="success">
        Synced
      </Badge>
      <Badge size="xs" tone="success">
        Synced
      </Badge>
      <Badge size="xs" tone="accent" dot={false}>
        No dot
      </Badge>
    </div>
  );
}

function CountDemo() {
  return (
    <div className="k:flex k:flex-wrap k:items-center k:gap-3">
      <span className="k:inline-flex k:items-center k:gap-1.5 k:text-sm k:text-ink-2">
        Inbox
        <Badge variant="count" count={3} label="3 unread notifications" />
      </span>
      <span className="k:inline-flex k:items-center k:gap-1.5 k:text-sm k:text-ink-2">
        Tasks
        <Badge variant="count" count={12} label="12 tasks" />
      </span>
      <span className="k:inline-flex k:items-center k:gap-1.5 k:text-sm k:text-ink-2">
        Limit
        <Badge variant="count" count={99} label="99 unread" />
      </span>
      <span className="k:inline-flex k:items-center k:gap-1.5 k:text-sm k:text-ink-2">
        Overflow
        <Badge variant="count" count={128} label="128 unread notifications" />
      </span>
      {/* Without a label, screen readers only hear the number; use it only when nearby copy already explains it. */}
      <span className="k:inline-flex k:items-center k:gap-1.5 k:text-sm k:text-ink-2">
        No label
        <Badge variant="count" count={5} />
      </span>
    </div>
  );
}

function InContextDemo() {
  const rows = [
    { name: 'term-paper.docx', status: 'Saved', tone: 'success' as const },
    { name: 'lab-data.xlsx', status: 'Syncing', tone: 'accent' as const },
    { name: 'defense-outline.md', status: 'In review', tone: 'warning' as const },
    { name: 'backup.zip', status: 'Failed', tone: 'danger' as const },
  ];

  return (
    <ul className="k:max-w-md k:divide-y k:divide-line k:rounded-card k:border k:border-line k:bg-surface">
      {rows.map((row) => (
        <li key={row.name} className="k:flex k:items-center k:justify-between k:gap-3 k:px-3 k:py-2">
          <span className="k:min-w-0 k:truncate k:text-sm k:text-ink">{row.name}</span>
          <Badge tone={row.tone}>{row.status}</Badge>
        </li>
      ))}
    </ul>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'tones',
    title: 'Five tones',
    description:
      'Status badges use a tint plus text color; the dot is a secondary cue. The stronger the meaning, the less often it should appear—not every row needs a success badge.',
    render: TonesDemo,
  },
  {
    id: 'sizes',
    title: 'Sizes and dots',
    description:
      '2xs is 20px tall, xs is 24px. dot={false} suits tight spaces or cases where the text is already clear.',
    render: SizesDemo,
  },
  {
    id: 'count',
    title: 'Counts',
    description:
      'Above 99 it becomes “99+”. The label goes into sr-only text and the visible number is aria-hidden, so screen readers hear “128 unread notifications” instead of a bare number.',
    render: CountDemo,
  },
  {
    id: 'in-context',
    title: 'Status in a list',
    description:
      'Mark only the exceptions that need attention; a green badge on every row carries no information.',
    render: InContextDemo,
  },
];
