import { useId, useState } from 'react';
import { DateRangeInput, type DateRange } from '@kynthos/ui';
import type { DemoEntry } from '@/docs/types';

// 受控区间：span 与所选两端写在下方。
function BasicDemo() {
  const [range, setRange] = useState<DateRange>({ start: null, end: null });
  const days =
    range.start != null && range.end != null
      ? Math.round((range.end.getTime() - range.start.getTime()) / 86_400_000) + 1
      : null;
  return (
    <div className="k:grid k:max-w-md k:gap-3">
      <span className="k:text-sm k:font-medium k:text-ink">Trip dates</span>
      <DateRangeInput value={range} onValueChange={setRange} aria-label="Trip dates" />
      <p role="status" className="k:text-xs k:text-ink-3">
        {days != null ? `${days} days selected` : 'Pick a start date, then an end date.'}
      </p>
    </div>
  );
}

// 边界：min 之前与 max 之后的日期不可选。
function BoundsDemo() {
  // 明暗两帧各挂载一次；useId 保证两帧的 hint id 不同，页面不会出现重复 id。
  const hintId = useId();
  const [range, setRange] = useState<DateRange>({ start: null, end: null });
  const now = new Date();
  const min = new Date(now.getFullYear(), now.getMonth(), 1);
  const max = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return (
    <div className="k:grid k:max-w-md k:gap-3">
      <span className="k:text-sm k:font-medium k:text-ink">Billing period</span>
      <DateRangeInput
        value={range}
        onValueChange={setRange}
        min={min}
        max={max}
        aria-label="Billing period"
        aria-describedby={hintId}
      />
      <span id={hintId} className="k:text-xs k:text-ink-3">
        Only days in the current month can be selected.
      </span>
    </div>
  );
}

// 禁用与错误标记。
function StatesDemo() {
  return (
    <div className="k:grid k:max-w-md k:gap-4">
      <div className="k:grid k:gap-1.5">
        <span className="k:text-sm k:font-medium k:text-ink">Locked period</span>
        <DateRangeInput
          value={{ start: new Date(2026, 0, 5), end: new Date(2026, 0, 20) }}
          onValueChange={() => {}}
          disabled
          aria-label="Locked period"
        />
      </div>
      <div className="k:grid k:gap-1.5">
        <span className="k:text-sm k:font-medium k:text-ink">Invalid</span>
        <DateRangeInput
          value={{ start: null, end: null }}
          onValueChange={() => {}}
          aria-invalid
          aria-label="Invalid period"
        />
        <span role="alert" className="k:text-xs k:text-danger-ink">
          A range is required before publishing.
        </span>
      </div>
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'basic',
    title: 'Pick a range',
    description:
      'The first click sets the start; the second completes the range and closes the popover. Picking before the start swaps the ends.',
    render: BasicDemo,
  },
  {
    id: 'bounds',
    title: 'Min and max',
    description: 'Out-of-range days are aria-disabled and cannot be picked; the calendar refuses to page past the bounds.',
    render: BoundsDemo,
  },
  {
    id: 'states',
    title: 'Disabled and invalid',
    description: 'Disabled keeps the value readable with a real disabled trigger; aria-invalid marks a required range.',
    render: StatesDemo,
  },
];
