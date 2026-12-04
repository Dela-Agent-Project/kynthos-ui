import { useState } from 'react';
import type { DemoEntry } from '@/docs/types';
import { Calendar } from '@kynthos/ui';

const selectedFormatter = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  year: 'numeric',
});

function SessionDateDemo() {
  const [date, setDate] = useState<Date | null>(new Date(2026, 11, 15));

  return (
    <div className="k:grid k:justify-start k:gap-3">
      <div className="k:w-fit k:rounded-card k:border k:border-line k:bg-surface k:shadow-card">
        <Calendar value={date} onValueChange={setDate} defaultMonth={date ?? undefined} />
      </div>
      <p className="k:text-xs k:text-ink-3" role="status">
        Selected: {date ? selectedFormatter.format(date) : 'No date selected'}
      </p>
    </div>
  );
}

const rangeFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

// range 模式：value 是起点、rangeEnd 是终点；两端齐备后高亮整段区间。
function DateRangeDemo() {
  const [range, setRange] = useState<{ start: Date | null; end: Date | null }>({
    start: new Date(2026, 11, 8),
    end: new Date(2026, 11, 12),
  });

  return (
    <div className="k:grid k:justify-start k:gap-3">
      <div className="k:w-fit k:rounded-card k:border k:border-line k:bg-surface k:shadow-card">
        <Calendar
          mode="range"
          value={range.start}
          rangeEnd={range.end}
          onRangeChange={(start, end) => setRange({ start, end })}
          defaultMonth={range.start ?? undefined}
        />
      </div>
      <p className="k:text-xs k:text-ink-3" role="status">
        {range.start
          ? `${rangeFormatter.format(range.start)} – ${range.end ? rangeFormatter.format(range.end) : '…'}`
          : 'No range selected'}
      </p>
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'session-date',
    title: 'Session date',
    description:
      'A controlled calendar: clicking a day, or pressing Enter or Space on the focused day, calls onValueChange and updates the line below. Arrow keys move by day or week, Home and End reach the edges of the week, PageUp and PageDown change month while keeping the day, and adjacent-month filler days are visible but not selectable.',
    render: SessionDateDemo,
  },
  {
    id: 'date-range',
    title: 'Date range',
    description:
      'mode="range" treats value as the start and rangeEnd as the end: the first pick sets a start, the second completes the span, and picking before the start swaps the ends. Hover previews the span while the end is missing.',
    render: DateRangeDemo,
  },
];

