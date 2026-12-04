import { useState } from 'react';
import type { DemoEntry } from '@/docs/types';
import { Button, NumberStepper } from '@kynthos/ui';


function SeatsDemo() {
  const [seats, setSeats] = useState(2);
  return (
    <div className="k:flex k:flex-wrap k:items-center k:gap-3">
      <NumberStepper
        label="Seats"
        value={seats}
        onValueChange={setSeats}
        min={1}
        max={8}
      />
      <span className="k:text-xs k:text-ink-3">
        {seats === 1 ? '1 seat selected' : `${seats} seats selected`}
      </span>
    </div>
  );
}

function UnitDemo() {
  const [minutes, setMinutes] = useState(30);
  return (
    <div className="k:flex k:flex-wrap k:items-center k:gap-3">
      <NumberStepper
        label="Session length"
        value={minutes}
        onValueChange={setMinutes}
        min={15}
        max={60}
        step={15}
        unit="min"
      />
      <Button variant="ghost" size="sm" onClick={() => setMinutes(30)}>
        Reset to 30
      </Button>
    </div>
  );
}

function DisabledDemo() {
  return (
    <div className="k:flex k:flex-wrap k:items-center k:gap-3">
      <NumberStepper
        label="Attendees"
        value={3}
        onValueChange={() => {}}
        min={1}
        max={8}
        disabled
      />
      <span className="k:text-xs k:text-ink-3">Registration is closed.</span>
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'seats',
    title: 'Quantity with bounds',
    description:
      'A controlled seats picker between 1 and 8. At a bound the matching button is natively disabled, so the value cannot leave the range through either button or the input. Type a number and press Enter, or use the arrow, Page, Home, and End keys.',
    render: SeatsDemo,
  },
  {
    id: 'unit-and-step',
    title: 'Unit and step',
    description:
      'Step 15 with a min unit shows the unit beside the number and reads it in aria-valuetext (“30 min”). The Reset button is ordinary page state driving the same value, which is how a NumberStepper composes with actions outside it.',
    render: UnitDemo,
  },
  {
    id: 'disabled',
    title: 'Disabled',
    description:
      'Disabled removes all three controls from the Tab order and freezes the value; the number and unit dim while the field keeps its shape. The reason belongs in nearby text, as it does here.',
    render: DisabledDemo,
  },
];
