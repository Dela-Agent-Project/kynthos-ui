import type { DemoEntry } from '@/docs/types';
import { Button, ButtonGroup } from '@kynthos/ui';

function ActionsDemo() {
  return (
    <ButtonGroup label="Clipboard actions">
      <Button variant="secondary">Copy</Button>
      <Button variant="secondary">Cut</Button>
      <Button variant="secondary">Paste</Button>
    </ButtonGroup>
  );
}

function VerticalDemo() {
  return (
    <ButtonGroup label="Assignment actions" orientation="vertical">
      <Button variant="outline">Submit</Button>
      <Button variant="outline">Save draft</Button>
      <Button variant="outline">Discard</Button>
    </ButtonGroup>
  );
}

function DisabledDemo() {
  return (
    <div className="k:flex k:items-center k:gap-4">
      <ButtonGroup isDisabled label="Review actions">
        <Button variant="outline">Approve</Button>
        <Button variant="outline">Request changes</Button>
      </ButtonGroup>
      <span className="k:text-xs k:text-ink-3">Waiting for the deadline to pass.</span>
    </div>
  );
}

function ElevatedDemo() {
  return (
    <ButtonGroup elevation="med" label="Zoom controls">
      <Button variant="outline">Zoom out</Button>
      <Button variant="outline">100%</Button>
      <Button variant="outline">Zoom in</Button>
    </ButtonGroup>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'actions',
    title: 'Connected actions',
    description:
      'Related actions share one border and keep rounding only on the outer edges. Arrow keys move focus inside the single tab stop.',
    render: ActionsDemo,
  },
  {
    id: 'vertical',
    title: 'Vertical',
    description: 'The vertical group stacks the same connected surface and switches to up and down arrows.',
    render: VerticalDemo,
  },
  {
    id: 'disabled',
    title: 'Disabled group',
    description:
      'A disabled group announces aria-disabled, blocks clicks, and stays reachable as one tab stop so the state is discoverable.',
    render: DisabledDemo,
  },
  {
    id: 'elevated',
    title: 'Elevated',
    description: 'One elevation applies to the group as a whole, so the connected buttons lift together.',
    render: ElevatedDemo,
  },
];
