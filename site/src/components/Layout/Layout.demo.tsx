import { Heading, Layout, Text } from '@kynthos/ui';
import type { DemoEntry } from '@/docs/types';

function FiveSlotsDemo() {
  return (
    <div className="k:h-96 k:w-full k:overflow-hidden k:rounded-card k:border k:border-line">
      <Layout
        defaultHasDividers
        footer={
          <div className="k:px-4 k:py-2 k:text-xs k:text-ink-3">Autosaved 2 minutes ago</div>
        }
        header={
          <div className="k:flex k:items-center k:justify-between k:px-4 k:py-3">
            <span className="k:text-sm k:font-semibold k:text-ink">Course planner</span>
            <span className="k:text-xs k:text-ink-3">Spring term</span>
          </div>
        }
        height="fill"
        start={
          <div className="k:w-28 k:p-3 k:max-md:hidden">
            <p className="k:text-xs k:font-medium k:text-ink-3">Filters</p>
            <ul className="k:mt-2 k:space-y-1 k:text-sm k:text-ink-2">
              <li>All courses</li>
              <li>CS</li>
              <li>Math</li>
              <li>Writing</li>
            </ul>
          </div>
        }
        end={
          <div className="k:w-36 k:p-3 k:max-md:hidden">
            <p className="k:text-xs k:font-medium k:text-ink-3">Upcoming</p>
            <div className="k:mt-2 k:rounded-card k:bg-inset k:p-2">
              <p className="k:text-sm k:font-medium k:text-ink">Problem set 6</p>
              <p className="k:text-xs k:text-ink-3">Due Thursday</p>
            </div>
          </div>
        }
      >
        <div className="k:p-4">
          <Heading level={3}>Today</Heading>
          <Text className="k:mt-2" type="supporting">
            Header and footer span the full width; the side panels collapse first.
          </Text>
          <div className="k:mt-3 k:space-y-2">
            {['09:00 Lecture', '11:00 Lab'].map((entry) => (
              <div className="k:rounded-card k:border k:border-line k:p-2.5 k:text-sm k:text-ink" key={entry}>
                {entry}
              </div>
            ))}
          </div>
        </div>
      </Layout>
    </div>
  );
}

function ContentWidthDemo() {
  return (
    <div className="k:w-full k:rounded-card k:border k:border-line">
      <Layout
        defaultHasDividers
        footer={<div className="k:px-6 k:py-2 k:text-xs k:text-ink-3">End of document</div>}
        header={<div className="k:px-6 k:py-3 k:text-sm k:font-semibold k:text-ink">Reading view</div>}
        height="auto"
        contentWidth={560}
        padding={6}
      >
        <Heading level={3}>A measured column</Heading>
        <Text className="k:mt-2" display="block">
          contentWidth caps the text column and centers it without moving the header, footer, or
          padding. This keeps long-form pages readable while the chrome stays full width.
        </Text>
        <Text className="k:mt-2" display="block" type="supporting">
          Numbers are pixels; strings such as 100% or 48rem pass through unchanged.
        </Text>
      </Layout>
    </div>
  );
}

const demos: DemoEntry[] = [
  {
    id: 'layout-slots',
    title: 'Five slots',
    description:
      'Header, start, content, end, and footer in one flex column. Dividers appear only between rendered slots.',
    render: FiveSlotsDemo,
  },
  {
    id: 'layout-content-width',
    title: 'Measured content',
    description:
      'contentWidth and padding create a readable column while the surrounding chrome stays full width.',
    render: ContentWidthDemo,
  },
];

export { demos };
