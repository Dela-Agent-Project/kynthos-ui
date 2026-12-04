import { useState } from 'react';
import { FormLayout, Typeahead, type TypeaheadItem } from '@kynthos/ui';
import type { DemoEntry } from '@/docs/types';

// 本地同步数据源：数据量小，直接过滤，防抖设 0。
const courses: TypeaheadItem[] = [
  { id: 'cs101', label: 'CS101 · Introduction to Programming' },
  { id: 'cs201', label: 'CS201 · Data Structures' },
  { id: 'cs301', label: 'CS301 · Operating Systems' },
  { id: 'ma101', label: 'MA101 · Calculus I' },
  { id: 'ma201', label: 'MA201 · Linear Algebra' },
  { id: 'ph101', label: 'PH101 · Mechanics' },
];

const localSource = {
  search: (query: string) =>
    courses.filter((item) => item.label.toLowerCase().includes(query.toLowerCase())),
  bootstrap: () => courses.slice(0, 4),
};

function BasicDemo() {
  const [value, setValue] = useState<TypeaheadItem | null>(null);
  return (
    <div className="k:grid k:max-w-md k:gap-3">
      <Typeahead
        label="Course"
        description="Type to search six courses. Focus shows recent picks first."
        searchSource={localSource}
        value={value}
        onChange={setValue}
        hasEntriesOnFocus
        debounceMs={0}
        placeholder="Search courses..."
      />
      <p role="status" className="k:text-xs k:text-ink-3">
        Selected: {value?.label ?? '(none)'}
      </p>
    </div>
  );
}

// 异步数据源：模拟远端请求与取消，防抖 150ms，显示加载态。
const members = ['Chen', 'Jiang', 'Li', 'Sun', 'Wang', 'Zhang'];
let pending: ReturnType<typeof setTimeout> | null = null;

const remoteSource = {
  search: (query: string) =>
    new Promise<TypeaheadItem[]>((resolve) => {
      if (pending != null) clearTimeout(pending);
      pending = setTimeout(() => {
        resolve(
          members
            .filter((name) => name.toLowerCase().startsWith(query.toLowerCase()))
            .map((name) => ({ id: name.toLowerCase(), label: `${name} Ming` })),
        );
      }, 600);
    }),
  bootstrap: () => Promise.resolve(members.map((name) => ({ id: name.toLowerCase(), label: `${name} Ming` }))),
  cancel: () => {
    if (pending != null) clearTimeout(pending);
    pending = null;
  },
};

function AsyncDemo() {
  const [value, setValue] = useState<TypeaheadItem | null>(null);
  return (
    <div className="k:grid k:max-w-md k:gap-3">
      <Typeahead
        label="Reviewer"
        description="Remote source with a 600 ms response; the spinner shows while the search is in flight."
        searchSource={remoteSource}
        value={value}
        onChange={setValue}
        debounceMs={150}
        placeholder="Search people..."
        hasClear
      />
      <p role="status" className="k:text-xs k:text-ink-3">
        Assigned: {value?.label ?? '(none)'}
      </p>
    </div>
  );
}

// 状态同屏：必填、错误、禁用与尺寸。
function StatesDemo() {
  return (
    <FormLayout className="k:max-w-md">
      <Typeahead
        label="Required"
        searchSource={localSource}
        value={null}
        onChange={() => {}}
        isRequired
        debounceMs={0}
      />
      <Typeahead
        label="Invalid"
        searchSource={localSource}
        value={null}
        onChange={() => {}}
        debounceMs={0}
        status={{ type: 'error', message: 'This course is full.' }}
      />
      <Typeahead
        label="Disabled"
        searchSource={localSource}
        value={courses[0] ?? null}
        onChange={() => {}}
        isDisabled
        disabledMessage="Registration is closed."
        debounceMs={0}
      />
      <Typeahead
        label="Small"
        size="sm"
        searchSource={localSource}
        value={null}
        onChange={() => {}}
        hasEntriesOnFocus
        debounceMs={0}
      />
    </FormLayout>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'basic',
    title: 'Local search',
    description:
      'A synchronous SearchSource filtered by label. Arrow keys move the highlight, Enter selects and Escape restores the selected label.',
    render: BasicDemo,
  },
  {
    id: 'async',
    title: 'Async source with loading',
    description:
      'A promise-based source with debounce and cancel; a spinner replaces the clear button while the search is pending.',
    render: AsyncDemo,
  },
  {
    id: 'states',
    title: 'Field states',
    description: 'Required, error, disabled and small sizes share the field contract with NumberInput and Tokenizer.',
    render: StatesDemo,
  },
];
