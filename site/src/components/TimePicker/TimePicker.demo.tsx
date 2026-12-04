import { useState } from 'react';
import type { DemoEntry } from '@/docs/types';
import { Field, TimePicker } from '@kynthos/ui';


const fullTimeFormatter = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
  timeStyle: 'medium',
});

function StartTimeDemo() {
  // 秒与日期都非零，用来证明改时分时它们被原样保留。
  const [time, setTime] = useState(() => new Date(2026, 11, 1, 9, 0, 42));

  return (
    <div className="k:grid k:max-w-xs k:gap-2">
      <Field
        label="Start time"
        hint="The date and seconds already stored in the value are kept."
      >
        <TimePicker value={time} onValueChange={setTime} />
      </Field>
      <p role="status" className="k:text-xs k:text-ink-3">
        Selected: {fullTimeFormatter.format(time)}
      </p>
    </div>
  );
}

function EveningDemo() {
  const [time, setTime] = useState(() => new Date(2026, 11, 1, 21, 45));

  return (
    <div className="k:max-w-xs">
      <TimePicker aria-label="Session end" value={time} onValueChange={setTime} />
    </div>
  );
}

function DisabledDemo() {
  return (
    <div className="k:grid k:max-w-xs k:gap-2">
      <TimePicker
        aria-label="Departure time"
        value={new Date(2026, 11, 1, 7, 30)}
        onValueChange={() => {}}
        disabled
      />
      <p className="k:text-xs k:text-ink-3">Schedules are locked after registration.</p>
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'start-time',
    title: 'Start time in a field',
    description:
      'A controlled TimePicker inside a Field. The visible label names the trigger through htmlFor and aria-labelledby, and the hint joins aria-describedby. Picking a row reports a new Date without closing the popover, so the trigger and the status line update while the wheel stays open. The date and the 42 seconds in the value survive every pick. The popover is portalled and follows the page theme.',
    portal: true,
    openVia: 'click',
    render: StartTimeDemo,
  },
  {
    id: 'evening',
    title: 'Standalone with its own name',
    description:
      'A TimePicker without a Field, named "Session end" by aria-label and starting at 21:45. Opening the popover moves focus to the Hours column: ArrowUp steps the hour to 22:45, the centered row updates in place, and Escape closes the wheel and returns focus to the trigger. The popover is portalled and follows the page theme.',
    portal: true,
    openVia: 'click',
    render: EveningDemo,
  },
  {
    id: 'disabled',
    title: 'Disabled trigger',
    description:
      'A disabled trigger keeps its shape and readable value at 50% opacity, leaves the Tab order, and never opens the popover. There is no open state to capture, so this frame is audited closed in both themes.',
    portal: true,
    openVia: 'click',
    render: DisabledDemo,
  },
];
