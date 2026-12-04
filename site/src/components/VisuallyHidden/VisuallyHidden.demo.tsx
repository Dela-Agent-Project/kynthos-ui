import type { DemoEntry } from '@/docs/types';
import { VisuallyHidden } from '@kynthos/ui';
import { Bell, Search } from 'lucide-react';

function IconButtonDemo() {
  return (
    <div className="k:flex k:items-center k:gap-6">
      <button
        type="button"
        className="k:inline-flex k:size-control-md k:items-center k:justify-center k:rounded-control k:border k:border-line k:bg-surface k:text-ink k:hover:bg-hover"
      >
        <Search className="k:size-4" aria-hidden="true" />
        <VisuallyHidden>Search courses</VisuallyHidden>
      </button>
      <button
        type="button"
        className="k:inline-flex k:size-control-md k:items-center k:justify-center k:rounded-control k:border k:border-line k:bg-surface k:text-ink k:hover:bg-hover"
      >
        <Bell className="k:size-4" aria-hidden="true" />
        <VisuallyHidden>Notifications</VisuallyHidden>
      </button>
      <p className="k:max-w-56 k:text-sm k:text-ink-2">
        Each button looks icon-only, but its accessible name comes from the hidden text.
      </p>
    </div>
  );
}

function LiveRegionDemo() {
  return (
    <div className="k:flex k:flex-col k:gap-2">
      <p className="k:text-sm k:text-ink">Save status is announced from a hidden polite region.</p>
      <VisuallyHidden as="div" aria-live="polite" aria-atomic="true">
        Draft saved at 10:42
      </VisuallyHidden>
      <span className="k:text-xs k:text-ink-3">The region above is invisible but present in the accessibility tree.</span>
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'icon-button',
    title: 'Accessible names',
    description: 'Icon-only buttons read as “Search courses” and “Notifications” instead of “button”.',
    render: IconButtonDemo,
  },
  {
    id: 'live-region',
    title: 'Live region',
    description: 'as="div" with aria-live announces updates without a visible banner or a focus move.',
    render: LiveRegionDemo,
  },
];
