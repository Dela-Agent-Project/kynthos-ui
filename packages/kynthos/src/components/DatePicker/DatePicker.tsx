import { CalendarDays, ChevronDown } from 'lucide-react';
import { useId, useState } from 'react';
import type * as React from 'react';
import { cn } from '../../lib/cn';
import { Calendar } from '../Calendar/Calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../Popover/Popover';

// 组合型组件（AGENTS.md 第 2 节唯一例外）：由原生 button 触发器、
// Popover 浮层与 Calendar 组成，不引入其他组件。
// 触发器的视觉沿用 Input 的 outline/md：同样的高度、边框、底色与焦点环，
// 这样在表单里与 Input 并排时边界对齐。

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

const triggerClass =
  'kynthos-date-picker k:inline-flex k:w-full k:min-w-0 k:items-center k:gap-2 k:rounded-control k:border k:border-line-control k:bg-field k:text-start k:text-ink k:transition k:duration-base k:ease-out-strong k:outline-none k:hover:border-ink-3 k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:disabled:cursor-not-allowed k:disabled:bg-inset k:disabled:border-line k:disabled:hover:border-line-control k:aria-invalid:border-danger-ink k:aria-invalid:hover:border-danger-ink k:aria-invalid:shadow-invalid k:motion-reduce:transition-none';

// 尺寸档与 Input / Button / Select / DateTimeInput 一致，默认 md。
const sizeClasses: Record<DatePickerSize, string> = {
  sm: 'k:h-control-sm k:px-2.5 k:text-xs',
  md: 'k:h-control-md k:px-3 k:text-sm',
  lg: 'k:h-control-lg k:px-3.5 k:text-sm',
};

type DatePickerSize = 'sm' | 'md' | 'lg';

type DatePickerProps = {
  /** 已选日期；null 表示未选。日期展示只取年月日，时分在选日期时保留。 */
  value: Date | null;
  /** 选中日期后触发；保留原 value 的时分，原值为 null 时用 0:00。 */
  onValueChange: (date: Date) => void;
  /** 未选时的占位文字。 */
  placeholder?: string;
  /** 禁用触发器；禁用时不打开浮层。 */
  disabled?: boolean;
  /** 最早可选日期，传给 Calendar。 */
  min?: Date;
  /** 最晚可选日期，传给 Calendar。 */
  max?: Date;
  /** 触发器尺寸档，默认 md。 */
  size?: DatePickerSize;
  className?: string;
  /** 转发到触发按钮，便于 Field 的 label htmlFor 使用。 */
  id?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: React.AriaAttributes['aria-invalid'];
};

function DatePicker({
  value,
  onValueChange,
  placeholder = 'Select a date',
  disabled = false,
  min,
  max,
  size = 'md',
  className,
  id,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
}: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const valueId = useId();
  const valueText = value ? dateFormatter.format(value) : placeholder;
  // WCAG 2.5.3：按钮的可见文字是日期/占位文案，可访问名必须包含它。
  // aria-labelledby 由 Field 注入时追加值节点；只有 aria-label 时拼接值。

  function handleSelect(date: Date) {
    // 选日期只改年月日：原值带时分时原样保留，否则从 0:00 开始。
    const next = value
      ? new Date(
          date.getFullYear(),
          date.getMonth(),
          date.getDate(),
          value.getHours(),
          value.getMinutes(),
          value.getSeconds(),
          value.getMilliseconds(),
        )
      : new Date(date.getFullYear(), date.getMonth(), date.getDate());
    onValueChange(next);
    setOpen(false);
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          id={id}
          disabled={disabled}
          data-slot="date-picker"
          data-size={size}
          data-empty={value ? undefined : true}
          aria-label={ariaLabelledBy == null && ariaLabel != null ? `${ariaLabel}, ${valueText}` : ariaLabel}
          aria-labelledby={ariaLabelledBy != null ? `${ariaLabelledBy} ${valueId}` : undefined}
          aria-describedby={ariaDescribedBy}
          aria-invalid={ariaInvalid}
          className={cn(triggerClass, sizeClasses[size], className)}
        >
          <CalendarDays className="k:size-4 k:shrink-0 k:text-ink-3" aria-hidden="true" />
          <span
            id={valueId}
            className={cn('k:min-w-0 k:flex-1 k:truncate', value == null && 'k:text-ink-3')}
          >
            {valueText}
          </span>
          <ChevronDown className="k:size-3.5 k:shrink-0 k:text-ink-3" aria-hidden="true" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        aria-label="Choose a date"
        align="start"
        className="k:w-auto k:p-2"
        onOpenAutoFocus={(event) => {
          // 打开后直接把焦点交给日历里的 Tab 停靠点（选中日或今天），
          // 而不是浮层里 DOM 顺序第一个的「上个月」按钮。
          const content = event.currentTarget;
          if (!(content instanceof HTMLElement)) return;
          const day = content.querySelector<HTMLElement>(
            '[data-slot="calendar-day"][tabindex="0"]',
          );
          if (day) {
            event.preventDefault();
            day.focus();
          }
        }}
      >
        <Calendar
          value={value}
          onValueChange={handleSelect}
          min={min}
          max={max}
        />
      </PopoverContent>
    </Popover>
  );
}

export { DatePicker };
export type { DatePickerProps, DatePickerSize };
