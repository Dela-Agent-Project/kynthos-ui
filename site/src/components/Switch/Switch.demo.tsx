import { useState } from 'react';
import type { DemoEntry } from '@/docs/types';
import { Switch } from '@kynthos/ui';

function BasicDemo() {
  return (
    <div className="k:grid k:gap-3">
      <Switch label="Notifications" defaultChecked />
      <Switch label="Wi-Fi" />
      <Switch label="Small size" size="sm" defaultChecked />
    </div>
  );
}

function ControlledDemo() {
  const [enabled, setEnabled] = useState(false);
  return (
    <div className="k:grid k:gap-3">
      <Switch
        label="Dark mode"
        checked={enabled}
        onCheckedChange={setEnabled}
        description="The value lives in React state, so the switch only moves when the caller updates it."
      />
      <span className="k:text-xs k:text-ink-3">
        Current value: {enabled ? 'on' : 'off'}
      </span>
    </div>
  );
}

function DisabledDemo() {
  return (
    <div className="k:grid k:gap-3">
      <Switch
        label="Automatic updates"
        description="Managed by your organization. Contact an administrator to change this setting."
        defaultChecked
        disabled
      />
      <Switch label="Usage analytics" description="Turned off for this workspace." disabled />
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'basic',
    title: 'Basic switches',
    description:
      'A switch applies its change immediately, so the label states the setting and the state shows whether it is on. md is the default; sm fits denser rows.',
    render: BasicDemo,
  },
  {
    id: 'controlled',
    title: 'Controlled switch',
    description:
      'checked and onCheckedChange make the caller the source of truth; the visible value follows the state, not the click.',
    render: ControlledDemo,
  },
  {
    id: 'disabled',
    title: 'Disabled with a description',
    description:
      'A disabled switch leaves the Tab order and ignores clicks on the control and the label. Put the reason in description so it stays readable.',
    render: DisabledDemo,
  },
];
