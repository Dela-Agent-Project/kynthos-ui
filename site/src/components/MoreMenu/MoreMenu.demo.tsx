import { Archive, Copy, Pencil, Trash2 } from 'lucide-react';
import { MoreMenu } from '@kynthos/ui';
import type { DemoEntry } from '@/docs/types';

function RowActionsDemo() {
  return (
    <div className="k:flex k:items-center k:justify-between k:gap-4 k:rounded-card k:border k:border-line k:bg-surface k:px-4 k:py-3">
      <div className="k:min-w-0">
        <p className="k:text-sm k:font-medium k:text-ink">Quarterly report.pdf</p>
        <p className="k:text-xs k:text-ink-3">2.4 MB · edited 2 days ago</p>
      </div>
      <MoreMenu
        alignment="end"
        items={[
          { type: 'label', label: 'File' },
          { id: 'copy', icon: <Copy className="k:size-4" />, label: 'Duplicate' },
          { id: 'rename', icon: <Pencil className="k:size-4" />, label: 'Rename' },
          { type: 'separator' },
          { id: 'archive', icon: <Archive className="k:size-4" />, label: 'Archive' },
          { id: 'delete', icon: <Trash2 className="k:size-4" />, label: 'Delete', variant: 'danger' },
        ]}
        label="File actions"
      />
    </div>
  );
}

function StatesDemo() {
  return (
    <div className="k:flex k:flex-wrap k:items-center k:gap-3">
      <MoreMenu items={[{ id: 'edit', label: 'Edit' }]} label="Default size" />
      <MoreMenu items={[{ id: 'edit', label: 'Edit' }]} label="Small trigger" size="sm" />
      <MoreMenu isDisabled items={[{ id: 'edit', label: 'Edit' }]} label="Disabled trigger" />
      <MoreMenu
        items={[
          { id: 'edit', label: 'Edit' },
          { id: 'archive', isDisabled: true, label: 'Archive (locked)' },
        ]}
        label="Menu with a disabled row"
      />
    </div>
  );
}

const demos: DemoEntry[] = [
  {
    id: 'more-menu-row',
    title: 'Row actions',
    description: 'The usual place for an overflow menu: the end of a table or list row.',
    openVia: 'click',
    portal: true,
    render: RowActionsDemo,
  },
  {
    id: 'more-menu-states',
    title: 'Sizes and disabled states',
    description: 'Trigger sizes, a disabled trigger, and a menu with an unavailable row.',
    openVia: 'click',
    portal: true,
    render: StatesDemo,
  },
];

export { demos };
