import { useId, useState } from 'react';
import type { DemoEntry } from '@/docs/types';
import { Input } from '@kynthos/ui';

function SizesDemo() {
  return (
    <div className="k:grid k:max-w-sm k:gap-2">
      <Input aria-label="Small input" size="sm" placeholder="sm: 28px tall" />
      <Input aria-label="Medium input" placeholder="md: 32px tall, the default" />
      <Input aria-label="Large input" size="lg" placeholder="lg: 40px tall, larger radius" />
    </div>
  );
}

function VariantsDemo() {
  return (
    <div className="k:grid k:max-w-sm k:gap-2">
      <Input aria-label="Outline input" placeholder="outline: field surface with a control border" />
      <Input aria-label="Ghost input" variant="ghost" placeholder="ghost: no border; hover reveals a surface" />
    </div>
  );
}

function StatesDemo() {
  return (
    <div className="k:grid k:max-w-sm k:gap-2">
      <Input aria-label="Disabled input" disabled placeholder="Disabled: not editable, out of the Tab order" />
      <Input aria-label="Read-only input" readOnly defaultValue="readOnly: selectable, still submitted" />
      <InvalidDemo />
    </div>
  );
}

function InvalidDemo() {
  const errorId = useId();
  return (
    <div className="k:grid k:gap-1.5">
      <Input
        aria-label="Invalid input"
        aria-invalid
        aria-describedby={errorId}
        defaultValue="dela"
      />
      <span id={errorId} role="alert" className="k:text-xs k:text-danger-ink">
        Enter a valid email address
      </span>
    </div>
  );
}

function ControlledDemo() {
  const [value, setValue] = useState('');
  return (
    <div className="k:grid k:max-w-sm k:gap-2">
      <Input
        aria-label="Controlled input"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Type to sync the value below"
      />
      <p className="k:text-xs k:text-ink-3">Current value: {value || '(empty)'}</p>
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'sizes',
    title: 'Size steps',
    description:
      'sm, md, and lg map to 28/32/40px; height and type size move together, and input text aligns with Buttons of the same step.',
    render: SizesDemo,
  },
  {
    id: 'variants',
    title: 'Two variants',
    description:
      'Hover an outline input and its border strengthens from the control color (darker in light, lighter in dark); ghost only changes its surface. Tab focus gives both a 2px accent outline.',
    render: VariantsDemo,
  },
  {
    id: 'states',
    title: 'Disabled, read-only, and invalid',
    description:
      'Disabled lowers opacity and leaves the Tab order; read-only stays crisp with an inset surface; aria-invalid turns the border danger and must be paired with visible error text.',
    render: StatesDemo,
  },
  {
    id: 'controlled',
    title: 'Controlled input',
    description:
      'value and onChange use native input semantics directly; the component adds no extra state wrapper. Use defaultValue for the uncontrolled case.',
    render: ControlledDemo,
  },
];
