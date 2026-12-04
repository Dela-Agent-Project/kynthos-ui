import type { DemoEntry } from '@/docs/types';
import { AspectRatio } from '@kynthos/ui';

function MediaDemo() {
  return (
    <div className="k:w-full k:max-w-md">
      <AspectRatio fit="cover" ratio={16 / 9}>
        <div className="k:flex k:size-full k:items-center k:justify-center k:bg-inset k:text-sm k:text-ink-3">
          16:9 media
        </div>
      </AspectRatio>
    </div>
  );
}

function CircleDemo() {
  return (
    <div className="k:flex k:items-center k:gap-4">
      <AspectRatio className="k:w-16" fit="cover" ratio={1} shape="ellipse">
        <div className="k:flex k:size-full k:items-center k:justify-center k:bg-accent k:text-sm k:font-medium k:text-on-accent">
          CY
        </div>
      </AspectRatio>
      <AspectRatio className="k:w-24" fit="cover" ratio={1} shape="ellipse">
        <div className="k:flex k:size-full k:items-center k:justify-center k:bg-inset k:text-xs k:text-ink-2">
          Photo
        </div>
      </AspectRatio>
    </div>
  );
}

function ContainDemo() {
  return (
    <div className="k:w-full k:max-w-sm">
      <AspectRatio className="k:rounded-card k:border k:border-line k:bg-surface" fit="contain" ratio={4 / 3}>
        <div className="k:flex k:size-full k:items-center k:justify-center">
          <span className="k:text-xs k:text-ink-3">Logo fits inside</span>
        </div>
      </AspectRatio>
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'media',
    title: 'Widescreen media',
    description:
      'The box keeps 16:9 while its parent resizes; the child fills and crops through fit="cover".',
    render: MediaDemo,
  },
  {
    id: 'ellipse',
    title: 'Ellipse and circle',
    description: 'shape="ellipse" clips to an oval that follows the ratio; ratio 1 gives a circle.',
    render: CircleDemo,
  },
  {
    id: 'contain',
    title: 'Contain a logo',
    description: 'contain letterboxes the child so the full artwork stays visible.',
    render: ContainDemo,
  },
];
