import { useRef } from 'react';
import { ChevronLeft, ChevronRight, FileText, Folder, Presentation } from 'lucide-react';
import { Button, Carousel } from '@kynthos/ui';
import type { DemoEntry } from '@/docs/types';
import type { CarouselHandle } from '@kynthos/ui';

const items = [
  { icon: FileText, title: 'Operating systems notes', detail: '24 pages · updated today' },
  { icon: Folder, title: 'Networks project', detail: '8 files · shared with 3 people' },
  { icon: Presentation, title: 'Thesis defense slides', detail: '18 slides · draft 2' },
  { icon: FileText, title: 'Database exercises', detail: '12 pages · graded' },
  { icon: Folder, title: 'Algorithm archive', detail: '31 files · personal' },
];

function BasicDemo() {
  return (
    <div className="k:w-full">
      <Carousel label="Recent study materials">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <article
              className="k:w-56 k:rounded-card k:border k:border-line k:bg-surface k:p-4"
              key={item.title}
            >
              <Icon aria-hidden="true" className="k:size-5 k:text-accent-ink" />
              <h3 className="k:mt-3 k:text-sm k:font-medium k:text-ink">{item.title}</h3>
              <p className="k:mt-1 k:text-xs k:text-ink-3">{item.detail}</p>
            </article>
          );
        })}
      </Carousel>
    </div>
  );
}

function SnapDemo() {
  return (
    <div className="k:w-full">
      <Carousel gap={3} hasSnap label="Snapping cards">
        {items.slice(0, 4).map((item) => (
          <div
            className="k:flex k:h-32 k:w-64 k:items-end k:rounded-card k:bg-inset k:p-4"
            key={item.title}
          >
            <div>
              <p className="k:text-sm k:font-medium k:text-ink">{item.title}</p>
              <p className="k:text-xs k:text-ink-3">{item.detail}</p>
            </div>
          </div>
        ))}
      </Carousel>
    </div>
  );
}

function LoopDemo() {
  return (
    <div className="k:w-full">
      <Carousel gap={2} hasLoop label="Looping announcements">
        {['Enrollment opens Monday', 'Library hours extended', 'Lab 3 closes Friday'].map(
          (title) => (
            <div
              className="k:w-64 k:rounded-card k:border k:border-line k:px-4 k:py-3"
              key={title}
            >
              <p className="k:text-sm k:text-ink">{title}</p>
            </div>
          ),
        )}
      </Carousel>
    </div>
  );
}

function HandleDemo() {
  const handle = useRef<CarouselHandle>(null);
  return (
    <div className="k:flex k:w-full k:flex-col k:gap-3">
      <div className="k:flex k:gap-2">
        <Button size="sm" variant="outline" onClick={() => handle.current?.scrollPrev()}>
          <ChevronLeft aria-hidden="true" className="k:size-4" /> Previous
        </Button>
        <Button size="sm" variant="outline" onClick={() => handle.current?.scrollNext()}>
          Next <ChevronRight aria-hidden="true" className="k:size-4" />
        </Button>
        <Button size="sm" variant="ghost" onClick={() => handle.current?.scrollTo(2)}>
          Jump to slide 3
        </Button>
      </div>
      <Carousel gap={2} handleRef={handle} hasButtons={false} label="Externally controlled">
        {items.map((item) => (
          <div
            className="k:w-48 k:rounded-card k:border k:border-line k:px-4 k:py-3 k:text-sm k:text-ink"
            key={item.title}
          >
            {item.title}
          </div>
        ))}
      </Carousel>
    </div>
  );
}

const demos: DemoEntry[] = [
  {
    id: 'carousel-basic',
    title: 'Basic carousel',
    description:
      'Native horizontal scrolling with buttons and edge fades. Each slide is announced as “Slide N of M”; the scroll container joins the Tab order because the content overflows.',
    render: BasicDemo,
  },
  {
    id: 'carousel-snap',
    title: 'Scroll snap',
    description:
      'hasSnap turns on native scroll-snap and scroll-padding, so slides settle on the start edge without custom paging code.',
    render: SnapDemo,
  },
  {
    id: 'carousel-loop',
    title: 'Looping',
    description:
      'hasLoop wraps from the last slide to the first and back; both edge buttons stay enabled while the content overflows.',
    render: LoopDemo,
  },
  {
    id: 'carousel-handle',
    title: 'External controls',
    description:
      'handleRef exposes scrollNext, scrollPrev, scrollTo and boundary queries for your own toolbar or pagination.',
    render: HandleDemo,
  },
];

export { demos };
