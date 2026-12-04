import { FileText, Folder, Image as ImageIcon, MoreHorizontal, Users } from 'lucide-react';
import { Item } from '@kynthos/ui';
import type { DemoEntry } from '@/docs/types';

function BasicDemo() {
  return (
    <div className="k:flex k:w-full k:max-w-md k:flex-col">
      <Item
        description="Folder · 12 items"
        label="Design system"
        startContent={<Folder aria-hidden="true" className="k:size-4 k:text-ink-3" />}
      />
      <Item
        description="PDF · 2.4 MB · edited today"
        endContent={<span className="k:text-2xs k:text-ink-3">v3</span>}
        label="Quarterly report.pdf"
        startContent={<FileText aria-hidden="true" className="k:size-4 k:text-ink-3" />}
      />
      <Item
        description="PNG · 640 × 480"
        label="cover-art.png"
        startContent={<ImageIcon aria-hidden="true" className="k:size-4 k:text-ink-3" />}
      />
    </div>
  );
}

function InteractiveDemo() {
  return (
    <div className="k:flex k:w-full k:max-w-md k:flex-col">
      <Item href="#team-design" label="Design team" startContent={<Users aria-hidden="true" className="k:size-4" />} />
      <Item
        description="Opens on Enter or click"
        label="Button row"
        startContent={<Folder aria-hidden="true" className="k:size-4" />}
        onClick={() => {}}
      />
      <Item
        description="The row action stays separate"
        endContent={
          <button
            aria-label="Row actions"
            className="k:rounded-control k:p-1 k:text-ink-3 k:hover:bg-hover k:hover:text-ink"
            type="button"
          >
            <MoreHorizontal aria-hidden="true" className="k:size-4" />
          </button>
        }
        label="Nested action"
        onClick={() => {}}
      />
      <Item isDisabled label="Disabled row" startContent={<Folder aria-hidden="true" className="k:size-4" />} onClick={() => {}} />
    </div>
  );
}

function StatesDemo() {
  return (
    <div className="k:flex k:w-full k:max-w-md k:flex-col">
      <Item label="Default" marker="01" />
      <Item isHighlighted label="Highlighted" marker="02" />
      <Item isSelected label="Selected" marker="03" />
      <Item density="compact" label="Compact" marker="04" />
      <Item density="spacious" label="Spacious" marker="05" />
      <Item description="Clamped to two lines so long text never pushes the row taller than expected." label="Clamped description" labelLines={1} descriptionLines={2} />
      <Item description="Inline layout puts detail beside the label" label="Inline" layout="inline" />
    </div>
  );
}

const demos: DemoEntry[] = [
  {
    id: 'item-basic',
    title: 'Static rows',
    description: 'Icons, descriptions and trailing metadata in a non-interactive row.',
    render: BasicDemo,
  },
  {
    id: 'item-interactive',
    title: 'Interactive rows',
    description: 'Link, button, nested row action and a disabled row.',
    render: InteractiveDemo,
  },
  {
    id: 'item-states',
    title: 'States and density',
    description: 'Highlight, selection, compact and spacious density, clamped text and inline layout.',
    render: StatesDemo,
  },
];

export { demos };
