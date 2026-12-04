import { useId, useState } from 'react';
import type { DemoEntry } from '@/docs/types';
import { Field, Textarea } from '@kynthos/ui';


// 受控的基础用法：换行、字符计数与 placeholder 都在现场，
// 让演示同时检验 onChange 与多行输入。
function BasicDemo() {
  const [value, setValue] = useState('');

  return (
    <div className="k:grid k:max-w-md k:gap-2">
      <Textarea
        aria-label="Project notes"
        rows={4}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Type a paragraph; Enter starts a new line."
      />
      <p className="k:text-xs k:text-ink-3">Characters: {value.length}</p>
    </div>
  );
}

// 尺寸档与 Input 同一套词汇，但 textarea 没有固定高度：
// size 决定内边距、字号与最小高度，rows 与内容把控件继续撑高。
function SizesDemo() {
  return (
    <div className="k:grid k:max-w-md k:gap-2">
      <Textarea
        aria-label="Small textarea"
        size="sm"
        rows={3}
        placeholder="sm: 12px text, 80px minimum height"
      />
      <Textarea
        aria-label="Medium textarea"
        rows={3}
        placeholder="md: 14px text, 96px minimum height, the default"
      />
      <Textarea
        aria-label="Large textarea"
        size="lg"
        rows={3}
        placeholder="lg: 14px text, 112px minimum height, larger radius"
      />
    </div>
  );
}

// Field 组合：label 的 htmlFor、hint/error 的 aria-describedby 与
// aria-invalid / aria-required 都落到真实的 textarea 上，而不是停在包装层。
function FieldErrorDemo() {
  return (
    <div className="k:grid k:max-w-md k:gap-4">
      <Field
        label="Project brief"
        hint="One or two paragraphs is enough; you can edit it later."
      >
        <Textarea rows={4} placeholder="What are you building?" />
      </Field>
      <Field
        label="Project brief"
        hint="One or two paragraphs is enough."
        error="A project brief is required to continue."
        required
      >
        <Textarea rows={4} placeholder="What are you building?" />
      </Field>
    </div>
  );
}

function StatesDemo() {
  // 错误提示的 id 用 useId 生成：gallery 会并排渲染明暗两份演示，
  // 静态 id 会在同一页面上重复。
  const errorId = useId();

  return (
    <div className="k:grid k:max-w-md k:gap-2">
      <Textarea
        aria-label="Disabled textarea"
        disabled
        rows={3}
        defaultValue="Disabled: dimmed, not editable, and out of the Tab order."
      />
      <Textarea
        aria-label="Read-only textarea"
        readOnly
        rows={3}
        defaultValue="Read-only: full opacity, selectable, and still submitted with the form."
      />
      <Textarea
        aria-label="Invalid textarea"
        aria-invalid
        aria-describedby={errorId}
        rows={3}
        defaultValue="dela"
      />
      <span id={errorId} role="alert" className="k:text-xs k:text-danger-ink">
        Enter at least 20 characters.
      </span>
    </div>
  );
}

// 长文本：默认按空白换行；一段很长的 URL 不会自己断开，
// 需要调用方通过 className 加 wrap-anywhere 来避免横向滚动。
function LongTextDemo() {
  return (
    <div className="k:grid k:max-w-md k:gap-2">
      <Textarea
        aria-label="Long text example"
        rows={5}
        className="k:wrap-anywhere"
        defaultValue={[
          'A long unbroken string can appear in the middle of a sentence:',
          'https://example.com/research/operating-systems/scheduling/round-robin-preemptive-cooperative',
          'Ordinary prose wraps at the control edge, and the user can drag the bottom edge to grow the box.',
        ].join('\n')}
      />
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'basic',
    title: 'Controlled multi-line input',
    description:
      'A controlled Textarea with four rows. Enter inserts a line break instead of submitting, and the character count below reads the same value the control renders.',
    render: BasicDemo,
  },
  {
    id: 'sizes',
    title: 'Size steps',
    description:
      'sm, md, and lg share their vocabulary with Input but set padding, type size, and a minimum height rather than a fixed height. rows and typed content grow the control beyond that minimum.',
    render: SizesDemo,
  },
  {
    id: 'field',
    title: 'Inside Field, with an error',
    description:
      'Field supplies the visible label, hint, and error. Its id and aria attributes reach the real textarea: the label clicks into focus, hint and error ids enter aria-describedby, and the error sets aria-invalid and adds the danger border.',
    render: FieldErrorDemo,
  },
  {
    id: 'states',
    title: 'Disabled, read-only, and invalid',
    description:
      'Disabled lowers opacity, blocks editing, and leaves the Tab order; read-only stays crisp with an inset surface; aria-invalid turns the border danger and must be paired with visible error text.',
    render: StatesDemo,
  },
  {
    id: 'long-text',
    title: 'Long text and wrapping',
    description:
      'Long text wraps at whitespace, but a single unbroken token such as a URL needs the wrap-anywhere utility via className. Resizing is vertical by default, so the control cannot be dragged wider than its container.',
    render: LongTextDemo,
  },
];
