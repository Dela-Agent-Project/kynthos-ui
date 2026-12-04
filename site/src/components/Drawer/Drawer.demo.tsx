import { useState } from 'react';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTrigger,
} from '@kynthos/ui';
import type { DemoEntry } from '@/docs/types';

function InspectorDemo() {
  return (
    <Drawer>
      <DrawerTrigger asChild>
        <button
          className="k:rounded-control k:border k:border-line k:bg-surface k:px-3 k:py-1.5 k:text-sm k:font-medium k:text-ink k:hover:bg-hover"
          type="button"
        >
          Open inspector
        </button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader
          subtitle="Order 1042 · placed today"
          title="Order details"
        />
        <dl className="k:mt-4 k:space-y-3 k:text-sm">
          <div className="k:flex k:justify-between k:gap-4">
            <dt className="k:text-ink-3">Customer</dt>
            <dd className="k:text-ink">Ada Lovelace</dd>
          </div>
          <div className="k:flex k:justify-between k:gap-4">
            <dt className="k:text-ink-3">Total</dt>
            <dd className="k:text-ink">$128.00</dd>
          </div>
          <div className="k:flex k:justify-between k:gap-4">
            <dt className="k:text-ink-3">Status</dt>
            <dd className="k:text-ink">Packing</dd>
          </div>
        </dl>
        <div className="k:mt-6 k:flex k:justify-end k:gap-2">
          <DrawerClose asChild>
            <button
              className="k:rounded-control k:border k:border-line k:px-3 k:py-1.5 k:text-sm k:text-ink k:hover:bg-hover"
              type="button"
            >
              Close
            </button>
          </DrawerClose>
        </div>
      </DrawerContent>
    </Drawer>
  );
}

function StartSideDemo() {
  return (
    <Drawer>
      <DrawerTrigger asChild>
        <button
          className="k:rounded-control k:border k:border-line k:bg-surface k:px-3 k:py-1.5 k:text-sm k:font-medium k:text-ink k:hover:bg-hover"
          type="button"
        >
          Open from the start edge
        </button>
      </DrawerTrigger>
      <DrawerContent padding="lg" side="start" width="28rem">
        <DrawerHeader
          subtitle="A wider panel with a custom inset"
          title="Filters"
        />
        <div className="k:mt-4 k:space-y-2 k:text-sm k:text-ink-2">
          <label className="k:flex k:items-center k:gap-2">
            <input className="k:size-4" type="checkbox" /> In stock only
          </label>
          <label className="k:flex k:items-center k:gap-2">
            <input className="k:size-4" type="checkbox" /> Ships this week
          </label>
        </div>
      </DrawerContent>
    </Drawer>
  );
}

// 受控：父组件持有开关，用来演示从页头按钮打开。
function ControlledDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div className="k:flex k:flex-col k:items-start k:gap-2">
      <button
        className="k:rounded-control k:bg-accent k:px-3 k:py-1.5 k:text-sm k:font-medium k:text-on-accent"
        onClick={() => setOpen(true)}
        type="button"
      >
        Open controlled drawer
      </button>
      <p className="k:text-xs k:text-ink-3">Open: {String(open)}</p>
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerContent>
          <DrawerHeader title="Controlled drawer" />
          <p className="k:mt-3 k:text-sm k:text-ink-2">
            The open state lives in this demo; Escape and the close button report false.
          </p>
        </DrawerContent>
      </Drawer>
    </div>
  );
}

const demos: DemoEntry[] = [
  {
    id: 'drawer-inspector',
    title: 'Inspector',
    description: 'The default end-edge drawer with a header and a footer action.',
    openVia: 'click',
    portal: true,
    render: InspectorDemo,
  },
  {
    id: 'drawer-start',
    title: 'Start edge',
    description: 'Anchor to the left edge with a wider panel and a larger inset.',
    openVia: 'click',
    portal: true,
    render: StartSideDemo,
  },
  {
    id: 'drawer-controlled',
    title: 'Controlled',
    description: 'The open state is owned by the page, not by a trigger button.',
    openVia: 'click',
    portal: true,
    render: ControlledDemo,
  },
];

export { demos };
