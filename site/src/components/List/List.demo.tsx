import { Bell, FileText, Folder, Inbox, Star } from 'lucide-react';
import { Badge, List, ListItem } from '@kynthos/ui';
import type { DemoEntry } from '@/docs/types';

function BasicDemo() {
  return (
    <div className="k:w-full k:max-w-md">
      {/* 手机用 inline：label 与 description 同一行，行高回到 56–64px。 */}
      <List header="Recent files">
        <ListItem
          description="Edited 2 hours ago"
          endContent={<span className="k:text-2xs k:text-ink-3">2h</span>}
          label="Design tokens"
          className="k:min-h-14 k:lg:min-h-0"
          layout="inline"
          startContent={<Folder aria-hidden="true" className="k:size-4 k:text-ink-3" />}
        />
        <ListItem
          description="PDF · 2.4 MB"
          label="Quarterly report.pdf"
          className="k:min-h-14 k:lg:min-h-0"
          layout="inline"
          startContent={<FileText aria-hidden="true" className="k:size-4 k:text-ink-3" />}
        />
        <ListItem
          description="Shared with the team"
          endContent={<Badge count={3} label="3 comments" variant="count" />}
          label="Launch checklist"
          className="k:min-h-14 k:lg:min-h-0"
          layout="inline"
          startContent={<Star aria-hidden="true" className="k:size-4 k:text-ink-3" />}
        />
      </List>
    </div>
  );
}

function InteractiveDemo() {
  return (
    <div className="k:w-full k:max-w-md">
      <List hasDividers label="Inbox">
        <ListItem
          endContent={<span className="k:text-2xs k:text-ink-3">09:12</span>}
          href="#message-1"
          label="Ada shared the parity report"
          className="k:min-h-14 k:lg:min-h-0"
          layout="inline"
          startContent={<Inbox aria-hidden="true" className="k:size-4 k:text-ink-3" />}
        />
        <ListItem
          endContent={<Badge count={2} label="2 unread" variant="count" />}
          href="#message-2"
          isSelected
          label="Weekly sync notes"
          className="k:min-h-14 k:lg:min-h-0"
          layout="inline"
          startContent={<Bell aria-hidden="true" className="k:size-4 k:text-ink-3" />}
        />
        <ListItem
          isDisabled
          label="Archived thread"
          className="k:min-h-14 k:lg:min-h-0"
          layout="inline"
          startContent={<Inbox aria-hidden="true" className="k:size-4 k:text-ink-3" />}
        />
      </List>
    </div>
  );
}

function StylesDemo() {
  return (
    <div className="k:flex k:w-full k:max-w-2xl k:flex-wrap k:gap-8">
      <div className="k:min-w-56 k:flex-1">
        <List header="Ordered" listStyle="decimal" start={4}>
          <ListItem label="Verify" />
          <ListItem label="Publish" />
          <ListItem label="Announce" />
        </List>
      </div>
      <div className="k:min-w-56 k:flex-1">
        <List density="compact" header="Compact, flush" listStyle="disc">
          <ListItem label="Compact row" />
          <ListItem label="Compact row" />
        </List>
      </div>
      <div className="k:min-w-56 k:flex-1">
        <List density="spacious" hasDividers header="Spacious">
          <ListItem label="Roomier row" />
          <ListItem label="Roomier row" />
        </List>
      </div>
    </div>
  );
}

const demos: DemoEntry[] = [
  {
    id: 'list-basic',
    title: 'Static list',
    description: 'A titled list of rows with icons, descriptions and trailing metadata.',
    render: BasicDemo,
  },
  {
    id: 'list-interactive',
    title: 'Links and selection',
    description: 'Link rows, a selected row and a disabled row with dividers.',
    render: InteractiveDemo,
  },
  {
    id: 'list-styles',
    title: 'Markers and density',
    description: 'Ordered list with a start number, compact bullets and a spacious divided list.',
    render: StylesDemo,
  },
];

export { demos };
