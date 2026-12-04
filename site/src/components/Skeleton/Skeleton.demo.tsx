import type { DemoEntry } from '@/docs/types';
import { Skeleton } from '@kynthos/ui';

function TextLinesDemo() {
  return (
    <div role="status" className="k:grid k:max-w-md k:gap-2">
      <span className="k:sr-only">Loading text lines…</span>
      <Skeleton className="k:h-4 k:w-full" />
      <Skeleton className="k:h-4 k:w-4/5" />
      <Skeleton className="k:h-4 k:w-3/4" />
      <Skeleton className="k:h-4 k:w-2/3" />
      <Skeleton className="k:h-3 k:w-1/2" />
    </div>
  );
}

function AvatarDemo() {
  return (
    <div role="status" className="k:grid k:max-w-md k:gap-4">
      <span className="k:sr-only">Loading people…</span>
      {['a', 'b'].map((key) => (
        <div key={key} className="k:flex k:items-center k:gap-3">
          <Skeleton radius="full" className="k:size-10" />
          <div className="k:flex-1 k:space-y-2">
            <Skeleton className="k:h-3 k:w-1/3" />
            <Skeleton className="k:h-3 k:w-1/2" />
          </div>
        </div>
      ))}
      <div className="k:flex k:items-center k:gap-2">
        <Skeleton radius="full" className="k:size-8" />
        <Skeleton radius="full" className="k:size-8" />
        <Skeleton radius="full" className="k:size-8" />
      </div>
    </div>
  );
}

function CardLayoutDemo() {
  return (
    <div role="status" className="k:max-w-sm k:rounded-card k:border k:border-line k:bg-surface k:p-4">
      <span className="k:sr-only">Loading a card…</span>
      <Skeleton radius="card" className="k:h-28 k:w-full" />
      <div className="k:mt-4 k:space-y-2">
        <Skeleton className="k:h-4 k:w-3/4" />
        <Skeleton className="k:h-4 k:w-1/2" />
      </div>
      <div className="k:mt-4 k:flex k:items-center k:gap-2">
        <Skeleton radius="full" className="k:h-6 k:w-16" />
        <Skeleton radius="full" className="k:h-6 k:w-10" />
      </div>
    </div>
  );
}

function LoadingStatusDemo() {
  return (
    <div role="status" className="k:max-w-md">
      <span className="k:sr-only">Loading…</span>
      <div className="k:flex k:items-center k:gap-3">
        <Skeleton radius="full" className="k:size-10" />
        <div className="k:flex-1 k:space-y-2">
          <Skeleton className="k:h-4 k:w-2/3" />
          <Skeleton className="k:h-3 k:w-1/2" />
        </div>
      </div>
      <div className="k:mt-4 k:space-y-2">
        <Skeleton className="k:h-3 k:w-full" />
        <Skeleton className="k:h-3 k:w-full" />
        <Skeleton className="k:h-3 k:w-4/5" />
      </div>
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'lines',
    title: 'Text lines',
    description:
      'Widths come from className (w-full, w-4/5). The component sets no width or height; without size classes the block collapses to zero height. Match the line heights of the text that will replace them. The frame wraps the shapes in role="status" with an sr-only “Loading text lines…”, because Skeleton itself is hidden from assistive technology.',
    render: TextLinesDemo,
  },
  {
    id: 'avatars',
    title: 'Avatar circles',
    description:
      'radius="full" plus an equal width and height (size-10, size-8) gives a circular avatar placeholder. Keep the same box size and radius as the real avatar so the layout does not jump when it loads. A role="status" wrapper announces “Loading people…” while the shapes stay aria-hidden.',
    render: AvatarDemo,
  },
  {
    id: 'card-layout',
    title: 'A card being loaded',
    description:
      'Compose shapes that mirror the final layout: a media block (radius="card"), two text lines, and two pill-shaped actions. Skeletons describe structure, not content—do not try to imitate every detail. The card is a role="status" region with sr-only “Loading a card…”, so the placeholder is not silent to a screen reader.',
    render: CardLayoutDemo,
  },
  {
    id: 'loading-status',
    title: 'With an announced loading state',
    description:
      'Skeletons are aria-hidden, so they say nothing to a screen reader. The surrounding role="status" region carries an sr-only “Loading…”; without it a blind user only finds a blank area. Replace the skeletons with real content when loading finishes.',
    render: LoadingStatusDemo,
  },
];
