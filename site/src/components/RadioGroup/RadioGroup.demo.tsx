import { useId, useState } from 'react';
import type { DemoEntry } from '@/docs/types';
import { Field, RadioGroup, RadioGroupItem } from '@kynthos/ui';


// 一行选项：原生 label 通过 htmlFor 负责文字点击区域，aria-labelledby 负责
// 可访问名；两者是并列元素，隐藏 input 不会落在 label 里。
// Item 本身不带文字，两者缺一不可（见文档的无障碍一节）。
function Choice({
  value,
  label,
  disabled = false,
}: {
  value: string;
  label: string;
  disabled?: boolean;
}) {
  const labelId = useId();
  const controlId = `${labelId}-control`;
  return (
    <div
      className={
        disabled
          ? 'k:flex k:items-center k:gap-2 k:py-1.5 k:text-sm k:text-ink-3'
          : 'k:flex k:items-center k:gap-2 k:py-1.5 k:text-sm k:text-ink'
      }
    >
      <RadioGroupItem
        id={controlId}
        value={value}
        disabled={disabled}
        aria-labelledby={labelId}
      />
      {/* 原生 label 指向按钮而不是包裹它：整行文字可点，隐藏 input 不在 label 里。 */}
      <label
        id={labelId}
        htmlFor={controlId}
        className={disabled ? 'k:cursor-not-allowed' : 'k:cursor-pointer'}
      >
        {label}
      </label>
    </div>
  );
}

const studySlots = [
  { value: 'morning', label: 'Morning' },
  { value: 'afternoon', label: 'Afternoon' },
  { value: 'evening', label: 'Evening (full)', disabled: true },
];

function StudySlotDemo() {
  const titleId = useId();
  const [value, setValue] = useState('afternoon');
  const current = studySlots.find((slot) => slot.value === value)?.label ?? 'none';

  return (
    <div className="k:grid k:max-w-sm k:gap-2">
      <span id={titleId} className="k:text-sm k:font-medium k:text-ink">
        Preferred study slot
      </span>
      <RadioGroup
        aria-labelledby={titleId}
        name="study-slot"
        value={value}
        onValueChange={setValue}
      >
        {studySlots.map((slot) => (
          <Choice
            key={slot.value}
            value={slot.value}
            label={slot.label}
            disabled={slot.disabled}
          />
        ))}
      </RadioGroup>
      <p className="k:text-xs k:text-ink-3">Selected: {current}</p>
    </div>
  );
}

function DisabledGroupDemo() {
  const titleId = useId();
  return (
    <div className="k:grid k:max-w-sm k:gap-2">
      <span id={titleId} className="k:text-sm k:font-medium k:text-ink">
        Course track (locked)
      </span>
      <RadioGroup
        aria-labelledby={titleId}
        name="course-track"
        defaultValue="ai"
        disabled
      >
        <Choice value="ai" label="AI track" />
        <Choice value="systems" label="Systems track" />
      </RadioGroup>
      <p className="k:text-xs k:text-ink-3">
        The whole group is disabled: every row is dimmed, out of the Tab order,
        and skipped by the arrow keys.
      </p>
    </div>
  );
}

// Field 组合：label 通过 aria-labelledby 命名组，error 同时标记组和每个圆点。
// 选中项也必须变红，所以这里刻意预选一项，让视觉检查能测到选中态的错误边框。
function FieldErrorDemo() {
  return (
    <Field
      label="Preferred study slot"
      hint="This choice is used to schedule your sessions."
      error="Choose a study slot to continue."
      className="k:max-w-sm"
    >
      <RadioGroup name="field-study-slot" defaultValue="afternoon">
        <Choice value="morning" label="Morning" />
        <Choice value="afternoon" label="Afternoon" />
        <Choice value="evening" label="Evening" />
      </RadioGroup>
    </Field>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'study-slot',
    title: 'Choose one of three',
    description:
      'Click anywhere on a row to select it. A native label enlarges the hit area; aria-labelledby gives the radio button its name from the visible text. The third option is disabled and skipped by pointer and keyboard.',
    render: StudySlotDemo,
  },
  {
    id: 'disabled-group',
    title: 'Disabled group',
    description:
      'disabled on the root disables every item with the native disabled attribute, so the group leaves the Tab order and the arrow keys walk past it. The checked value stays readable.',
    render: DisabledGroupDemo,
  },
  {
    id: 'field-error',
    title: 'Inside Field with an error',
    description:
      'Field names the group with its visible label and describes it with the hint and error. The group-level aria-invalid reddens every circle, including the selected one, so the error state does not change as the selection moves.',
    render: FieldErrorDemo,
  },
];
