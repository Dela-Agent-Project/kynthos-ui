import { useId, useState } from 'react';
import { Tab, Tabs } from '@kynthos/ui';
import type { DemoEntry } from '@/docs/types';

const views = [
  { value: 'overview', label: 'Overview', body: 'Summary cards, recent activity and pinned links live here.' },
  { value: 'activity', label: 'Activity', body: 'A chronological feed of comments, edits and reviews.' },
  { value: 'settings', label: 'Settings', body: 'Name, visibility and notification preferences.' },
];

// 受控标签条：面板随选中值切换，键盘方向键自动激活。
function BasicDemo() {
  // 明暗两帧各挂载一次；useId 前缀让 tab 与 panel 的 id 在两帧里都唯一。
  const id = useId();
  const panelId = (view: { value: string }) => `${id}-panel-${view.value}`;
  const [value, setValue] = useState('overview');
  const current = views.find((view) => view.value === value) ?? views[0];
  return (
    <div className="k:grid k:w-full k:max-w-lg k:gap-3">
      <Tabs value={value} onValueChange={setValue} aria-label="Project views" hasDivider>
        {views.map((view) => (
          <Tab key={view.value} value={view.value} label={view.label} panelId={panelId(view)} />
        ))}
      </Tabs>
      <div
        id={panelId(current ?? views[0]!)}
        role="tabpanel"
        aria-label={current?.label}
        className="k:rounded-card k:border k:border-line k:bg-surface k:p-4 k:text-sm k:text-ink"
      >
        {current?.body}
      </div>
    </div>
  );
}

// 尺寸：sm/md/lg 的标签高度。
function SizesDemo() {
  const [sm, setSm] = useState('one');
  const [md, setMd] = useState('one');
  const [lg, setLg] = useState('one');
  return (
    <div className="k:grid k:w-full k:max-w-lg k:gap-4">
      <Tabs value={sm} onValueChange={setSm} size="sm" aria-label="Small tabs">
        <Tab value="one" label="One" />
        <Tab value="two" label="Two" />
      </Tabs>
      <Tabs value={md} onValueChange={setMd} aria-label="Medium tabs">
        <Tab value="one" label="One" />
        <Tab value="two" label="Two" />
      </Tabs>
      <Tabs value={lg} onValueChange={setLg} size="lg" aria-label="Large tabs">
        <Tab value="one" label="One" />
        <Tab value="two" label="Two" />
      </Tabs>
    </div>
  );
}

// 等分布局、图标、计数、禁用与链接标签。
function VariantsDemo() {
  const [value, setValue] = useState('inbox');
  return (
    <div className="k:grid k:w-full k:max-w-lg k:gap-4">
      <Tabs value={value} onValueChange={setValue} layout="fill" hasDivider aria-label="Mailboxes">
        <Tab value="inbox" label="Inbox" endContent="12" />
        <Tab value="drafts" label="Drafts" endContent="3" />
        <Tab value="archive" label="Archive" isDisabled />
      </Tabs>
      <Tabs value={value} onValueChange={setValue} size="sm" aria-label="Mailboxes small">
        <Tab value="inbox" label="Inbox" icon={<span aria-hidden="true">◆</span>} />
        <Tab value="drafts" label="Drafts" />
        <Tab value="archive" label="Archive" href="#archive" />
      </Tabs>
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'basic',
    title: 'Switch between views',
    description:
      'A controlled strip with a divider. Left/Right arrows move and activate, Home/End jump to the ends, and each tab points at its panel through aria-controls.',
    render: BasicDemo,
  },
  {
    id: 'sizes',
    title: 'Sizes',
    description: 'Tab height follows the shared sm/md/lg control scale.',
    render: SizesDemo,
  },
  {
    id: 'variants',
    title: 'Fill, counts, disabled and links',
    description:
      'Fill divides the width equally; endContent holds counts; disabled tabs leave the tab order; href renders an anchor tab without blocking navigation.',
    render: VariantsDemo,
  },
];
