import { useId } from 'react';
import type { DemoEntry } from '@/docs/types';
import { Input, ErrorText } from '@kynthos/ui';


// 演示只做组合：ErrorText 不碰任何控件，aria-invalid 与 aria-describedby 都由调用方写。
// 所有字段 id 用 useId 生成，避免明暗两个演示帧出现重复 id。
function BelowFieldDemo() {
  const inputId = useId();
  const errorId = useId();

  return (
    <div className="k:grid k:max-w-sm k:gap-1.5">
      <label htmlFor={inputId} className="k:text-sm k:font-medium k:text-ink">
        Student ID
      </label>
      <Input
        id={inputId}
        aria-invalid
        aria-describedby={errorId}
        defaultValue="52303091"
      />
      <ErrorText id={errorId}>Student ID must be 12 digits.</ErrorText>
    </div>
  );
}

function DescribedByDemo() {
  const fieldId = useId();
  const hintId = useId();
  const errorId = useId();

  return (
    <div className="k:grid k:max-w-sm k:gap-1.5">
      <label htmlFor={fieldId} className="k:text-sm k:font-medium k:text-ink">
        Abstract
      </label>
      <textarea
        id={fieldId}
        aria-invalid
        aria-describedby={`${hintId} ${errorId}`}
        defaultValue="This project studies how first-year students adopt a desktop study agent during exam weeks, with a focus on trust and interruption."
        className="k:min-h-24 k:w-full k:min-w-0 k:resize-y k:rounded-control k:border k:border-line-control k:bg-field k:px-3 k:py-2 k:text-sm k:text-ink k:transition k:duration-base k:ease-out-strong k:motion-reduce:transition-none k:outline-none k:placeholder:text-ink-3 k:hover:border-ink-3 k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:aria-invalid:border-danger-ink k:aria-invalid:hover:border-danger-ink k:aria-invalid:shadow-invalid k:pointer-coarse:text-base"
      />
      <span id={hintId} className="k:wrap-anywhere k:text-xs k:text-ink-3">
        Up to 300 characters; shown on the course page.
      </span>
      <ErrorText id={errorId}>
        The abstract is too long; trim it to 300 characters before saving.
      </ErrorText>
    </div>
  );
}

function LongMessageDemo() {
  return (
    <div className="k:grid k:max-w-xs k:gap-4">
      <div className="k:grid k:gap-1.5">
        <p className="k:text-sm k:font-medium k:text-ink">xs (default)</p>
        <ErrorText>
          Upload failed: report-final-v2-compressed-without-extension-still-too-large-for-the-20-MB-limit.zip could not be attached.
        </ErrorText>
      </div>
      <div className="k:grid k:gap-1.5">
        <p className="k:text-sm k:font-medium k:text-ink">sm</p>
        <ErrorText size="sm">
          Upload failed: report-final-v2-compressed-without-extension-still-too-large-for-the-20-MB-limit.zip could not be attached. Remove this file or split it into smaller parts.
        </ErrorText>
      </div>
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'below-field',
    title: 'Below a field',
    description:
      'ErrorText only draws the message. The input must also get aria-invalid and an aria-describedby pointing at the ErrorText id; this demo wires both by hand.',
    render: BelowFieldDemo,
  },
  {
    id: 'described-by',
    title: 'Id and aria-describedby',
    description:
      'Give ErrorText an id, then list that id in the control’s aria-describedby. Order matters: hint first, error last, so the problem is the last thing read. Field does this wiring for a single control; manual layouts do it themselves.',
    render: DescribedByDemo,
  },
  {
    id: 'long-message',
    title: 'Long message at sm',
    description:
      'size="sm" raises the message to 14px for standalone or longer copy. wrap-anywhere breaks long unbroken strings such as file names instead of widening the layout.',
    render: LongMessageDemo,
  },
];
