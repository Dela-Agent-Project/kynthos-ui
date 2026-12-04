import { ArrowLeft, Filter, Plus, SlidersHorizontal } from 'lucide-react';
import { Badge, Button, Text, Toolbar } from '@kynthos/ui';
import type { DemoEntry } from '@/docs/types';

function BasicDemo() {
  return (
    <div className="k:w-full">
      <Toolbar
        endContent={
          <>
            <Button size="sm" variant="ghost">
              <Filter aria-hidden="true" className="k:size-4" /> Filter
            </Button>
            <Button size="sm" variant="primary">
              <Plus aria-hidden="true" className="k:size-4" /> New task
            </Button>
          </>
        }
        label="Task actions"
        startContent={
          <>
            <Button aria-label="Back to projects" size="icon-sm" variant="ghost">
              <ArrowLeft aria-hidden="true" className="k:size-4" />
            </Button>
            <Text type="body" weight="medium">
              Robotics club
            </Text>
            <Badge tone="neutral" variant="status">
              12 open
            </Badge>
          </>
        }
      />
    </div>
  );
}

function SurfaceDemo() {
  return (
    <div className="k:w-full">
      <Toolbar
        dividers={['bottom']}
        endContent={
          <Button size="sm" variant="outline">
            <SlidersHorizontal aria-hidden="true" className="k:size-4" /> View
          </Button>
        }
        gap={2}
        label="Filters"
        size="sm"
        startContent={
          <>
            <Button aria-pressed="true" size="sm" variant="secondary">
              All
            </Button>
            <Button aria-pressed="false" size="sm" variant="ghost">
              Open
            </Button>
            <Button aria-pressed="false" size="sm" variant="ghost">
              Done
            </Button>
          </>
        }
        variant="surface"
      />
      <div className="k:mt-3 k:rounded-card k:border k:border-line k:p-4 k:text-sm k:text-ink-2">
        The toolbar sits above the content it controls; the bottom divider separates the two.
      </div>
    </div>
  );
}

function VerticalDemo() {
  return (
    <div className="k:flex k:w-full k:flex-wrap k:items-start k:gap-6">
      <Toolbar
        endContent={
          <button
            className="k:rounded-control k:border k:border-line k:bg-field k:px-3 k:py-1.5 k:text-xs k:text-ink"
            type="button"
          >
            End
          </button>
        }
        label="Vertical tools"
        orientation="vertical"
        startContent={
          <>
            <button
              className="k:rounded-control k:border k:border-line k:bg-field k:px-3 k:py-1.5 k:text-xs k:text-ink"
              type="button"
            >
              Start
            </button>
            <button
              className="k:rounded-control k:border k:border-line k:bg-field k:px-3 k:py-1.5 k:text-xs k:text-ink"
              type="button"
            >
              Second
            </button>
          </>
        }
        variant="inset"
      />
      <Text type="supporting" className="k:w-full k:max-w-xs k:min-w-0">
        Vertical toolbars use Up/Down instead of Left/Right and announce aria-orientation. They are
        useful for a narrow rail of editing actions.
      </Text>
    </div>
  );
}

const demos: DemoEntry[] = [
  {
    id: 'toolbar-basic',
    title: 'Start and end areas',
    description:
      'A back button and context on the start, context on the end. Tab enters once; arrow keys move between the controls.',
    render: BasicDemo,
  },
  {
    id: 'toolbar-surface',
    title: 'Surface with a divider',
    description:
      'variant="surface" and dividers={["bottom"]} separate the toolbar from the content it controls; size="sm" keeps it compact above a table.',
    render: SurfaceDemo,
  },
  {
    id: 'toolbar-vertical',
    title: 'Vertical toolbar',
    description:
      'orientation="vertical" stacks the areas, sets aria-orientation, and switches keyboard movement to Up/Down.',
    render: VerticalDemo,
  },
];

export { demos };
