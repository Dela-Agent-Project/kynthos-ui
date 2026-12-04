import type * as React from 'react';
import type { DemoEntry } from '@/docs/types';
import { Field } from '@kynthos/ui';

// 演示只组合 Field 与原生控件：Field 不接管控件外观，子控件自己表达禁用与边框。
const controlClass =
  'k:h-control-md k:w-full k:min-w-0 k:rounded-control k:border k:border-line-control k:bg-field k:px-3 k:py-0 k:text-sm k:text-ink k:transition k:duration-base k:ease-out-strong k:motion-reduce:transition-none k:outline-none k:placeholder:text-ink-3 k:hover:border-ink-3 k:disabled:hover:border-line-control k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:disabled:cursor-not-allowed k:disabled:opacity-50 k:read-only:bg-inset k:aria-invalid:border-danger-ink k:aria-invalid:hover:border-danger-ink k:aria-invalid:shadow-invalid k:pointer-coarse:text-base';

function DemoControl(props: React.ComponentProps<'input'>) {
  return <input className={controlClass} {...props} />;
}

function BasicDemo() {
  return (
    <div className="k:grid k:max-w-sm k:gap-4">
      <Field label="Student ID">
        <DemoControl placeholder="e.g. 523030910000" />
      </Field>
      <Field label="Email" hint="Used for course notices and password reset links.">
        <DemoControl placeholder="you@sjtu.edu.cn" />
      </Field>
    </div>
  );
}

function ErrorDemo() {
  return (
    <div className="k:grid k:max-w-sm k:gap-4">
      <Field label="Email" error="Enter a valid email address; check the domain after @.">
        <DemoControl defaultValue="dela" />
      </Field>
      <Field
        label="Phone"
        hint="Used for emergencies only."
        error="Phone numbers must be 11 digits."
      >
        <DemoControl defaultValue="138" />
      </Field>
    </div>
  );
}

function RequiredDemo() {
  return (
    <div className="k:grid k:max-w-sm k:gap-4">
      <Field label="Name" required>
        <DemoControl placeholder="Required; the label shows an asterisk" />
      </Field>
      <Field label="Nickname" optional="Optional">
        <DemoControl placeholder="Not required; shows the optional marker" />
      </Field>
    </div>
  );
}

function DisabledDemo() {
  return (
    <div className="k:grid k:max-w-sm k:gap-4">
      <Field label="Student ID" hint="The child expresses disabled; Field stays out of it.">
        <DemoControl disabled defaultValue="523030910000" />
      </Field>
      <Field label="Read-only email">
        <DemoControl readOnly defaultValue="dela@sjtu.edu.cn" />
      </Field>
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'basic',
    title: 'Label and hint',
    description:
      'Field owns structure, spacing, and association: label on top, control in the middle, hint in ink-3 below. Clicking the label focuses the control.',
    render: BasicDemo,
  },
  {
    id: 'error',
    title: 'Error state',
    description:
      'Passing error gives the control aria-invalid and renders the message in danger-ink with role=alert; hint and error can coexist.',
    render: ErrorDemo,
  },
  {
    id: 'required-optional',
    title: 'Required and optional',
    description:
      'required adds aria-required and an asterisk without setting native required; optional is visible copy that appears only when not required.',
    render: RequiredDemo,
  },
  {
    id: 'disabled',
    title: 'Disabled and read-only belong to the child',
    description:
      'Field accepts neither disabled nor readOnly; pass native attributes to the child so the label and hint stay unchanged and one state never gets two visuals.',
    render: DisabledDemo,
  },
];
