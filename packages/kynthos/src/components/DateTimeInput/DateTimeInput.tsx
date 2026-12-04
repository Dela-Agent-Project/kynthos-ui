import { CalendarDays, ChevronDown, Clock, X } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import type * as React from 'react';
import { cn } from '../../lib/cn';
import { Calendar } from '../Calendar/Calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../Popover/Popover';

// 组合型组件（AGENTS.md 第 2 节登记例外）：原生 button 触发器 + Popover +
// Calendar，再加一组内联的时/分（/秒）滚轮列。
//
// 为什么不用 TimePicker：TimePicker 自带触发器与第二层浮层，嵌进日期浮层后
// 会出现「浮层里再开浮层」的焦点与关闭顺序问题；这里把滚轮列直接放进同一个
// 面板，日期与时间并排可见。
//
// 取值约定（与 Kynthos 的 Calendar / DatePicker / TimePicker 一致）：value 是
// 本地时区的 Date，null 表示未选。未选日期时时间列仍有草稿值（默认当前时刻），
// 选定日期时用草稿值合成完整的 Date；只改时间不会凭空产生日期。
//
// v1 未做：12 小时制与 AM/PM、可编辑文本输入、时区选择、秒级以下的毫秒、
// timeIncrement 档位、presets、labelTooltip 与 presentation 切换（原生/底部
// 面板）。min/max 同时约束日历的可选日与最终提交的时刻（越界时钳制）。

type DateTimeInputSize = 'sm' | 'md' | 'lg';
type DateTimeInputStatusType = 'error' | 'warning' | 'success';

export interface DateTimeInputStatus {
  type: DateTimeInputStatusType;
  message?: React.ReactNode;
}

type DateTimeInputProps = {
  /** 标签文字，始终渲染；isLabelHidden 只做视觉隐藏。 */
  label: React.ReactNode;
  /** 受控值：本地时区的 Date；null 表示未选日期。 */
  value: Date | null;
  /** 值变化回调；清除时报告 null。 */
  onValueChange: (value: Date | null) => void;
  description?: React.ReactNode;
  isLabelHidden?: boolean;
  isRequired?: boolean;
  isOptional?: boolean;
  isDisabled?: boolean;
  /** 禁用原因，写入触发器的 title。 */
  disabledMessage?: string;
  /** 未选日期时的占位文字，默认 "Select a date"。 */
  placeholder?: string;
  /** 时间区域的组标签，默认 "Time"。 */
  timeLabel?: string;
  /** 是否包含秒列与秒位显示，默认 false。 */
  hasSeconds?: boolean;
  /** 最早可选时刻：日历按天过滤，提交值越界时钳制到这里。 */
  min?: Date;
  /** 最晚可选时刻：日历按天过滤，提交值越界时钳制到这里。 */
  max?: Date;
  /** 有值时显示清除按钮。 */
  hasClear?: boolean;
  /** 清除按钮的可访问名，默认 "Clear date and time"。 */
  clearLabel?: string;
  status?: DateTimeInputStatus;
  size?: DateTimeInputSize;
  /** 整个字段的宽度：数字按像素，字符串原样使用。 */
  width?: number | string;
  /** 表单提交名；有值时渲染一个隐藏 input，值为本地 ISO（YYYY-MM-DDTHH:MM[:SS]）。 */
  htmlName?: string;
  /** 触发按钮 id；不传时自动生成。 */
  id?: string;
  className?: string;
  style?: React.CSSProperties;
};

const pad = (value: number) => `${value}`.padStart(2, '0');

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

// 选中值居中，上下各 3 格；行数固定，不需要 inline style 计算位置。
const rowOffsets = [-3, -2, -1, 0, 1, 2, 3] as const;

// 一格滚轮（Chromium 约 100px）走一格；触控板的小增量累积够一格再走。
const wheelStep = 100;

const triggerSizeClasses: Record<DateTimeInputSize, string> = {
  sm: 'k:h-control-sm k:px-2.5 k:text-xs',
  md: 'k:h-control-md k:px-3 k:text-sm',
  lg: 'k:h-control-lg k:rounded-card k:px-4 k:text-sm',
};

const statusColorClasses: Record<DateTimeInputStatusType, string> = {
  error: 'k:text-danger-ink',
  warning: 'k:text-warning-ink',
  success: 'k:text-success-ink',
};

/**
 * 把 Date 格式化成本地 ISO 字符串（不转 UTC），便于表单提交与自定义展示。
 * 与 astryx 的 ISODateTimeString 同样形状：YYYY-MM-DDTHH:MM 或带 :SS。
 */
function formatDateTime(value: Date | null, hasSeconds = false): string | null {
  if (value == null) return null;
  const datePart = `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;
  const timePart = `${pad(value.getHours())}:${pad(value.getMinutes())}${
    hasSeconds ? `:${pad(value.getSeconds())}` : ''
  }`;
  return `${datePart}T${timePart}`;
}

function clampToRange(date: Date, min?: Date, max?: Date): Date {
  if (min && date.getTime() < min.getTime()) return new Date(min.getTime());
  if (max && date.getTime() > max.getTime()) return new Date(max.getTime());
  return date;
}

function nowTime(): TimeParts {
  const now = new Date();
  return {
    hours: now.getHours(),
    minutes: now.getMinutes(),
    seconds: now.getSeconds(),
  };
}

interface TimeParts {
  hours: number;
  minutes: number;
  seconds: number;
}

type TimeColumnProps = {
  label: string;
  count: number;
  value: number;
  onPick: (value: number) => void;
};

// 首尾相接的滚轮列：选中值固定在正中，键盘、滚轮和点击都只是改值。
// 实现与 TimePicker 的内部列一致；组件之间不能互相 import，所以复制一份，
// 避免把 TimeColumn 扩成公开 API。
function TimeColumn({ label, count, value, onPick }: TimeColumnProps) {
  const columnRef = useRef<HTMLDivElement>(null);
  // 滚轮余数放在 ref：它不影响渲染，放进 state 还会因批次丢增量。
  const wheelRef = useRef(0);

  const shift = (delta: number) => {
    const next = (((value + delta) % count) + count) % count;
    if (next !== value) onPick(next);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    switch (event.key) {
      case 'ArrowUp':
        event.preventDefault();
        shift(1);
        break;
      case 'ArrowDown':
        event.preventDefault();
        shift(-1);
        break;
      case 'PageUp':
        event.preventDefault();
        shift(5);
        break;
      case 'PageDown':
        event.preventDefault();
        shift(-5);
        break;
      case 'Home':
        event.preventDefault();
        if (value !== 0) onPick(0);
        break;
      case 'End':
        event.preventDefault();
        if (value !== count - 1) onPick(count - 1);
        break;
      default:
        break;
    }
  };

  // 滚轮必须用原生非 passive 监听：React 的 onWheel 在浏览器里是 passive，
  // preventDefault 会被忽略，改时间的同时会把背后的页面一起滚走。监听整个
  // 列（包括行），所有滚轮事件都拦下；不足一格时只累积余数，不滚页面。
  useEffect(() => {
    const column = columnRef.current;
    if (!column) return;
    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();
      const total = wheelRef.current + event.deltaY;
      const steps = Math.trunc(total / wheelStep);
      wheelRef.current = total - steps * wheelStep;
      // 与 spinbutton 的键盘方向一致：滚轮向下减一，向上加一。
      if (steps !== 0) shift(-steps);
    };
    column.addEventListener('wheel', handleWheel, { passive: false });
    return () => column.removeEventListener('wheel', handleWheel);
  }, [count, onPick, value]);

  return (
    <div
      ref={columnRef}
      role="spinbutton"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={count - 1}
      aria-valuenow={value}
      aria-valuetext={pad(value)}
      data-slot="date-time-input-time-column"
      className="k:flex k:flex-col k:gap-0.5 k:rounded-control k:outline-none k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent"
      onKeyDown={handleKeyDown}
    >
      {rowOffsets.map((offset) => {
        const rowValue = (((value + offset) % count) + count) % count;
        return (
          <div
            key={offset}
            aria-hidden="true"
            data-slot="date-time-input-time-row"
            data-selected={offset === 0 || undefined}
            // 行是快捷方式，不是控件：按下时不让焦点离开列，点击后仍可用方向键。
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              columnRef.current?.focus();
              shift(offset);
            }}
            className={cn(
              'k:flex k:h-control-sm k:w-12 k:select-none k:items-center k:justify-center k:rounded-chip k:text-sm k:tabular-nums k:transition-colors k:duration-fast k:ease-out-strong k:motion-reduce:transition-none',
              offset === 0
                ? 'k:bg-ink k:text-surface'
                : 'k:cursor-pointer k:text-ink-3 k:hover:bg-hover k:hover:text-ink',
            )}
          >
            {pad(rowValue)}
          </div>
        );
      })}
    </div>
  );
}

function DateTimeInput({
  label,
  value,
  onValueChange,
  description,
  isLabelHidden = false,
  isRequired = false,
  isOptional = false,
  isDisabled = false,
  disabledMessage,
  placeholder = 'Select a date',
  timeLabel = 'Time',
  hasSeconds = false,
  min,
  max,
  hasClear = false,
  clearLabel = 'Clear date and time',
  status,
  size = 'md',
  width,
  htmlName,
  id,
  className,
  style,
}: DateTimeInputProps) {
  const baseId = useId();
  const triggerId = id ?? `${baseId}-trigger`;
  const labelId = `${baseId}-label`;
  const descriptionId = `${baseId}-description`;
  const dateTextId = `${baseId}-date-text`;
  const timeTextId = `${baseId}-time-text`;
  const requiredId = `${baseId}-required`;
  const messageId = `${baseId}-message`;

  const triggerRef = useRef<HTMLButtonElement>(null);
  // 记录打开面板时应该把焦点交给谁：点日期半边交给日历，点时间半边交给小时列。
  const openFocusRef = useRef<'date' | 'time'>('date');
  const [open, setOpen] = useState(false);
  const [time, setTime] = useState<TimeParts>(() =>
    value == null
      ? nowTime()
      : {
          hours: value.getHours(),
          minutes: value.getMinutes(),
          seconds: value.getSeconds(),
        },
  );
  // 只有外部真的换了值才同步草稿时间；父组件每次渲染新建 Date 不触发。
  const lastValueTimeRef = useRef<number | null>(value?.getTime() ?? null);

  useEffect(() => {
    if (value == null) return;
    const valueTime = value.getTime();
    if (lastValueTimeRef.current === valueTime) return;
    lastValueTimeRef.current = valueTime;
    setTime({
      hours: value.getHours(),
      minutes: value.getMinutes(),
      seconds: value.getSeconds(),
    });
  }, [value]);

  const isError = status?.type === 'error';
  const message = status?.message;
  const dateText = value ? dateFormatter.format(value) : null;
  const timeText = `${pad(time.hours)}:${pad(time.minutes)}${
    hasSeconds ? `:${pad(time.seconds)}` : ''
  }`;
  // 触发按钮是 button，aria-required 不合法（axe aria-allowed-attr）；
  // 必填改由隐藏描述文字传达。日期与时间已经通过 aria-labelledby 进入
  // 可访问名，描述里不再重复一份，避免读屏把同一个值读两遍。
  const describedBy = [
    description ? descriptionId : null,
    message != null && message !== '' ? messageId : null,
    isRequired ? requiredId : null,
  ]
    .filter(Boolean)
    .join(' ');
  // WCAG 2.5.3：可访问名必须包含按钮内的可见日期与时间文字。
  const triggerLabelIds = `${labelId} ${dateTextId} ${timeTextId}`;

  function commit(next: Date) {
    const clamped = clampToRange(next, min, max);
    if (clamped.getTime() !== next.getTime()) {
      setTime({
        hours: clamped.getHours(),
        minutes: clamped.getMinutes(),
        seconds: clamped.getSeconds(),
      });
    }
    lastValueTimeRef.current = clamped.getTime();
    onValueChange(clamped);
  }

  function handleDateSelect(date: Date) {
    // 选日期只改年月日，时分秒沿用草稿值；面板保持打开，便于继续调时间。
    commit(
      new Date(
        date.getFullYear(),
        date.getMonth(),
        date.getDate(),
        time.hours,
        time.minutes,
        time.seconds,
      ),
    );
  }

  function handleTimePick(part: keyof TimeParts, next: number) {
    const nextTime: TimeParts =
      part === 'hours'
        ? { ...time, hours: next }
        : part === 'minutes'
          ? { ...time, minutes: next }
          : { ...time, seconds: next };
    setTime(nextTime);
    // 没有日期时只更新草稿：单独的时间不构成 datetime 值。
    if (value == null) return;
    commit(
      new Date(
        value.getFullYear(),
        value.getMonth(),
        value.getDate(),
        nextTime.hours,
        nextTime.minutes,
        nextTime.seconds,
      ),
    );
  }

  function handleClear() {
    onValueChange(null);
    lastValueTimeRef.current = null;
    setTime(nowTime());
    triggerRef.current?.focus();
  }

  const rootStyle: React.CSSProperties = {
    ...(width != null ? { width: typeof width === 'number' ? `${width}px` : width } : {}),
    ...style,
  };

  return (
    <div
      data-slot="date-time-input"
      data-size={size}
      data-invalid={isError || undefined}
      data-disabled={isDisabled || undefined}
      className={cn('kynthos-date-time-input k:grid k:min-w-0 k:gap-1.5', className)}
      style={rootStyle}
    >
      <div className="k:flex k:flex-wrap k:items-baseline k:gap-1">
        <label
          id={labelId}
          htmlFor={triggerId}
          className={cn(
            'k:text-sm k:font-medium k:text-ink',
            isLabelHidden ? 'k:sr-only' : undefined,
          )}
        >
          {label}
        </label>
        {isRequired ? (
          <span aria-hidden="true" className="k:text-sm k:text-ink-3">
            *
          </span>
        ) : isOptional ? (
          <span className="k:text-xs k:text-ink-3">Optional</span>
        ) : null}
      </div>
      {description ? (
        <span id={descriptionId} className="k:text-xs k:text-ink-3">
          {description}
        </span>
      ) : null}
      <Popover open={open} onOpenChange={setOpen}>
        {/* 清除按钮不能嵌套在 trigger 这个 button 里；外层 relative 只做定位，
            不参与 Radix 的锚点计算（锚点仍是 button 本身）。 */}
        <div className="k:relative k:w-full k:min-w-0">
          <PopoverTrigger asChild>
            <button
              ref={triggerRef}
              type="button"
              id={triggerId}
              disabled={isDisabled}
              title={isDisabled ? disabledMessage : undefined}
              data-slot="date-time-input-trigger"
              data-empty={value ? undefined : true}
              aria-labelledby={triggerLabelIds}
              aria-describedby={describedBy}
              aria-invalid={isError || undefined}
              className={cn(
                'kynthos-date-time-input-trigger k:flex k:w-full k:min-w-0 k:items-center k:gap-2 k:rounded-control k:border k:border-line-control k:bg-field k:text-left k:text-ink k:tabular-nums k:transition k:duration-base k:ease-out-strong k:outline-none k:hover:border-ink-3 k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:disabled:cursor-not-allowed k:disabled:bg-inset k:disabled:border-line k:aria-invalid:border-danger-ink k:aria-invalid:hover:border-danger-ink k:aria-invalid:shadow-invalid k:motion-reduce:transition-none',
                triggerSizeClasses[size],
                hasClear && value != null && !isDisabled ? 'k:pe-16' : undefined,
              )}
              onPointerDown={(event) => {
                // 点时间半边时把打开焦点指向时间列；点其余位置落到日历。
                const target = event.target;
                if (target instanceof Element && target.closest('[data-part="time"]')) {
                  openFocusRef.current = 'time';
                } else {
                  openFocusRef.current = 'date';
                }
              }}
            >
              <CalendarDays className="k:size-4 k:shrink-0 k:text-ink-3" aria-hidden="true" />
              <span
                data-part="date"
                id={dateTextId}
                className={cn(
                  'k:min-w-0 k:flex-1 k:truncate',
                  dateText == null && 'k:text-ink-3',
                )}
              >
                {dateText ?? placeholder}
              </span>{' '}
              {value ? (
                <span aria-hidden="true" className="k:h-4 k:w-px k:shrink-0 k:bg-line" />
              ) : null}
              <Clock
                data-part="time"
                className="k:size-4 k:shrink-0 k:text-ink-3"
                aria-hidden="true"
              />
              <span data-part="time" id={timeTextId} className="k:shrink-0">
                {timeText}
              </span>
              <ChevronDown
                className={cn(
                  'k:size-3.5 k:shrink-0 k:text-ink-3 k:transition-transform k:duration-fast k:motion-reduce:transition-none',
                  open && 'k:rotate-180',
                )}
                aria-hidden="true"
              />
            </button>
          </PopoverTrigger>
          {hasClear && value != null && !isDisabled ? (
            <button
              type="button"
              aria-label={clearLabel}
              onClick={handleClear}
              className="k:absolute k:end-8 k:top-1/2 k:flex k:size-6 k:-translate-y-1/2 k:items-center k:justify-center k:rounded-full k:text-ink-3 k:transition-colors k:duration-fast k:hover:bg-hover k:hover:text-ink k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:motion-reduce:transition-none"
            >
              <X aria-hidden="true" className="k:size-3.5" />
            </button>
          ) : null}
        </div>
        <PopoverContent
          aria-label="Choose date and time"
          align="start"
          className="k:w-auto k:p-2"
          onOpenAutoFocus={(event) => {
            const content = event.currentTarget;
            if (!(content instanceof HTMLElement)) return;
            const selector =
              openFocusRef.current === 'time'
                ? '[data-slot="date-time-input-time-column"]'
                : '[data-slot="calendar-day"][tabindex="0"]';
            const target = content.querySelector<HTMLElement>(selector);
            if (target) {
              event.preventDefault();
              target.focus();
            }
          }}
        >
          <div className="k:flex k:flex-col k:gap-2 k:sm:flex-row k:sm:items-start">
            <Calendar value={value} onValueChange={handleDateSelect} min={min} max={max} />
            <div
              role="group"
              aria-label={timeLabel}
              data-slot="date-time-input-time"
              className="k:flex k:flex-col k:gap-1 k:px-0.5"
            >
              <div aria-hidden="true" className="k:flex k:gap-1">
                <span className="k:w-12 k:text-center k:text-xs k:text-ink-3">Hours</span>
                <span className="k:w-12 k:text-center k:text-xs k:text-ink-3">Minutes</span>
                {hasSeconds ? (
                  <span className="k:w-12 k:text-center k:text-xs k:text-ink-3">Seconds</span>
                ) : null}
              </div>
              <div className="k:flex k:gap-1">
                <TimeColumn
                  label="Hours"
                  count={24}
                  value={time.hours}
                  onPick={(next) => handleTimePick('hours', next)}
                />
                <TimeColumn
                  label="Minutes"
                  count={60}
                  value={time.minutes}
                  onPick={(next) => handleTimePick('minutes', next)}
                />
                {hasSeconds ? (
                  <TimeColumn
                    label="Seconds"
                    count={60}
                    value={time.seconds}
                    onPick={(next) => handleTimePick('seconds', next)}
                  />
                ) : null}
              </div>
            </div>
          </div>
          <p className="k:px-1 k:pt-2 k:text-xs k:text-ink-3">
            Pick a date, then adjust the time.
          </p>
        </PopoverContent>
      </Popover>
      {isRequired ? (
        <span id={requiredId} className="k:sr-only">
          Required
        </span>
      ) : null}
      {message != null && message !== '' && status != null ? (
        <span
          id={messageId}
          role={isError ? 'alert' : 'status'}
          className={cn('k:wrap-anywhere k:text-xs', statusColorClasses[status.type])}
        >
          {message}
        </span>
      ) : null}
      {htmlName != null && value != null ? (
        <input
          type="hidden"
          name={htmlName}
          value={formatDateTime(value, hasSeconds) ?? ''}
        />
      ) : null}
    </div>
  );
}

DateTimeInput.displayName = 'DateTimeInput';

export { DateTimeInput, formatDateTime };
export type { DateTimeInputProps, DateTimeInputSize, DateTimeInputStatusType };
