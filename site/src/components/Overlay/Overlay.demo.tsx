import type { DemoEntry } from '@/docs/types';
import { Overlay } from '@kynthos/ui';

function MediaDemo() {
  return (
    <div className="k:w-full k:max-w-sm k:overflow-hidden k:rounded-card">
      <Overlay
        content={
          <span className="k:rounded-chip k:bg-on-media/15 k:px-2 k:py-1 k:text-xs k:font-medium k:text-on-media">
            32 min lecture
          </span>
        }
        position="bottom"
        showOn="hover"
      >
        <div className="k:flex k:h-40 k:items-center k:justify-center k:bg-inset k:text-sm k:text-ink-3">
          Lecture recording
        </div>
      </Overlay>
    </div>
  );
}

function AlwaysDemo() {
  return (
    <div className="k:w-full k:max-w-sm k:overflow-hidden k:rounded-card">
      <Overlay
        align="start"
        content={<span className="k:text-sm k:font-semibold k:text-on-media">Week 5</span>}
        position="top"
      >
        <div className="k:flex k:h-32 k:items-center k:justify-center k:bg-inset k:text-sm k:text-ink-3">
          Course cover
        </div>
      </Overlay>
    </div>
  );
}

function LightDemo() {
  return (
    <div className="k:w-full k:max-w-sm k:overflow-hidden k:rounded-card">
      <Overlay
        content={
          <button className="k:rounded-control k:bg-accent k:px-2.5 k:py-1 k:text-xs k:font-medium k:text-on-accent" type="button">
            Quick view
          </button>
        }
        scrim="light"
        showOn="focus"
      >
        <div className="k:flex k:h-32 k:items-center k:justify-center k:bg-inset k:text-sm k:text-ink-3">
          Focus to reveal
        </div>
      </Overlay>
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'media',
    title: 'Hover over media',
    description: 'A bottom scrim reveals metadata on hover and on keyboard focus, without hiding the media from touch users.',
    render: MediaDemo,
  },
  {
    id: 'always',
    title: 'Always visible',
    description: 'A top-aligned label marks the surface without hiding it; align and position compose.',
    render: AlwaysDemo,
  },
  {
    id: 'light',
    title: 'Light scrim on focus',
    description: 'A light scrim keeps ink text readable; showOn="focus" reveals the action when a keyboard user reaches it.',
    render: LightDemo,
  },
];
