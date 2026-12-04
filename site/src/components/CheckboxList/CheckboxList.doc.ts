import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'checkbox-list',
  name: 'CheckboxList',
  title: 'Checkbox list',
  summary:
    'A labelled group of checkboxes with one shared value array. Built from Checkbox rows; the group owns the label, description, required hint and status message.',
  category: 'forms',
  status: 'new',
  batch: 11,
  props: [
    {
      name: 'label',
      type: 'ReactNode',
      defaultValue: '—',
      description: 'Required group label, linked to the group with aria-labelledby.',
    },
    {
      name: 'children',
      type: 'CheckboxListItem',
      description: 'Option rows. Each item carries its own value and optional description.',
    },
    {
      name: 'value',
      type: 'string[]',
      defaultValue: '—',
      description: 'Selected values, controlled by the caller.',
    },
    {
      name: 'onChange',
      type: '(value: string[]) => void',
      defaultValue: '—',
      description: 'Called with the complete next selection when an item is toggled.',
    },
    {
      name: 'description',
      type: 'ReactNode',
      defaultValue: '—',
      description: 'Helper text between the label and the rows; joins aria-describedby.',
    },
    {
      name: 'density',
      type: "'compact' | 'balanced' | 'spacious'",
      defaultValue: "'balanced'",
      description: 'Row spacing: 4/8/12px gaps.',
    },
    {
      name: 'hasDividers',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Draws a 1px line between rows.',
    },
    {
      name: 'isDisabled',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Disables every row, marks the group aria-disabled and exposes disabledMessage as the group title.',
    },
    {
      name: 'isReadOnly',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Blocks toggling but keeps full contrast and focusability; the group exposes "Read only" through aria-describedby (role=group does not support aria-readonly).',
    },
    {
      name: 'isRequired / isOptional',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Required shows an asterisk and adds "Required" to the group description. The "at least one" rule is not enforced natively; pair it with a status error.',
    },
    {
      name: 'status',
      type: "{ type: 'error' | 'warning' | 'success'; message?: ReactNode }",
      defaultValue: '—',
      description: 'Message below the rows; errors use role="alert", the rest role="status".',
    },
    {
      name: 'width',
      type: 'number | string',
      defaultValue: '—',
      description: 'Width of the whole field; numbers are pixels, strings are used as-is.',
    },
    {
      name: 'CheckboxListItem.label',
      type: 'ReactNode',
      defaultValue: '—',
      description: 'Row label; it is the checkbox accessible name.',
    },
    {
      name: 'CheckboxListItem.value',
      type: 'string',
      defaultValue: '—',
      description: 'Value reported in the group array.',
    },
    {
      name: 'CheckboxListItem.description / endContent',
      type: 'string / ReactNode',
      defaultValue: '—',
      description:
        'Optional row description (a string, wired to aria-describedby through Checkbox) and trailing content such as a count (any ReactNode).',
    },
    {
      name: 'CheckboxListItem.isDisabled / isChecked / onCheck',
      type: 'boolean | boolean | callback',
      defaultValue: '—',
      description:
        'Per-row disabled, plus the controlled pair used when the item stands alone; inside a list the group value wins.',
    },
  ],
  states: [
    { state: 'default', behavior: 'Rows show a 16px checkbox with a 26px touch area and the label beside it.' },
    { state: 'hover', behavior: 'An unchecked box strengthens its border; a checked box uses accent-hover.' },
    { state: 'focus-visible', behavior: 'Each checkbox draws a 2px accent ring; the group itself is not focusable.' },
    { state: 'disabled', behavior: 'Every checkbox is disabled with 50% opacity; the group stays labelled and carries the reason as title.' },
    { state: 'readonly', behavior: 'Toggles are blocked and the group description says "Read only"; rows keep full contrast.' },
    { state: 'error', behavior: 'The group gets data-invalid and the message renders as an alert.' },
    { state: 'empty', behavior: 'Not applicable; a list without items is a caller error.' },
    { state: 'reduced motion', behavior: 'Checkbox transitions collapse through the base layer rule.' },
  ],
  a11y: [
    {
      criterion: 'Group naming (WCAG 1.3.1)',
      implementation:
        'The options sit in role="group" labelled by the visible label, with the description in aria-describedby.',
    },
    {
      criterion: 'Required state (WCAG 3.3.2)',
      implementation:
        '"Required" is added to the group description; aria-required is not used because role=group does not support it (axe aria-allowed-attr). Browser validation is not used because a group has no native required attribute; show a status error instead.',
    },
    {
      criterion: 'Disabled and read-only',
      implementation:
        'aria-disabled on the group plus disabled controls; read-only adds "Read only" to the description and guards the toggle so the state stays readable (aria-readonly is not supported on role=group).',
    },
    {
      criterion: 'Keyboard (WCAG 2.1.1)',
      implementation: 'Space toggles the focused checkbox; Tab moves through rows in reading order.',
    },
    {
      criterion: 'Touch target (WCAG 2.5.8)',
      implementation:
        'The visual box is 16px with a 26px hit area, and the label row is clickable as well.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-checkbox-list / -options / -item',
      description: 'Stable class names; data-invalid, data-disabled, data-readonly and per-item data-checked.',
    },
  ],
  related: ['checkbox', 'radio-group', 'field'],
};

export default doc;
