import { LayoutGrid, List, Table2 } from 'lucide-react';
import { useState } from 'react';
import type { DemoEntry } from '@/docs/types';
import { Field, SegmentedControl, type SegmentedControlOption } from '@kynthos/ui';



const rangeOptions: readonly SegmentedControlOption[] = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
];

const viewOptions: readonly SegmentedControlOption[] = [
  { value: 'grid', label: 'Grid', icon: LayoutGrid },
  { value: 'list', label: 'List', icon: List },
  { value: 'table', label: 'Table', icon: Table2 },
];

function BasicDemo() {
  return (
    <div className="k:grid k:max-w-sm k:gap-2">
      <SegmentedControl
        aria-label="Calendar range"
        defaultValue="week"
        options={rangeOptions}
      />
      <p className="k:text-xs k:text-ink-3">
        Every option stays visible; selecting one replaces the value in place.
      </p>
    </div>
  );
}

function SizesDemo() {
  return (
    <div className="k:grid k:max-w-sm k:gap-4">
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <div key={size} className="k:grid k:gap-1.5">
          <span className="k:text-xs k:text-ink-3">{size}</span>
          <SegmentedControl
            aria-label={`Calendar range (${size})`}
            size={size}
            defaultValue="week"
            options={rangeOptions}
          />
        </div>
      ))}
    </div>
  );
}

function IconsDemo() {
  return (
    <div className="k:grid k:max-w-sm k:gap-2">
      <SegmentedControl
        aria-label="Workspace view"
        defaultValue="list"
        options={viewOptions}
      />
      <p className="k:text-xs k:text-ink-3">
        Icons are decorative and hidden from assistive technology; the visible
        label is the accessible name.
      </p>
    </div>
  );
}

function ControlledDemo() {
  const [view, setView] = useState('list');
  return (
    <div className="k:grid k:max-w-sm k:gap-2">
      <SegmentedControl
        aria-label="Workspace view"
        value={view}
        onValueChange={setView}
        options={viewOptions}
      />
      <p className="k:text-xs k:text-ink-3">Selected view: {view}</p>
    </div>
  );
}

function DisabledDemo() {
  return (
    <div className="k:grid k:max-w-md k:gap-4">
      <div className="k:grid k:gap-1.5">
        <span className="k:text-xs k:text-ink-3">Whole group disabled</span>
        <SegmentedControl
          aria-label="Calendar range (locked)"
          defaultValue="week"
          disabled
          disabledMessage="The term is locked until grades are published."
          options={rangeOptions}
        />
      </div>
      <div className="k:grid k:gap-1.5">
        <span className="k:text-xs k:text-ink-3">One option disabled</span>
        <SegmentedControl
          aria-label="Calendar range (one option locked)"
          defaultValue="day"
          options={[
            { value: 'day', label: 'Day' },
            { value: 'week', label: 'Week', disabled: true },
            { value: 'month', label: 'Month' },
          ]}
        />
      </div>
    </div>
  );
}

function FieldErrorDemo() {
  return (
    <Field
      label="Calendar range"
      hint="Choose how much the calendar shows at once."
      error="Pick a range before saving."
      className="k:max-w-sm"
    >
      <SegmentedControl defaultValue="week" options={rangeOptions} />
    </Field>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'basic',
    title: 'Two or more choices',
    description:
      'All options stay visible and exactly one is selected. A click changes the value in place; clicking the selected segment again does nothing, because a radio group is never empty once chosen.',
    render: BasicDemo,
  },
  {
    id: 'sizes',
    title: 'Sizes',
    description:
      'sm, md, and lg follow the shared control-height scale: 28, 32, and 40px tracks with 24, 28, and 36px segments. Icons and text scale with the size.',
    render: SizesDemo,
  },
  {
    id: 'with-icons',
    title: 'With icons',
    description:
      'An icon can sit before the visible label. It is decorative and aria-hidden, so the accessible name stays the visible text; a segment with only an icon would need aria-label instead.',
    render: IconsDemo,
  },
  {
    id: 'controlled',
    title: 'Controlled value',
    description:
      'With value and onValueChange the parent owns the state. Arrow keys, Home, and End report through the same callback as a click, so the label below always matches the checked segment.',
    render: ControlledDemo,
  },
  {
    id: 'disabled',
    title: 'Disabled group and disabled option',
    description:
      'A disabled group gives every segment the native disabled attribute: it leaves the Tab order, keeps the checked value visible, and shows the reason on hover and as the group description. One disabled option is skipped by the pointer and the arrow keys while its neighbours keep working.',
    render: DisabledDemo,
  },
  {
    id: 'field-error',
    title: 'Inside Field with an error',
    description:
      'Field names the group with its visible label and describes it with the hint and error. The group-level aria-invalid turns every segment border danger-ink, including the selected one, so the error reads the same wherever the selection moves.',
    render: FieldErrorDemo,
  },
];
