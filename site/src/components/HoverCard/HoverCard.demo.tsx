import type { DemoEntry } from '@/docs/types';
import { HoverCard } from '@kynthos/ui';

function ProfilePreviewDemo() {
  return (
    <div className="k:max-w-md k:text-sm k:leading-relaxed k:text-ink-2">
      Token changes are reviewed by{' '}
      <HoverCard
        openDelay={120}
        closeDelay={120}
        content={
          <div className="k:space-y-1">
            <p className="k:font-medium k:text-ink">Mira Chen</p>
            <p className="k:text-xs k:text-ink-3">Design systems lead</p>
            <p className="k:text-ink-2">
              Keeps the Kynthos tokens honest and writes the English docs.
            </p>
          </div>
        }
      >
        <a href="#mira-chen" className="k:text-accent-ink k:underline k:decoration-1 k:underline-offset-2">
          Mira Chen
        </a>
      </HoverCard>{' '}
      before they land.
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'profile-preview',
    title: 'Profile preview',
    description:
      'Hover the link to preview the reviewer (120 ms open and close delays for the demo; the defaults are 300 ms and 150 ms). The card adds context without navigating, and the link itself remains the real destination.',
    portal: true,
    openVia: 'hover',
    render: ProfilePreviewDemo,
  },
];
