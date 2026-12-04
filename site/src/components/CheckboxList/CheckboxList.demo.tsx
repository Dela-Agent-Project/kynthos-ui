import { useState } from 'react';
import { CheckboxList, CheckboxListItem, FormLayout } from '@kynthos/ui';
import type { DemoEntry } from '@/docs/types';

// 受控复选组：共享一个 value 数组。
function BasicDemo() {
  const [value, setValue] = useState<string[]>(['apple']);
  return (
    <div className="k:grid k:max-w-md k:gap-3">
      <CheckboxList
        label="Fruit"
        description="Pick any that apply."
        value={value}
        onChange={setValue}
      >
        <CheckboxListItem label="Apple" value="apple" />
        <CheckboxListItem label="Banana" value="banana" description="Yellow fruit." />
        <CheckboxListItem label="Cherry" value="cherry" />
      </CheckboxList>
      <p role="status" className="k:text-xs k:text-ink-3">
        Selected: {value.length > 0 ? value.join(', ') : '(none)'}
      </p>
    </div>
  );
}

// 密度、分隔线与行尾内容。
function DensityDemo() {
  const [value, setValue] = useState<string[]>(['design']);
  return (
    <CheckboxList
      label="Project areas"
      description="Dividers and end content help scan longer lists."
      value={value}
      onChange={setValue}
      hasDividers
      density="spacious"
      className="k:max-w-md"
    >
      <CheckboxListItem label="Design" value="design" endContent="12 files" />
      <CheckboxListItem label="Engineering" value="engineering" endContent="48 files" />
      <CheckboxListItem label="Research" value="research" endContent="7 files" />
    </CheckboxList>
  );
}

// 必填、错误、禁用与只读。
function StatesDemo() {
  return (
    <FormLayout className="k:max-w-md">
      <CheckboxList
        label="Required"
        value={[]}
        onChange={() => {}}
        isRequired
        status={{ type: 'error', message: 'Choose at least one option.' }}
      >
        <CheckboxListItem label="Email" value="email" />
        <CheckboxListItem label="SMS" value="sms" />
      </CheckboxList>
      <CheckboxList label="Disabled" value={['email']} onChange={() => {}} isDisabled disabledMessage="Notifications are set by your organization.">
        <CheckboxListItem label="Email" value="email" />
        <CheckboxListItem label="SMS" value="sms" />
      </CheckboxList>
      <CheckboxList label="Read-only" value={['email']} onChange={() => {}} isReadOnly>
        <CheckboxListItem label="Email" value="email" />
        <CheckboxListItem label="SMS" value="sms" />
      </CheckboxList>
      <CheckboxList label="Optional" value={[]} onChange={() => {}} isOptional>
        <CheckboxListItem label="Send me product updates" value="updates" />
      </CheckboxList>
    </FormLayout>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'basic',
    title: 'Grouped checkboxes',
    description:
      'One label, one description and one value array; every row reports into onChange with the complete next set.',
    render: BasicDemo,
  },
  {
    id: 'density',
    title: 'Density, dividers and end content',
    description: 'spacious rows with 1px dividers and a trailing count make longer lists easier to scan.',
    render: DensityDemo,
  },
  {
    id: 'states',
    title: 'Required, disabled and read-only',
    description:
      'Required is announced on the group; disabled blocks every row with a reason; read-only keeps full contrast while blocking changes.',
    render: StatesDemo,
  },
];
