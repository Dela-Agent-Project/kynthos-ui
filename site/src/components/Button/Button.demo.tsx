import { ArrowRight, Check, Download, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { DemoEntry } from '@/docs/types';
import { Button } from '@kynthos/ui';

function VariantsDemo() {
  return (
    <div className="k:flex k:flex-wrap k:items-center k:gap-2">
      <Button>Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="danger">Delete</Button>
      <Button variant="link">
        Link button
        <ArrowRight className="k:size-3.5" aria-hidden="true" />
      </Button>
    </div>
  );
}

function SizesDemo() {
  return (
    <div className="k:flex k:flex-wrap k:items-center k:gap-2">
      <Button size="2xs">2xs</Button>
      <Button size="xs">xs</Button>
      <Button size="sm">sm</Button>
      <Button size="md">md</Button>
      <Button size="lg">lg</Button>
      <Button size="xl">xl</Button>
    </div>
  );
}

function IconsDemo() {
  return (
    <div className="k:flex k:flex-wrap k:items-center k:gap-2">
      <Button>
        <Plus className="k:size-3.5" aria-hidden="true" />
        New
      </Button>
      <Button variant="outline">
        <Download className="k:size-3.5" aria-hidden="true" />
        Download
      </Button>
      <Button variant="danger">
        <Trash2 className="k:size-3.5" aria-hidden="true" />
        Delete
      </Button>
      <Button variant="secondary">
        Next
        <ArrowRight className="k:size-3.5" aria-hidden="true" />
      </Button>
    </div>
  );
}

function IconOnlyDemo() {
  return (
    <div className="k:flex k:flex-wrap k:items-center k:gap-2">
      <Button size="icon-2xs" variant="ghost" aria-label="New">
        <Plus className="k:size-3" aria-hidden="true" />
      </Button>
      <Button size="icon-xs" variant="ghost" aria-label="New">
        <Plus className="k:size-3.5" aria-hidden="true" />
      </Button>
      <Button size="icon-sm" variant="ghost" aria-label="New">
        <Plus className="k:size-4" aria-hidden="true" />
      </Button>
      <Button size="icon-md" variant="outline" aria-label="New">
        <Plus className="k:size-4" aria-hidden="true" />
      </Button>
      <Button size="icon-lg" variant="outline" aria-label="New">
        <Plus className="k:size-5" aria-hidden="true" />
      </Button>
    </div>
  );
}

function LoadingDemo() {
  const [state, setState] = useState<'idle' | 'loading' | 'done'>('idle');
  return (
    <div className="k:flex k:flex-wrap k:items-center k:gap-2">
      <Button
        isLoading={state === 'loading'}
        onClick={() => {
          setState('loading');
          window.setTimeout(() => setState('done'), 1400);
        }}
      >
        {state === 'done' ? (
          <>
            <Check className="k:size-3.5" aria-hidden="true" />
            Done
          </>
        ) : (
          'Save changes'
        )}
      </Button>
      <Button variant="outline" isLoading>
        Loading
      </Button>
      <Button variant="ghost" isLoading size="icon-md" aria-label="Refresh" />
      <Button disabled disabledMessage="Nothing to save">
        Disabled button
      </Button>
    </div>
  );
}

function AsChildDemo() {
  return (
    <Button asChild variant="outline">
      <a href="#content">Back to content</a>
    </Button>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'variants',
    title: 'Six variants',
    description:
      'primary is for the single main action on a page; danger is only for destructive actions; link is for inline navigation.',
    render: VariantsDemo,
  },
  {
    id: 'sizes',
    title: 'Size steps',
    description: '2xs–xl map to 20/24/28/32/40/48px; mixed sizes share a baseline.',
    render: SizesDemo,
  },
  {
    id: 'icons',
    title: 'With icons',
    description:
      'Icons are sized by the caller with size-*; never give an icon its own click behavior.',
    render: IconsDemo,
  },
  {
    id: 'icon-only',
    title: 'Icon-only buttons',
    description: 'Use icon-* sizes; the type system requires aria-label or aria-labelledby.',
    render: IconOnlyDemo,
  },
  {
    id: 'loading',
    title: 'Loading and disabled',
    description:
      'Loading keeps focus and blocks repeated clicks; use disabledMessage when a disabled button needs a reason.',
    render: LoadingDemo,
  },
  {
    id: 'as-child',
    title: 'Rendered as a link',
    description:
      'asChild merges button styles onto the child; keyboard behavior stays that of a link.',
    render: AsChildDemo,
  },
];
