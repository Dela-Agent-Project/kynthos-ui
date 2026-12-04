import { useState } from 'react';
import { FileText, Folder, Image } from 'lucide-react';
import { TreeList } from '@kynthos/ui';
import type { TreeListItemData } from '@kynthos/ui';
import type { DemoEntry } from '@/docs/types';

const fileTree: TreeListItemData[] = [
  {
    id: 'src',
    label: 'src',
    isExpanded: true,
    startContent: <Folder className="k:size-4" />,
    children: [
      {
        id: 'components',
        label: 'components',
        isExpanded: true,
        startContent: <Folder className="k:size-4" />,
        children: [
          { id: 'button', label: 'Button.tsx', startContent: <FileText className="k:size-4" /> },
          { id: 'dialog', label: 'Dialog.tsx', startContent: <FileText className="k:size-4" /> },
        ],
      },
      { id: 'app', label: 'App.tsx', isSelected: true, startContent: <FileText className="k:size-4" /> },
      { id: 'tokens', label: 'tokens.css', startContent: <FileText className="k:size-4" /> },
    ],
  },
  {
    id: 'assets',
    label: 'assets',
    startContent: <Folder className="k:size-4" />,
    children: [
      { id: 'logo', label: 'logo.svg', startContent: <Image className="k:size-4" /> },
      { id: 'hero', label: 'hero.png', startContent: <Image className="k:size-4" /> },
    ],
  },
  { id: 'readme', label: 'README.md', startContent: <FileText className="k:size-4" /> },
  { id: 'archive', label: 'archive.zip', isDisabled: true, startContent: <FileText className="k:size-4" /> },
];

// 受控状态行：记录最近激活的行，展示 onSelect 的返回值。
function BasicDemo() {
  const [last, setLast] = useState('No row activated yet.');
  return (
    <div className="k:grid k:w-full k:max-w-sm k:gap-3">
      <TreeList
        items={fileTree}
        header="Project files"
        onSelect={(item) => setLast(`Activated: ${item.id}`)}
      />
      <p role="status" className="k:text-xs k:text-ink-3">
        {last}
      </p>
    </div>
  );
}

// 紧凑密度 + 无连接线：适合嵌入侧栏或弹层。
function CompactDemo() {
  const items: TreeListItemData[] = [
    {
      id: 'drafts',
      label: 'Drafts',
      isExpanded: true,
      children: [
        { id: 'draft-a', label: 'Quarterly plan' },
        { id: 'draft-b', label: 'Launch notes' },
      ],
    },
    { id: 'published', label: 'Published' },
    { id: 'trash', label: 'Trash' },
  ];
  return (
    <div className="k:w-full k:max-w-xs k:rounded-card k:border k:border-line k:bg-surface k:p-2">
      <TreeList items={items} density="compact" variant="noGuides" label="Draft pages" />
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'basic',
    title: 'Nested file tree with selection',
    description:
      'Expanded branches come from isExpanded. Click or press Enter to toggle a folder; the status line shows the activated row. Arrow keys move, expand and collapse without leaving the tree.',
    render: BasicDemo,
  },
  {
    id: 'compact',
    title: 'Compact density without guides',
    description:
      'compact rows tighten the height and noGuides keeps indentation without connector lines, for a sidebar-scale tree.',
    render: CompactDemo,
  },
];
