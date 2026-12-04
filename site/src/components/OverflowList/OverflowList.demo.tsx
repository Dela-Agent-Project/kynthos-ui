import { useState } from 'react';
import { Badge, Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, OverflowList, Text } from '@kynthos/ui';
import type { DemoEntry } from '@/docs/types';
import type { OverflowItem } from '@kynthos/ui';

const labels = ['Overview', 'Activity', 'Members', 'Settings', 'Billing', 'Integrations'];

function OverflowBadge({ items }: { items: OverflowItem[] }) {
  return (
    <Badge tone="neutral" variant="status">
      +{items.length}
    </Badge>
  );
}

function OverflowMenu({ items }: { items: OverflowItem[] }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size="sm" variant="outline">
          +{items.length} more
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {items.map((item) => (
          <DropdownMenuItem key={item.index}>{labels[item.index]}</DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function BasicDemo() {
  return (
    <div className="k:w-full k:max-w-full k:min-w-0 k:rounded-card k:border k:border-line k:p-2">
      <OverflowList overflowRenderer={(items) => <OverflowBadge items={items} />}>
        {labels.map((label) => (
          <Button key={label} size="sm" variant="ghost">
            {label}
          </Button>
        ))}
      </OverflowList>
    </div>
  );
}

function MenuDemo() {
  const [collapsed, setCollapsed] = useState<string[]>([]);
  return (
    <div className="k:flex k:w-full k:max-w-full k:min-w-0 k:flex-col k:gap-2">
      <div className="k:min-w-0 k:rounded-card k:border k:border-line k:p-2">
        <OverflowList
          onOverflowChange={(items) => setCollapsed(items.map((item) => labels[item.index] ?? ''))}
          overflowRenderer={(items) => <OverflowMenu items={items} />}
        >
          {labels.map((label) => (
            <Button key={label} size="sm" variant="ghost">
              {label}
            </Button>
          ))}
        </OverflowList>
      </div>
      <Text type="supporting">
        Collapsed: {collapsed.length === 0 ? 'none' : collapsed.join(', ')}
      </Text>
    </div>
  );
}

function StartCollapseDemo() {
  return (
    <div className="k:w-full k:max-w-full k:min-w-0 k:rounded-card k:border k:border-line k:p-2">
      <OverflowList
        collapseFrom="start"
        gap={1}
        overflowRenderer={(items) => <OverflowBadge items={items} />}
      >
        {['Draft', 'In review', 'Approved', 'Published', 'Archived'].map((label) => (
          <Badge key={label} tone="neutral" variant="status">
            {label}
          </Badge>
        ))}
      </OverflowList>
    </div>
  );
}

function CappedDemo() {
  return (
    <div className="k:flex k:w-full k:min-w-0 k:flex-col k:gap-2">
      <div className="k:min-w-0 k:rounded-card k:border k:border-line k:p-2">
        <OverflowList
          gap={1}
          maxVisibleItems={3}
          overflowRenderer={(items) => <OverflowBadge items={items} />}
        >
          {labels.map((label) => (
            <Button key={label} size="sm" variant="secondary">
              {label}
            </Button>
          ))}
        </OverflowList>
      </div>
      <Text type="supporting">maxVisibleItems caps the row at three even on a wide screen.</Text>
    </div>
  );
}

const demos: DemoEntry[] = [
  // 默认示例先放可点的菜单：375px 下 “+N” 徽标只是计数，被折叠的动作点不到；
  // 菜单触发器让所有动作在手机上仍然可达。
  {
    id: 'overflow-list-menu',
    title: 'Hidden items in a menu',
    description:
      'The recommended pattern: overflowRenderer is a real menu trigger, and onOverflowChange lets surrounding UI know which actions moved.',
    render: MenuDemo,
  },
  {
    id: 'overflow-list-basic',
    title: 'Count indicator',
    description:
      'Items that do not fit are replaced by a count badge. The hidden actions stay out of the Tab order, which is acceptable only when the count is informational; use the menu pattern when those actions must remain reachable.',
    render: BasicDemo,
  },
  {
    id: 'overflow-list-start',
    title: 'Collapse from the start',
    description:
      'collapseFrom="start" keeps the newest or most important trailing items visible and puts the indicator first.',
    render: StartCollapseDemo,
  },
  {
    id: 'overflow-list-capped',
    title: 'Maximum visible items',
    description:
      'maxVisibleItems caps the row regardless of available width, useful for keeping a uniform toolbar height.',
    render: CappedDemo,
  },
];

export { demos };
