import { useState } from 'react';
import type { DemoEntry } from '@/docs/types';
import { FormLayout, Tokenizer, type TokenizerItem, type TokenizerSearchSource } from '@kynthos/ui';

// 本地数组数据源：search 过滤、bootstrap 返回全部。真实项目里换成
// 带 cancel 的 fetch 即可，接口形状不变。
const topics = [
  { id: 'design', label: 'Design' },
  { id: 'engineering', label: 'Engineering' },
  { id: 'research', label: 'Research' },
  { id: 'operations', label: 'Operations' },
];

const topicSource: TokenizerSearchSource = {
  search: (query) =>
    topics.filter((topic) => topic.label.toLowerCase().includes(query.toLowerCase())),
  bootstrap: () => topics,
};

const people = [
  { id: 'mira', label: 'Mira Chen' },
  { id: 'jonas', label: 'Jonas Weber' },
  { id: 'amara', label: 'Amara Okafor' },
  { id: 'li', label: 'Li Wen' },
];

const peopleSource: TokenizerSearchSource = {
  search: (query) =>
    people.filter((person) => person.label.toLowerCase().includes(query.toLowerCase())),
  bootstrap: () => people,
};

// 自由标签：hasCreate 允许把不存在的文本变成新 token，hasClear 一次清空。
// 聚焦即给出候选，演示不必先输入就能看到 listbox。
function TaggingDemo() {
  const [tags, setTags] = useState<TokenizerItem[]>([]);

  return (
    <div className="k:grid k:max-w-md k:gap-3">
      <Tokenizer
        label="Topics"
        searchSource={topicSource}
        value={tags}
        onChange={(items) => setTags(items)}
        hasEntriesOnFocus
        hasCreate
        hasClear
        placeholder="Search or create a topic"
        description="Pick existing topics or type a new one."
      />
      <p role="status" className="k:text-xs k:text-ink-3">
        {tags.length === 0 ? 'No topics yet.' : tags.map((tag) => tag.label).join(', ')}
      </p>
    </div>
  );
}

// 成员选择：聚焦即列出候选，maxEntries 限制人数，达到上限后输入框转为只读。
function ReviewersDemo() {
  const [reviewers, setReviewers] = useState<TokenizerItem[]>([]);

  return (
    <div className="k:grid k:max-w-md k:gap-3">
      <Tokenizer
        label="Reviewers"
        searchSource={peopleSource}
        value={reviewers}
        onChange={(items) => setReviewers(items)}
        hasEntriesOnFocus
        maxEntries={3}
        placeholder="Add reviewers"
        description="Up to three reviewers."
      />
      <p role="status" className="k:text-xs k:text-ink-3">
        {reviewers.length === 0 ? 'No reviewers selected.' : `${reviewers.length} of 3 selected`}
      </p>
    </div>
  );
}

// 状态矩阵：禁用（带原因）与错误状态。
function StatesDemo() {
  return (
    <FormLayout className="k:max-w-md">
      <Tokenizer
        label="Locked topics"
        searchSource={topicSource}
        value={[topics[1]!]}
        isDisabled
        disabledMessage="Topics are managed by the course owner."
        onChange={() => {}}
      />
      <Tokenizer
        label="Required reviewers"
        searchSource={peopleSource}
        value={[]}
        isRequired
        status={{ type: 'error', message: 'Select at least one reviewer.' }}
        onChange={() => {}}
      />
    </FormLayout>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'tagging',
    title: 'Search, create and clear',
    description:
      'Type to filter; hasCreate adds a "Create …" row for free text; chips remove one item and the clear button removes all.',
    portal: true,
    openVia: 'click',
    render: TaggingDemo,
  },
  {
    id: 'reviewers',
    title: 'Bootstrap and limits',
    description:
      'hasEntriesOnFocus shows candidates before typing, and maxEntries turns the input read-only, keeps focus and closes the menu once the set is full.',
    portal: true,
    openVia: 'click',
    render: ReviewersDemo,
  },
  {
    id: 'states',
    title: 'Disabled and invalid',
    description:
      'Disabled keeps chips visible but blocks removal and search; status error marks the combobox invalid and announces the message.',
    render: StatesDemo,
  },
];
