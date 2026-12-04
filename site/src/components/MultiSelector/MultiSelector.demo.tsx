import { useState } from 'react';
import { FormLayout, MultiSelector } from '@kynthos/ui';
import type { DemoEntry } from '@/docs/types';

const tags = [
  { value: 'research', label: 'Research' },
  { value: 'teaching', label: 'Teaching' },
  { value: 'admin', label: 'Administration' },
  { value: 'design', label: 'Design' },
  { value: 'engineering', label: 'Engineering' },
  { value: 'archive', label: 'Archive', disabled: true },
];

// 受控多选：数量摘要 + 清除；选择结果写在下方。
function BasicDemo() {
  const [value, setValue] = useState<string[]>(['research']);
  return (
    <div className="k:grid k:max-w-md k:gap-3">
      <MultiSelector
        label="Labels"
        description="Six options, one of them disabled."
        options={tags}
        value={value}
        onChange={setValue}
        hasClear
      />
      <p role="status" className="k:text-xs k:text-ink-3">
        Selected: {value.length > 0 ? value.join(', ') : '(none)'}
      </p>
    </div>
  );
}

// 搜索 + 全选 + 徽章摘要。
function SearchDemo() {
  const [value, setValue] = useState<string[]>(['design', 'engineering', 'research']);
  return (
    <div className="k:grid k:max-w-md k:gap-3">
      <MultiSelector
        label="Visible labels"
        description="Search filters by label; select all only touches enabled options."
        options={tags}
        value={value}
        onChange={setValue}
        hasSearch
        hasSelectAll
        hasClear
        triggerDisplay="badges"
        maxBadges={2}
      />
      <MultiSelector
        label="Compact summary"
        options={tags}
        value={value}
        onChange={setValue}
        triggerDisplay="labels"
      />
    </div>
  );
}

// 尺寸、只读、禁用与错误状态。
function StatesDemo() {
  return (
    <FormLayout className="k:max-w-md">
      <MultiSelector label="Small" size="sm" options={tags} value={['research']} onChange={() => {}} />
      <MultiSelector
        label="Read-only"
        options={tags}
        value={['research', 'teaching']}
        onChange={() => {}}
        isReadOnly
      />
      <MultiSelector
        label="Disabled"
        options={tags}
        value={['admin']}
        onChange={() => {}}
        isDisabled
        disabledMessage="Archived workspaces cannot change labels."
      />
      <MultiSelector
        label="Invalid"
        options={tags}
        value={[]}
        onChange={() => {}}
        status={{ type: 'error', message: 'Choose at least one label.' }}
      />
    </FormLayout>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'basic',
    title: 'Multiple selection',
    description:
      'The trigger reports the selection as a count; rows toggle without closing the panel, and the clear button empties the set.',
    render: BasicDemo,
  },
  {
    id: 'search',
    title: 'Search, select all and badges',
    description:
      'With search the panel filters as you type and hides the select-all row; badges cap at two chips plus a +N counter.',
    render: SearchDemo,
  },
  {
    id: 'states',
    title: 'Sizes and states',
    description: 'Read-only stays readable and focusable; disabled gives a reason; errors announce below the field.',
    render: StatesDemo,
  },
];
