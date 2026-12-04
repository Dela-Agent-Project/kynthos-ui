import { type DemoEntry } from '@/docs/types';
import { Button, Spinner } from '@kynthos/ui';


function SizesDemo() {
  const sizes = [
    { size: 'sm', pixels: '16px' },
    { size: 'md', pixels: '20px' },
    { size: 'lg', pixels: '24px' },
  ] as const;

  return (
    <div className="k:flex k:flex-wrap k:items-end k:gap-6">
      {sizes.map(({ size, pixels }) => (
        <div key={size} className="k:flex k:flex-col k:items-center k:gap-2">
          <Spinner size={size} />
          <span className="k:text-xs k:text-ink-3">
            {size} · {pixels}
          </span>
        </div>
      ))}
    </div>
  );
}

function InButtonDemo() {
  return (
    <div className="k:flex k:flex-wrap k:items-center k:gap-3">
      <Button aria-busy="true">
        <Spinner size="sm" tone="inherit" />
        Saving changes…
      </Button>
      <Button variant="outline" aria-busy="true">
        <Spinner size="sm" />
        Syncing
      </Button>
      <Button size="icon-md" aria-label="Refresh" aria-busy="true">
        <Spinner size="sm" tone="inherit" />
      </Button>
    </div>
  );
}

function PageStatusDemo() {
  return (
    <div className="k:max-w-md k:rounded-card k:border k:border-line k:bg-surface k:p-6">
      <div className="k:flex k:items-center k:gap-3">
        <Spinner size="lg" label="Loading your workspace" />
        <div className="k:min-w-0">
          <p className="k:text-sm k:font-medium k:text-ink">Loading your workspace</p>
          <p className="k:mt-1 k:text-xs k:text-ink-3">
            Fetching your courses and recent files…
          </p>
        </div>
      </div>
    </div>
  );
}

function ReducedMotionDemo() {
  return (
    <div className="k:flex k:flex-wrap k:items-center k:gap-4">
      <Spinner className="k:animate-none" />
      <div className="k:min-w-0">
        <p className="k:text-sm k:text-ink">Static ring</p>
        <p className="k:mt-1 k:text-xs k:text-ink-3">
          Rotation off—the same shape a reduced-motion visitor sees.
        </p>
      </div>
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'sizes',
    title: 'Sizes',
    description:
      'sm (16px) for inline controls and dense rows, md (20px, the default) for most waits, lg (24px) for a page-level wait. The stroke scales with the box, so the ring keeps its proportions. These spinners are decorative: the demos around them carry the loading message.',
    render: SizesDemo,
  },
  {
    id: 'inside-button',
    title: 'Inside a button',
    description:
      'When a button is busy, the button owns the state: it keeps aria-busy and its visible label (“Saving changes…”), while the spinner is decorative and stays out of the accessibility tree. On filled buttons use tone="inherit": the arc takes the button’s currentColor and the track is omitted, so the ring stays visible on accent and danger fills. The outline button keeps the default accent ring on its surface. Do not pass label here—the button already speaks. Button’s own isLoading pairs its built-in icon with an sr-only “Loading”; compose Spinner this way only when you need this ring inside custom content.',
    render: InButtonDemo,
  },
  {
    id: 'page-status',
    title: 'Page-level status',
    description:
      'For a standalone wait, pass label: the root becomes role="status" and its sr-only text is announced. The visible heading and supporting line are ordinary page copy, not part of the component. Keep the spinner mounted while the request runs, and replace it with the result or an error message when it ends.',
    render: PageStatusDemo,
  },
  {
    id: 'reduced-motion',
    title: 'Reduced motion',
    description:
      'With prefers-reduced-motion the rotation stops (motion-reduce:animate-none) and the ring stays as a static 270° arc over its track—still recognizable as a loading indicator, never a broken fragment. This frame freezes the ring with animate-none to show the same state; a visitor who reduces motion sees it without the class.',
    render: ReducedMotionDemo,
  },
];
