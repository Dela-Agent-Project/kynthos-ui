import { useState } from 'react';
import { Step, Stepper } from '@kynthos/ui';
import type { DemoEntry } from '@/docs/types';

// 横向：默认展示已完成 / 当前 / 未开始三种状态。
function HorizontalDemo() {
  return (
    <div className="k:w-full k:max-w-2xl">
      <Stepper activeStep={1} label="Checkout steps">
        <Step label="Cart" step={0} />
        <Step label="Shipping" step={1} />
        <Step label="Payment" step={2} />
        <Step label="Review" step={3} />
      </Stepper>
    </div>
  );
}

// 可点击：非线性流程，点击任意步骤把它设为当前步。
function ClickableDemo() {
  const [active, setActive] = useState(0);
  return (
    <div className="k:w-full k:max-w-2xl k:space-y-3">
      <Stepper activeStep={active} label="Onboarding steps" onStepClick={setActive}>
        <Step description="Create the workspace" label="Account" step={0} />
        <Step description="Invite the team" label="People" step={1} />
        <Step description="Pick a plan" label="Billing" step={2} />
      </Stepper>
      <p className="k:text-xs k:text-ink-3">Current step: {active + 1} of 3. Click a step to revisit it.</p>
    </div>
  );
}

// 纵向：带描述与可选项，适合较长文案。
function VerticalDemo() {
  return (
    <div className="k:w-full k:max-w-md">
      <Stepper activeStep={2} label="Release checklist" orientation="vertical">
        <Step description="Freeze the branch and tag the RC." label="Freeze" step={0} />
        <Step description="Run the parity and visual gates." label="Verify" step={1} />
        <Step description="Publish the changelog entry." label="Announce" step={2} />
        <Step description="Ship the next patch when ready." isOptional label="Follow-up" step={3} />
      </Stepper>
    </div>
  );
}

// 状态与密度：语义色只作用于当前指示器；紧凑密度用于表格行内的流程提示。
function StatesDemo() {
  return (
    <div className="k:w-full k:max-w-2xl k:space-y-6">
      <Stepper activeStep={1} density="compact" label="Compact steps">
        <Step label="Queued" step={0} />
        <Step label="Running" status="accent" step={1} />
        <Step label="Done" step={2} />
      </Stepper>
      <Stepper activeStep={1} label="Status steps">
        <Step label="Saved" step={0} />
        <Step description="Two rows failed validation" label="Syncing" status="warning" step={1} />
        <Step label="Publish" step={2} />
      </Stepper>
      <Stepper activeStep={1} label="Disabled steps">
        <Step label="Draft" step={0} />
        <Step isDisabled label="Approval locked" step={1} />
        <Step label="Publish" step={2} />
      </Stepper>
    </div>
  );
}

const demos: DemoEntry[] = [
  {
    id: 'stepper-horizontal',
    title: 'Horizontal',
    description: 'Completed, active, and upcoming steps in a numbered track.',
    render: HorizontalDemo,
  },
  {
    id: 'stepper-clickable',
    title: 'Clickable',
    description: 'onStepClick turns each step into a button for non-linear flows.',
    render: ClickableDemo,
  },
  {
    id: 'stepper-vertical',
    title: 'Vertical',
    description: 'Descriptions and optional steps stack below each indicator.',
    render: VerticalDemo,
  },
  {
    id: 'stepper-states',
    title: 'States and density',
    description: 'Semantic status colors, optional steps, disabled steps, and compact spacing.',
    render: StatesDemo,
  },
];

export { demos };
