import { Clock } from 'lucide-react';
import { useEffect, useId, useRef } from 'react';
import type * as React from 'react';
import { cn } from '../../lib/cn';
import { Popover, PopoverContent, PopoverTrigger } from '../Popover/Popover';

// 组合型组件（AGENTS.md 第 2 节唯一例外）：原生 button 触发器 + Popover。
// 触发器视觉沿用 DatePicker/Input 的 outline/md，与表单控件并排时边界对齐。
//
// v1 只做 24 小时制 HH:MM：只改时与分，日期、秒、毫秒原样保留。
// 不做 12 小时制/AM-PM、时区、min/max、秒选择。
//
// 两列各自是一个 role=spinbutton：列本身接收焦点与键盘，行只是指针快捷方式。
// 行不放进可聚焦控件，避免在 spinbutton 里嵌套交互元素（读屏会把整列读成一团）。

const pad = (value: number) => `${value}`.padStart(2, '0');

// 选中值居中，上下各 3 格；行数固定，不需要 inline style 计算位置。
const rowOffsets = [-3, -2, -1, 0, 1, 2, 3] as const;

// 一格滚轮（Chromium 约 100px）走一格；触控板的小增量累积够一格再走。
const wheelStep = 100;

const triggerClass =
  'kynthos-time-picker k:inline-flex k:w-full k:min-w-0 k:items-center k:gap-2 k:rounded-control k:border k:border-line-control k:bg-field k:text-start k:text-ink k:tabular-nums k:transition k:duration-base k:ease-out-strong k:outline-none k:hover:border-ink-3 k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:disabled:cursor-not-allowed k:disabled:bg-inset k:disabled:border-line k:disabled:hover:border-line-control k:aria-invalid:border-danger-ink k:aria-invalid:hover:border-danger-ink k:aria-invalid:shadow-invalid k:motion-reduce:transition-none';

// 尺寸档与 Input / Button / Select / DatePicker 一致，默认 md。
const sizeClasses: Record<TimePickerSize, string> = {
  sm: 'k:h-control-sm k:px-2.5 k:text-xs',
  md: 'k:h-control-md k:px-3 k:text-sm',
  lg: 'k:h-control-lg k:px-3.5 k:text-sm',
};

type TimePickerSize = 'sm' | 'md' | 'lg';

type TimeColumnProps = {
  label: string;
  count: number;
  value: number;
  onPick: (value: number) => void;
};

/** 首尾相接的滚轮列：选中值固定在正中，键盘、滚轮和点击都只是改值。 */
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
      data-slot="time-column"
      className="k:flex k:flex-col k:gap-0.5 k:rounded-control k:outline-none k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent"
      onKeyDown={handleKeyDown}
    >
      {rowOffsets.map((offset) => {
        const rowValue = (((value + offset) % count) + count) % count;
        return (
          <div
            key={offset}
            aria-hidden="true"
            data-slot="time-row"
            data-selected={offset === 0 || undefined}
            // 行是快捷方式，不是控件：按下时不让焦点离开列，点击后仍可用方向键。
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              columnRef.current?.focus();
              shift(offset);
            }}
            className={cn(
              // 触屏下每行加高到 36px（min-height 压过 h-control-sm 的 28px），
              // 行是点按快捷方式，更大的行更好按；桌面端维持 28px。
              'k:flex k:h-control-sm k:w-12 k:select-none k:items-center k:justify-center k:rounded-chip k:text-sm k:tabular-nums k:pointer-coarse:min-h-9 k:transition-colors k:duration-fast k:ease-out-strong k:motion-reduce:transition-none',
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

type TimePickerProps = Omit<
  React.ComponentProps<'button'>,
  'value' | 'defaultValue' | 'onChange'
> & {
  /** 受控时间值。只读取与修改时、分，日期、秒、毫秒在输出时保留。 */
  value: Date;
  /** 时或分变化后调用；不会关闭浮层。 */
  onValueChange: (date: Date) => void;
  /** 触发器尺寸档，默认 md。 */
  size?: TimePickerSize;
  className?: string;
};

function TimePicker({ value, onValueChange, size = 'md', className, ...props }: TimePickerProps) {
  const valueId = useId();
  const timeText = `${pad(value.getHours())}:${pad(value.getMinutes())}`;
  // WCAG 2.5.3：可见时间是 HH:MM，可访问名必须包含它。
  const {
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    ...buttonProps
  } = props;
  const setTime = (hours: number, minutes: number) => {
    // 复制原值再改时分：日期、秒、毫秒（以及时区信息）都保留。
    const next = new Date(value);
    next.setHours(hours, minutes);
    onValueChange(next);
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          {...buttonProps}
          type="button"
          data-slot="time-picker"
          data-size={size}
          aria-label={ariaLabelledBy == null && ariaLabel != null ? `${ariaLabel} ${timeText}` : undefined}
          aria-labelledby={ariaLabelledBy != null ? `${ariaLabelledBy} ${valueId}` : undefined}
          className={cn(triggerClass, sizeClasses[size], className)}
        >
          <span id={valueId} className="k:min-w-0 k:flex-1 k:truncate">
            {timeText}
          </span>
          <Clock className="k:size-4 k:shrink-0 k:text-ink-3" aria-hidden="true" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        aria-label="Choose a time"
        align="start"
        className="k:w-auto k:p-1"
        onOpenAutoFocus={(event) => {
          // 打开后把焦点交给 Hours 列，而不是浮层里 DOM 顺序第一个可聚焦元素。
          const content = event.currentTarget;
          if (!(content instanceof HTMLElement)) return;
          const column = content.querySelector<HTMLElement>('[role="spinbutton"]');
          if (column) {
            event.preventDefault();
            column.focus();
          }
        }}
      >
        <div data-slot="time-column-labels" className="k:flex k:gap-1 k:pb-1">
          <span className="k:w-12 k:text-center k:text-xs k:text-ink-3">Hours</span>
          <span className="k:w-12 k:text-center k:text-xs k:text-ink-3">Minutes</span>
        </div>
        <div className="k:flex k:gap-1">
          <TimeColumn
            label="Hours"
            count={24}
            value={value.getHours()}
            onPick={(hours) => setTime(hours, value.getMinutes())}
          />
          <TimeColumn
            label="Minutes"
            count={60}
            value={value.getMinutes()}
            onPick={(minutes) => setTime(value.getHours(), minutes)}
          />
        </div>
      </PopoverContent>
    </Popover>
  );
}

export { TimePicker };
export type { TimePickerProps, TimePickerSize };
