import { ScrollableArea, Text } from '@kynthos/ui';
import type { DemoEntry } from '@/docs/types';

const entries = Array.from({ length: 18 }, (_, index) => ({
  id: index,
  title: `Study session ${index + 1}`,
  detail: `${(index % 4) + 1} pomodoros · ${12 + index * 3} minutes`,
}));

function BlockDemo() {
  return (
    <div className="k:w-full k:max-w-full k:min-w-0">
      <ScrollableArea
        className="k:rounded-card k:border k:border-line"
        height={220}
        label="Recent study sessions"
      >
        <ul className="k:divide-y k:divide-line">
          {entries.map((entry) => (
            <li className="k:px-3 k:py-2.5" key={entry.id}>
              <p className="k:text-sm k:font-medium k:text-ink">{entry.title}</p>
              <p className="k:text-xs k:text-ink-3">{entry.detail}</p>
            </li>
          ))}
        </ul>
      </ScrollableArea>
      <Text type="supporting" className="k:mt-2">
        The viewport enters the Tab order because the list is taller than 220px.
      </Text>
    </div>
  );
}

function InlineDemo() {
  return (
    <div className="k:w-full k:max-w-full k:min-w-0">
      <ScrollableArea
        axis="inline"
        className="k:rounded-card k:border k:border-line"
        label="Grade breakdown"
        padding={2}
      >
        <div className="k:flex k:gap-2">
          {Array.from({ length: 12 }, (_, index) => (
            <div
              className="k:w-24 k:shrink-0 k:rounded-card k:bg-inset k:p-3 k:text-center"
              key={index}
            >
              <p className="k:text-xs k:text-ink-3">Week {index + 1}</p>
              <p className="k:text-sm k:font-medium k:text-ink">{70 + ((index * 7) % 30)}%</p>
            </div>
          ))}
        </div>
      </ScrollableArea>
      <Text type="supporting" className="k:mt-2">
        Inline scrolling keeps the content at max-content width; padding stays inside the viewport.
      </Text>
    </div>
  );
}

function StickyDemo() {
  return (
    <div className="k:w-full k:max-w-full k:min-w-0">
      <ScrollableArea
        axis="block"
        className="k:rounded-card k:border k:border-line"
        height={200}
        label="Grouped activity"
      >
        <div className="k:sticky k:top-0 k:z-10 k:border-b k:border-line k:bg-surface k:px-3 k:py-2 k:text-xs k:font-medium k:text-ink-2">
          Today
        </div>
        <ul>
          {entries.slice(0, 8).map((entry) => (
            <li className="k:border-b k:border-line k:px-3 k:py-2.5 k:last:border-b-0" key={entry.id}>
              <p className="k:text-sm k:text-ink">{entry.title}</p>
            </li>
          ))}
        </ul>
        <div className="k:sticky k:top-0 k:z-10 k:border-y k:border-line k:bg-surface k:px-3 k:py-2 k:text-xs k:font-medium k:text-ink-2">
          Yesterday
        </div>
        <ul>
          {entries.slice(8).map((entry) => (
            <li className="k:border-b k:border-line k:px-3 k:py-2.5 k:last:border-b-0" key={entry.id}>
              <p className="k:text-sm k:text-ink">{entry.title}</p>
            </li>
          ))}
        </ul>
      </ScrollableArea>
      <Text type="supporting" className="k:mt-2">
        Sticky section headers work natively inside the content box; no extra scroll logic is needed.
      </Text>
    </div>
  );
}

const demos: DemoEntry[] = [
  {
    id: 'scrollable-area-block',
    title: 'Vertical viewport',
    description:
      'A fixed-height block viewport. Keyboard users can Tab to it only because it actually scrolls; the content is ordinary flow.',
    render: BlockDemo,
  },
  {
    id: 'scrollable-area-inline',
    title: 'Horizontal viewport',
    description:
      'axis="inline" grows the content box to max-content while keeping a 100% minimum, and limits overscroll containment to the horizontal axis.',
    render: InlineDemo,
  },
  {
    id: 'scrollable-area-sticky',
    title: 'Sticky headers',
    description:
      'Sticky positioning works inside the observed content box, giving grouped lists a header that stays visible while scrolling.',
    render: StickyDemo,
  },
];

export { demos };
