import type { DemoEntry } from '@/docs/types';
import { Outline } from '@kynthos/ui';

function ControlledDemo() {
  return (
    <div className="k:flex k:w-full k:flex-col k:gap-4 k:sm:flex-row k:sm:gap-8">
      <div className="k:w-full k:min-w-0 k:sm:w-44 k:sm:shrink-0">
        <Outline activeId="installation" items={[
          { id: 'overview', label: 'Overview', level: 2 },
          { id: 'installation', label: 'Installation', level: 2 },
          { id: 'configuration', label: 'Configuration', level: 3 },
          { id: 'api', label: 'API reference', level: 2 },
        ]} />
      </div>
      <p className="k:min-w-0 k:flex-1 k:text-sm k:text-ink-3">
        Controlled: the active row stays fixed while the page scrolls.
      </p>
    </div>
  );
}

function CompactDemo() {
  return (
    <div className="k:w-48">
      <Outline density="compact" label="On this page" items={[
        { id: 'intro', label: 'Introduction', level: 1 },
        { id: 'setup', label: 'Setup', level: 2 },
        { id: 'deep', label: 'Nested detail', level: 3 },
        { id: 'next', label: 'Next steps', level: 2 },
      ]} />
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'controlled',
    title: 'Controlled outline',
    description: 'activeId fixes the current row and turns off scroll-spy; level controls indentation.',
    render: ControlledDemo,
  },
  {
    id: 'compact',
    title: 'Compact density',
    description: 'compact rows suit sidebars that also carry navigation or filters.',
    render: CompactDemo,
  },
];
