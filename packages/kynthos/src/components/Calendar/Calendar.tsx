import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import type * as React from 'react';
import { cn } from '../../lib/cn';

// 单月日历：周一开头、固定 6 行（42 格），翻月时高度不跳。
// 日期一律用本地时区构造（new Date(y, m, d)），不用 new Date('YYYY-MM-DD')
// 解析——后者按 UTC 解析，会在负时区把日期挪到前一天。
// 键盘模型对齐 APG Date Picker Dialog：grid + roving tabindex，
// 方向键按天/周移动，Home/End 到本周首尾，PageUp/PageDown 翻月。

const monthLabelFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  year: 'numeric',
});

const dayLabelFormatter = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  year: 'numeric',
});

const weekdayFormatter = new Intl.DateTimeFormat('en-US', { weekday: 'short' });

// 2024-01-01 是周一，用它生成 Monday–Sunday 的表头，不依赖运行时的当前日期。
const weekdayLabels = Array.from({ length: 7 }, (_, index) =>
  weekdayFormatter.format(new Date(2024, 0, 1 + index)),
);

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

function addMonths(date: Date, months: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + months, 1);
}

function addMonthsKeepingDay(date: Date, months: number): Date {
  const year = date.getFullYear();
  const month = date.getMonth() + months;
  const targetMonth = new Date(year, month, 1);
  const day = Math.min(date.getDate(), daysInMonth(targetMonth));
  return new Date(year, month, day);
}

function daysInMonth(month: Date): number {
  return new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function isSameMonth(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

// min/max 按「天」比较：调用方传入带时间的 Date 也不影响边界。
function isOutOfRange(date: Date, min?: Date, max?: Date): boolean {
  const time = startOfDay(date).getTime();
  if (min && time < startOfDay(min).getTime()) return true;
  if (max && time > startOfDay(max).getTime()) return true;
  return false;
}

// 该月第一个可选日；整月都在 min/max 之外时返回 null（此时网格没有 Tab 停靠点）。
function firstEnabledInMonth(month: Date, min?: Date, max?: Date): Date | null {
  let candidate = startOfMonth(month);
  if (min) {
    const minDay = startOfDay(min);
    if (minDay.getTime() > candidate.getTime()) candidate = minDay;
  }
  if (!isSameMonth(candidate, month)) return null;
  if (max && candidate.getTime() > startOfDay(max).getTime()) return null;
  return candidate;
}

// 翻月后优先保持「日」不变，目标日被禁用则退回该月第一个可选日。
function focusDateInMonth(
  month: Date,
  preferredDay: number,
  min?: Date,
  max?: Date,
): Date | null {
  const candidate = new Date(
    month.getFullYear(),
    month.getMonth(),
    Math.min(Math.max(preferredDay, 1), daysInMonth(month)),
  );
  if (!isOutOfRange(candidate, min, max)) return candidate;
  return firstEnabledInMonth(month, min, max);
}

// 初始焦点优先级：可见月份内的选中日 > 今天 > 该月第一个可选日。
function initialFocusDate(
  month: Date,
  value: Date | null | undefined,
  min: Date | undefined,
  max: Date | undefined,
  today: Date,
): Date | null {
  if (value && isSameMonth(value, month) && !isOutOfRange(value, min, max)) {
    return startOfDay(value);
  }
  if (isSameMonth(today, month) && !isOutOfRange(today, min, max)) {
    return today;
  }
  return firstEnabledInMonth(month, min, max);
}

// 固定 6 行 × 7 列。首行从「包含 1 号的那一周的周一」开始，前后溢出日也生成，
// 它们只作视觉填充（aria-disabled，不可选）。
function buildMonthGrid(month: Date): Date[][] {
  const first = startOfMonth(month);
  const mondayOffset = (first.getDay() + 6) % 7;
  const gridStart = addDays(first, -mondayOffset);
  return Array.from({ length: 6 }, (_, week) =>
    Array.from({ length: 7 }, (_, day) => addDays(gridStart, week * 7 + day)),
  );
}

function dateKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

type CalendarMode = 'single' | 'range';

type CalendarProps = {
  /** 选中日期（受控）。single 模式是唯一选中日；range 模式是区间起点。 */
  value?: Date | null;
  /** single 模式下选择某天时触发；键盘 Enter/Space 与指针点击都会走到这里。 */
  onValueChange?: (date: Date) => void;
  /** range 模式下的区间终点；与 value 都有值时区间完成，下一次点击开启新区间。 */
  rangeEnd?: Date | null;
  /** range 模式下一次点击后报告新的起点与终点（第二次点击前终点为 null）。 */
  onRangeChange?: (start: Date | null, end: Date | null) => void;
  /** 选择模式：单日或起止区间，默认 single。 */
  mode?: CalendarMode;
  /** 初始显示月份；之后翻月由组件内部维护。默认取 value，其次今天。 */
  defaultMonth?: Date;
  /** 最早可选日期（按天比较）。 */
  min?: Date;
  /** 最晚可选日期（按天比较）。 */
  max?: Date;
  className?: string;
};

// 触屏下翻月按钮从 24px 提到 32px：日历是 w-64（256px），头部只有两个按钮
// 加月份文字，32px 不会把宽度撑破；桌面端保持 24px。
const navButtonClass =
  'k:grid k:size-control-xs k:place-items-center k:rounded-chip k:text-ink-2 k:pointer-coarse:size-8 k:outline-none k:transition-colors k:duration-fast k:ease-out-strong k:hover:bg-hover k:hover:text-ink k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:disabled:cursor-not-allowed k:disabled:opacity-50 k:disabled:hover:bg-transparent k:disabled:hover:text-ink-2 k:motion-reduce:transition-none';

const dayBaseClass =
  'k:grid k:size-8 k:place-items-center k:rounded-chip k:text-sm k:tabular-nums k:outline-none k:transition-colors k:duration-fast k:ease-out-strong k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:motion-reduce:transition-none';

function Calendar({
  value,
  onValueChange,
  rangeEnd = null,
  onRangeChange,
  mode = 'single',
  defaultMonth,
  min,
  max,
  className,
}: CalendarProps) {
  const monthLabelId = useId();
  const today = startOfDay(new Date());
  const isRange = mode === 'range';
  const [hoverDate, setHoverDate] = useState<Date | null>(null);
  const [viewMonth, setViewMonth] = useState<Date>(() =>
    startOfMonth(defaultMonth ?? value ?? new Date()),
  );
  const [focusDate, setFocusDate] = useState<Date | null>(() =>
    initialFocusDate(
      startOfMonth(defaultMonth ?? value ?? new Date()),
      value,
      min,
      max,
      startOfDay(new Date()),
    ),
  );
  const gridRef = useRef<HTMLDivElement>(null);
  // 键盘翻月/跨周后，等新月份渲染完再把焦点交给目标日。
  const focusRequestRef = useRef(false);

  const valueTime = value ? startOfDay(value).getTime() : null;
  const minTime = min ? startOfDay(min).getTime() : null;
  const maxTime = max ? startOfDay(max).getTime() : null;
  // 首次挂载尊重 defaultMonth；只有挂载后 value 真的变化才同步月份。
  const lastValueTimeRef = useRef<number | null | undefined>(undefined);

  // value 变化时把显示月份同步到 value 所在月；焦点落在 value 本身，
  // 若 value 被 min/max 排除则退回该月第一个可选日。
  // 依赖用时间戳而不是 Date 对象，父组件每次渲染新建 Date 也不会重复触发。
  useEffect(() => {
    if (lastValueTimeRef.current === valueTime) return;
    const previous = lastValueTimeRef.current;
    lastValueTimeRef.current = valueTime;
    if (previous === undefined || valueTime == null) return;
    const selected = new Date(valueTime);
    const nextMonth = startOfMonth(selected);
    const minDay = minTime == null ? undefined : new Date(minTime);
    const maxDay = maxTime == null ? undefined : new Date(maxTime);
    setViewMonth(nextMonth);
    setFocusDate(
      isOutOfRange(selected, minDay, maxDay)
        ? firstEnabledInMonth(nextMonth, minDay, maxDay)
        : selected,
    );
  }, [valueTime, minTime, maxTime]);

  useEffect(() => {
    if (!focusRequestRef.current) return;
    focusRequestRef.current = false;
    if (!focusDate) return;
    gridRef.current
      ?.querySelector<HTMLElement>(`[data-date="${dateKey(focusDate)}"]`)
      ?.focus();
  }, [viewMonth, focusDate]);

  function moveFocusTo(target: Date) {
    const targetMonth = startOfMonth(target);
    if (targetMonth.getTime() !== viewMonth.getTime()) {
      setViewMonth(targetMonth);
    }
    if (
      focusDate?.getTime() === target.getTime() &&
      targetMonth.getTime() === viewMonth.getTime()
    ) {
      return;
    }
    focusRequestRef.current = true;
    setFocusDate(target);
  }

  function handleGridKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (!focusDate) return;
    let target: Date | null = null;

    switch (event.key) {
      case 'ArrowLeft':
        target = addDays(focusDate, -1);
        break;
      case 'ArrowRight':
        target = addDays(focusDate, 1);
        break;
      case 'ArrowUp':
        target = addDays(focusDate, -7);
        break;
      case 'ArrowDown':
        target = addDays(focusDate, 7);
        break;
      case 'Home': {
        const weekStart = addDays(focusDate, -((focusDate.getDay() + 6) % 7));
        // 本周首日早于 min 时落在 min 上；min 不会晚于当前焦点日。
        target =
          min && startOfDay(min).getTime() > weekStart.getTime()
            ? startOfDay(min)
            : weekStart;
        break;
      }
      case 'End': {
        const weekStart = addDays(focusDate, -((focusDate.getDay() + 6) % 7));
        const weekEnd = addDays(weekStart, 6);
        target =
          max && startOfDay(max).getTime() < weekEnd.getTime()
            ? startOfDay(max)
            : weekEnd;
        break;
      }
      case 'PageUp':
        target = addMonthsKeepingDay(focusDate, -1);
        break;
      case 'PageDown':
        target = addMonthsKeepingDay(focusDate, 1);
        break;
      default:
        return;
    }

    event.preventDefault();
    // 目标落在 min/max 之外时什么都不做，焦点留在原地。
    if (!target || isOutOfRange(target, min, max)) return;
    moveFocusTo(target);
  }

  function goToMonth(offset: number) {
    const nextMonth = addMonths(viewMonth, offset);
    setViewMonth(nextMonth);
    setFocusDate(focusDateInMonth(nextMonth, focusDate?.getDate() ?? 1, min, max));
  }

  function selectDay(date: Date) {
    // 邻近月份的溢出日只作填充，不可选。
    if (!isSameMonth(date, viewMonth) || isOutOfRange(date, min, max)) return;
    setFocusDate(date);
    if (!isRange) {
      onValueChange?.(date);
      return;
    }
    // range：没有起点或上一段已完整时，这次点击开启新区间；否则补齐终点，
    // 点在起点之前时自动交换两端，保证 start <= end。
    if (value == null || rangeEnd != null) {
      onRangeChange?.(date, null);
      return;
    }
    const startTime = startOfDay(value).getTime();
    const dayTime = startOfDay(date).getTime();
    if (dayTime < startTime) onRangeChange?.(date, value);
    else onRangeChange?.(value, date);
  }

  // 区间高亮：起点、终点与两者之间的每一天。未完成区间时用悬停日做预览。
  const rangeStartTime = isRange && value ? startOfDay(value).getTime() : null;
  const rangeEndTime = isRange && rangeEnd ? startOfDay(rangeEnd).getTime() : null;
  const previewTime =
    isRange && hoverDate != null && rangeStartTime != null && rangeEndTime == null
      ? startOfDay(hoverDate).getTime()
      : null;
  const effectiveEndTime = rangeEndTime ?? previewTime;

  function getRangeState(date: Date): 'none' | 'start' | 'end' | 'middle' {
    if (rangeStartTime == null) return 'none';
    const time = startOfDay(date).getTime();
    if (effectiveEndTime == null) return time === rangeStartTime ? 'start' : 'none';
    const low = Math.min(rangeStartTime, effectiveEndTime);
    const high = Math.max(rangeStartTime, effectiveEndTime);
    if (time < low || time > high) return 'none';
    if (time === rangeStartTime && time === effectiveEndTime) return 'start';
    if (time === rangeStartTime) return 'start';
    if (time === effectiveEndTime) return 'end';
    return 'middle';
  }

  const lastOfMonth = new Date(
    viewMonth.getFullYear(),
    viewMonth.getMonth() + 1,
    0,
  );
  const canGoPrevious =
    !min || startOfDay(min).getTime() < viewMonth.getTime();
  const canGoNext = !max || startOfDay(max).getTime() > lastOfMonth.getTime();
  const weeks = buildMonthGrid(viewMonth);
  const monthLabel = monthLabelFormatter.format(viewMonth);

  return (
    <div
      data-slot="calendar"
      className={cn(
        'kynthos-calendar k:w-64 k:select-none k:rounded-card k:bg-surface k:p-2 k:text-ink',
        className,
      )}
    >
      <div className="k:flex k:items-center k:justify-between k:gap-2 k:pb-1">
        <button
          type="button"
          data-slot="calendar-nav"
          data-nav="prev"
          aria-label="Previous month"
          disabled={!canGoPrevious}
          onClick={() => goToMonth(-1)}
          className={navButtonClass}
        >
          <ChevronLeft className="k:size-4" aria-hidden="true" />
        </button>
        <span
          id={monthLabelId}
          aria-live="polite"
          className="k:text-sm k:font-medium k:text-ink"
        >
          {monthLabel}
        </span>
        <button
          type="button"
          data-slot="calendar-nav"
          data-nav="next"
          aria-label="Next month"
          disabled={!canGoNext}
          onClick={() => goToMonth(1)}
          className={navButtonClass}
        >
          <ChevronRight className="k:size-4" aria-hidden="true" />
        </button>
      </div>

      <div
        ref={gridRef}
        role="grid"
        aria-labelledby={monthLabelId}
        aria-multiselectable={isRange || undefined}
        onKeyDown={handleGridKeyDown}
        onMouseLeave={() => {
          if (isRange) setHoverDate(null);
        }}
        className="k:grid k:gap-y-1"
      >
        <div role="row" className="k:grid k:grid-cols-7">
          {weekdayLabels.map((label) => (
            <span
              key={label}
              role="columnheader"
              className="k:grid k:size-8 k:place-items-center k:text-xs k:font-medium k:text-ink-3"
            >
              {label}
            </span>
          ))}
        </div>

        {weeks.map((week) => (
          <div
            key={dateKey(week[0] ?? viewMonth)}
            role="row"
            className="k:grid k:grid-cols-7"
          >
            {week.map((date) => {
              const isOutside = !isSameMonth(date, viewMonth);
              // 邻近月份的溢出日只作填充：不显示选中态，避免同一日期在两个月里重复高亮。
              const rangeState = isRange && !isOutside ? getRangeState(date) : 'none';
              const isSelected = isRange
                ? rangeState !== 'none'
                : !isOutside && value != null && isSameDay(date, value);
              const isRangeEdge = rangeState === 'start' || rangeState === 'end';
              const isDisabled = isOutside || isOutOfRange(date, min, max);
              const isToday = !isOutside && isSameDay(date, today);
              const isTabStop = focusDate != null && isSameDay(date, focusDate);

              return (
                <button
                  key={dateKey(date)}
                  type="button"
                  role="gridcell"
                  data-slot="calendar-day"
                  data-date={dateKey(date)}
                  data-today={isToday || undefined}
                  data-range={rangeState === 'none' ? undefined : rangeState}
                  aria-label={dayLabelFormatter.format(date)}
                  aria-selected={isSelected || undefined}
                  aria-current={isToday ? 'date' : undefined}
                  aria-disabled={isDisabled || undefined}
                  tabIndex={isTabStop ? 0 : -1}
                  onMouseEnter={() => {
                    if (isRange) setHoverDate(date);
                  }}
                  onClick={() => selectDay(date)}
                  className={cn(
                    dayBaseClass,
                    isRangeEdge && 'k:bg-accent k:text-on-accent',
                    isRangeEdge && !isDisabled && 'k:hover:bg-accent-hover',
                    rangeState === 'middle' && 'k:bg-accent-tint k:text-ink',
                    !isSelected && isDisabled && 'k:text-ink-3',
                    !isSelected && !isDisabled && 'k:text-ink k:hover:bg-hover',
                    isDisabled && 'k:cursor-not-allowed k:opacity-50',
                    // 今天用独立的环表达，与选中填充互不覆盖。
                    // line-strong 在 surface 上只有 1.24–1.65:1，达不到非文字
                    // 3:1 的地板；改用与输入框边框同级的 line-control。
                    'k:data-today:ring-1 k:data-today:ring-line-control',
                  )}
                >
                  {date.getDate()}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

export { Calendar };
export type { CalendarProps };
