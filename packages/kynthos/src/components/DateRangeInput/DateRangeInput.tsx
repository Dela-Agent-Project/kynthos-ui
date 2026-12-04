import { CalendarDays, ChevronDown, X } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import type * as React from 'react';
import { cn } from '../../lib/cn';
import { Calendar } from '../Calendar/Calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../Popover/Popover';

// 组合型组件（AGENTS.md 第 2 节登记例外）：原生 button 触发器 + Popover +
// Calendar 的 range 模式。触发器的视觉沿用 Input/DatePicker 的 outline/md。
//
// 取舍（v1）：不做 astryx 的可编辑文本输入、多日历并排、预设区间（Today /
// Last 7 days）与 keyboard popup 之外的分段编辑；区间只通过日历选择。

export interface DateRange {
  start: Date | null;
  end: Date | null;
}

const sameYearFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
});
const fullDateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

function formatRange(value: DateRange): string | null {
  const { start, end } = value;
  if (start == null && end == null) return null;
  if (start != null && end == null) return `${fullDateFormatter.format(start)} – …`;
  if (start == null && end != null) return `… – ${fullDateFormatter.format(end)}`;
  if (start == null || end == null) return null;
  const isSameYear = start.getFullYear() === end.getFullYear();
  const startText = isSameYear
    ? sameYearFormatter.format(start)
    : fullDateFormatter.format(start);
  return `${startText} – ${fullDateFormatter.format(end)}`;
}

const triggerClass =
  'kynthos-date-range-input k:inline-flex k:w-full k:min-w-0 k:items-center k:gap-2 k:rounded-control k:border k:border-line-control k:bg-field k:text-start k:text-ink k:transition k:duration-base k:ease-out-strong k:outline-none k:hover:border-ink-3 k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:disabled:cursor-not-allowed k:disabled:bg-inset k:disabled:border-line k:disabled:hover:border-line-control k:aria-invalid:border-danger-ink k:aria-invalid:hover:border-danger-ink k:aria-invalid:shadow-invalid k:motion-reduce:transition-none';

// 尺寸档与 Input / Button / Select / DatePicker 一致，默认 md。
const sizeClasses: Record<DateRangeInputSize, string> = {
  sm: 'k:h-control-sm k:px-2.5 k:text-xs',
  md: 'k:h-control-md k:px-3 k:text-sm',
  lg: 'k:h-control-lg k:px-3.5 k:text-sm',
};

type DateRangeInputSize = 'sm' | 'md' | 'lg';

type DateRangeInputProps = {
  /** 受控区间；两端都为 null 表示未选。 */
  value: DateRange;
  /** 区间变化回调（选起点、选终点、交换两端或清除）。 */
  onValueChange: (value: DateRange) => void;
  /** 未选时的占位文字。 */
  placeholder?: string;
  /** 禁用触发器；禁用时不打开浮层。 */
  disabled?: boolean;
  /** 最早可选日期，传给 Calendar。 */
  min?: Date;
  /** 最晚可选日期，传给 Calendar。 */
  max?: Date;
  /** 触发器尺寸档，默认 md。 */
  size?: DateRangeInputSize;
  /** 清除按钮的可访问名，默认 "Clear date range"。 */
  clearLabel?: string;
  className?: string;
  /** 转发到触发按钮，便于 Field 的 label htmlFor 使用。 */
  id?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: React.AriaAttributes['aria-invalid'];
};

function DateRangeInput({
  value,
  onValueChange,
  placeholder = 'Select a date range',
  disabled = false,
  min,
  max,
  size = 'md',
  clearLabel = 'Clear date range',
  className,
  id,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
}: DateRangeInputProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const valueId = useId();
  const display = formatRange(value);
  const visibleText = display ?? placeholder;
  const hasValue = value.start != null || value.end != null;
  // WCAG 2.5.3：可访问名必须包含按钮里的可见区间/占位文字。

  function handleRangeChange(start: Date | null, end: Date | null) {
    onValueChange({ start, end });
    // 两端齐备时收起浮层；只选了起点则留在日历里继续选终点。
    if (start != null && end != null) setOpen(false);
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      {/* 清除按钮不能嵌套在 trigger 这个 button 里；外层 relative 只做定位，
          不参与 Radix 的锚点计算（锚点仍是 button 本身）。 */}
      <div className="k:relative k:w-full k:min-w-0">
        <PopoverTrigger asChild>
          <button
            type="button"
            ref={triggerRef}
            id={id}
            disabled={disabled}
            data-slot="date-range-input"
            data-size={size}
            data-empty={hasValue ? undefined : true}
            aria-label={ariaLabelledBy == null && ariaLabel != null ? `${ariaLabel}, ${visibleText}` : ariaLabel}
            aria-labelledby={ariaLabelledBy != null ? `${ariaLabelledBy} ${valueId}` : undefined}
            aria-describedby={ariaDescribedBy}
            aria-invalid={ariaInvalid}
            className={cn(triggerClass, sizeClasses[size], hasValue && 'k:pe-16', className)}
          >
            <CalendarDays className="k:size-4 k:shrink-0 k:text-ink-3" aria-hidden="true" />
            <span
              id={valueId}
              className={cn(
                'k:min-w-0 k:flex-1 k:truncate',
                display == null && 'k:text-ink-3',
              )}
            >
              {visibleText}
            </span>
            <ChevronDown className="k:size-3.5 k:shrink-0 k:text-ink-3" aria-hidden="true" />
          </button>
        </PopoverTrigger>
        {hasValue && !disabled ? (
          <button
            type="button"
            aria-label={clearLabel}
            onClick={() => {
              onValueChange({ start: null, end: null });
              // 有值时清除按钮才渲染；清空后它卸载，焦点必须回到触发器。
              triggerRef.current?.focus();
            }}
            // 命中区 32×32（原 20×20）；触发器在有值时已留 pe-16（64px），
            // 按钮从右侧 32px 起占 32px，正好落在留白里，不压住区间文字。
            className="k:absolute k:end-8 k:top-1/2 k:flex k:size-control-md k:-translate-y-1/2 k:items-center k:justify-center k:rounded-full k:text-ink-3 k:transition-colors k:duration-fast k:hover:bg-hover k:hover:text-ink k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:motion-reduce:transition-none"
          >
            <X aria-hidden="true" className="k:size-3.5" />
          </button>
        ) : null}
      </div>
      <PopoverContent
        aria-label="Choose a date range"
        align="start"
        className="k:w-auto k:p-2"
        onOpenAutoFocus={(event) => {
          // 打开后把焦点交给日历的 Tab 停靠点，而不是浮层里第一个「上个月」按钮。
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
          mode="range"
          value={value.start}
          rangeEnd={value.end}
          onRangeChange={handleRangeChange}
          min={min}
          max={max}
        />
        <p className="k:px-1 k:pt-2 k:text-xs k:text-ink-3">
          Pick a start date, then an end date.
        </p>
      </PopoverContent>
    </Popover>
  );
}

export { DateRangeInput, formatRange };
export type { DateRangeInputProps, DateRangeInputSize };
