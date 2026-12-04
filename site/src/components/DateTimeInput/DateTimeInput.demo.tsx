import { useState } from 'react';
import { DateTimeInput, formatDateTime } from '@kynthos/ui';
import type { DemoEntry } from '@/docs/types';

const formatter = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

// 受控日期时间：选中的完整值同时显示在下方（本地时间与 ISO 两种读法）。
function BasicDemo() {
  const [value, setValue] = useState<Date | null>(new Date(2026, 2, 12, 14, 30));
  return (
    <div className="k:grid k:max-w-md k:gap-3">
      <DateTimeInput
        label="Meeting time"
        description="Pick a day, then adjust the hour and minute in the same panel."
        value={value}
        onValueChange={setValue}
        hasClear
      />
      <p role="status" className="k:text-xs k:text-ink-3">
        {value ? `${formatter.format(value)} · ${formatDateTime(value)}` : 'Nothing scheduled.'}
      </p>
    </div>
  );
}

// 秒列与 min/max：当月之外的日子不可选，越界的时刻被钳制到边界。
function BoundsDemo() {
  const [value, setValue] = useState<Date | null>(new Date(2026, 2, 20, 9, 0, 0));
  const min = new Date(2026, 2, 10, 8, 0);
  const max = new Date(2026, 2, 28, 18, 30);
  return (
    <div className="k:grid k:max-w-md k:gap-3">
      <DateTimeInput
        label="Maintenance window"
        description="March 10 to March 28 only, and no later than 18:30."
        value={value}
        onValueChange={setValue}
        hasSeconds
        min={min}
        max={max}
        hasClear
      />
      <p role="status" className="k:text-xs k:text-ink-3">
        {value ? formatDateTime(value, true) : 'No window selected.'}
      </p>
    </div>
  );
}

// 尺寸、禁用与错误状态。
function StatesDemo() {
  return (
    <div className="k:grid k:max-w-md k:gap-4">
      <DateTimeInput
        label="Small"
        size="sm"
        value={new Date(2026, 2, 12, 14, 30)}
        onValueChange={() => {}}
      />
      <DateTimeInput
        label="Read-only schedule"
        value={new Date(2026, 2, 12, 14, 30)}
        onValueChange={() => {}}
        isDisabled
        disabledMessage="Locked after the event is published."
      />
      <DateTimeInput
        label="Deadline"
        value={null}
        onValueChange={() => {}}
        isRequired
        status={{ type: 'error', message: 'Choose a date and time before publishing.' }}
      />
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'basic',
    title: 'Date and time in one field',
    description:
      'The trigger shows the date and the current time. Opening the panel focuses the selected day; the hour and minute wheels sit next to the calendar, and every change updates the value without closing the panel. The popover portals to the document root, so it follows the page theme.',
    portal: true,
    openVia: 'click',
    render: BasicDemo,
  },
  {
    id: 'bounds',
    title: 'Seconds and bounds',
    description:
      'hasSeconds adds a seconds column. Days outside min/max are aria-disabled in the grid, and a time that would cross a bound is clamped to it.',
    render: BoundsDemo,
  },
  {
    id: 'states',
    title: 'Sizes and states',
    description:
      'Size changes the trigger height. Disabled keeps the value readable with a reason; an error sets aria-invalid and announces below the field.',
    render: StatesDemo,
  },
];
