import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'input-group',
  name: 'InputGroup',
  title: 'Input group',
  summary:
    'Connects one single-line control with prefix and suffix text addons in a single bordered row. The group owns the border and radius; members give theirs up so the row reads as one control, and the focused member draws an inset focus ring.',
  category: 'forms',
  status: 'new',
  batch: 11,
  props: [
    {
      name: 'label',
      type: 'ReactNode',
      defaultValue: '—',
      description:
        'Required group label. It is rendered and associated with the row through aria-labelledby; isLabelHidden hides it visually only.',
    },
    {
      name: 'children',
      type: 'ReactNode',
      description:
        'InputGroupText addons plus one single-line control. Use Input, or a native input/button. Controls that paint their own container (NumberInput, Typeahead) keep their inner border and should not be used here.',
    },
    {
      name: 'InputGroupText',
      type: 'component',
      defaultValue: '—',
      description:
        'Prefix or suffix cell for short text or an icon. It is placed by position: the last child gets a divider on its start edge, earlier addons on their end edge.',
    },
    {
      name: 'description',
      type: 'ReactNode',
      defaultValue: '—',
      description: 'Helper text between the label and the row; joins aria-describedby.',
    },
    {
      name: 'isRequired / isOptional',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Required adds an asterisk and "Required" to the group description; optional shows an "Optional" tag. Required wins when both are set.',
    },
    {
      name: 'isDisabled',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Disables the whole group: inset surface, weaker border, aria-disabled, and native input/button children receive the disabled attribute. Custom components must be passed their own disabled prop.',
    },
    {
      name: 'disabledMessage',
      type: 'string',
      defaultValue: '—',
      description: 'Reason for the disabled state, exposed as the row title.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      defaultValue: "'md'",
      description:
        'Default row height (28/32/40px) and addon padding. The member control must use the same size.',
    },
    {
      name: 'status',
      type: "{ type: 'error' | 'warning' | 'success'; message?: ReactNode }",
      defaultValue: '—',
      description:
        'Message below the row. Errors turn the row border danger and set data-invalid; warnings and successes only color the message.',
    },
    {
      name: 'width',
      type: 'number | string',
      defaultValue: '—',
      description: 'Width of the whole field; numbers are pixels, strings are used as-is.',
    },
  ],
  states: [
    {
      state: 'default',
      behavior: 'One border around the row, field surface, addon cells on the inset surface with a 1px divider.',
    },
    {
      state: 'hover',
      behavior: 'The row border strengthens to ink-3 unless the group is disabled or invalid.',
    },
    {
      state: 'focus-visible',
      behavior:
        'The focused member draws a 2px accent ring inset by 2px, so it stays fully visible inside the row and never overlaps the neighbouring addon.',
    },
    {
      state: 'disabled',
      behavior:
        'Inset surface and line border, cursor not-allowed on members; text keeps full contrast instead of being dimmed.',
    },
    {
      state: 'error',
      behavior: 'Row border becomes danger-ink with the invalid shadow, and the message uses role="alert".',
    },
    {
      state: 'readonly',
      behavior: 'Not controlled by the group; pass readOnly/read-only styling to the member control.',
    },
    {
      state: 'loading',
      behavior: 'Not applicable; the group is a static shell.',
    },
    {
      state: 'reduced motion',
      behavior: 'Border transitions collapse through the base layer reduced-motion rule.',
    },
  ],
  a11y: [
    {
      criterion: 'Group naming (WCAG 1.3.1)',
      implementation:
        'The row is role="group" with aria-labelledby pointing at the visible label; the description joins aria-describedby.',
    },
    {
      criterion: 'Required state (WCAG 3.3.2)',
      implementation:
        '"Required" is added to the group description. aria-required is not used because role=group does not support it (axe aria-allowed-attr); per-control required stays with the member control.',
    },
    {
      criterion: 'Disabled state',
      implementation:
        'aria-disabled on the group plus the native disabled attribute on intrinsic input/button children. Custom controls keep their own disabled handling.',
    },
    {
      criterion: 'Focus visibility (WCAG 2.4.7)',
      implementation:
        'The focused member paints its own inset 2px accent ring; neighbours keep the same surface, so the ring is always visible even at the row edge.',
    },
    {
      criterion: 'Keyboard (WCAG 2.1.1)',
      implementation:
        'Tab reaches the member control once; addon text is not focusable. Attached Buttons keep their own tab stop.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-input-group / .kynthos-input-group-row / .kynthos-input-group-text',
      description:
        'Stable class names; data-size, data-status, data-invalid and data-disabled reflect the visual props.',
    },
    {
      hook: 'member reset',
      description:
        'Row styles use the `*:` variant to zero member border, radius and shadow, and to repaint the focus outline inset; a theme can still target the row.',
    },
  ],
  related: ['input', 'field', 'number-input'],
};

export default doc;
