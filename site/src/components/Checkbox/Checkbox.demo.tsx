import { useState } from 'react';
import type { DemoEntry } from '@/docs/types';
import { Checkbox } from '@kynthos/ui';

function BasicDemo() {
  return (
    <div className="k:grid k:max-w-sm k:gap-2">
      <Checkbox label="Email notifications" defaultChecked />
      <Checkbox label="Product updates" />
    </div>
  );
}

const TOPICS = ['Slides', 'Notes', 'Recording'];

function IndeterminateDemo() {
  const [selected, setSelected] = useState<boolean[]>([true, false, false]);
  const allSelected = selected.every(Boolean);
  const someSelected = selected.some(Boolean);

  return (
    <div className="k:grid k:max-w-sm k:gap-2">
      <Checkbox
        label="Select all"
        checked={allSelected}
        indeterminate={someSelected && !allSelected}
        onCheckedChange={(checked) => setSelected(selected.map(() => checked === true))}
      />
      <div className="k:grid k:gap-2 k:pl-6">
        {TOPICS.map((topic, index) => (
          <Checkbox
            key={topic}
            label={topic}
            checked={selected[index] ?? false}
            onCheckedChange={(checked) =>
              setSelected(selected.map((value, i) => (i === index ? checked === true : value)))
            }
          />
        ))}
      </div>
    </div>
  );
}

function DisabledDemo() {
  return (
    <div className="k:max-w-sm">
      <Checkbox
        label="Sync with cloud storage"
        description="Managed by your organization administrator."
        disabled
        defaultChecked
      />
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'basic',
    title: 'Basic checkbox',
    description:
      'Click the box or its label. An unchecked box stands alone; checked uses the accent fill with an on-accent mark.',
    render: BasicDemo,
  },
  {
    id: 'indeterminate',
    title: 'Indeterminate select all',
    description:
      'Controlled multi-select: when only some topics are picked the parent shows the mixed state, and activating it selects everything.',
    render: IndeterminateDemo,
  },
  {
    id: 'disabled',
    title: 'Disabled with description',
    description:
      'Disabled boxes drop to half opacity, leave the Tab order, and are not submitted. The description explains why the value is fixed.',
    render: DisabledDemo,
  },
];
