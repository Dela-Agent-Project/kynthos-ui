import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'button-group',
  name: 'ButtonGroup',
  title: 'Button group',
  summary:
    'Joins related buttons into one connected control: shared borders, rounding only on the outer edges, and horizontal or vertical orientation. The whole group is a single tab stop with arrow-key movement between members.',
  category: 'controls',
  status: 'new',
  batch: 21,
  props: [
    {
      name: 'label',
      type: 'string',
      description:
        'Accessible name for the group (aria-label). Name what the buttons act on, for example "Actions".',
    },
    {
      name: 'children',
      type: 'ReactNode',
      description:
        'The grouped buttons. Use the same variant so they read as one unit; keep the group to two to four actions.',
    },
    {
      name: 'orientation',
      type: "'horizontal' | 'vertical'",
      defaultValue: "'horizontal'",
      description: 'Layout direction; also chooses which arrow keys move focus.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      defaultValue: "'md'",
      description:
        'Default size intent for the group. Reflected as data-size; each button still owns its own size prop because Kynthos has no size context.',
    },
    {
      name: 'isDisabled',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Disables the group: declares aria-disabled and blocks every click in the capture phase. Members stay focusable and the group keeps one tab stop.',
    },
    {
      name: 'elevation',
      type: "'none' | 'low' | 'med' | 'high'",
      defaultValue: "'none'",
      description:
        'Resting shadow for the whole group, mapped to the shadow tokens. Use it when the group floats above content.',
    },
  ],
  states: [
    {
      state: 'default',
      behavior:
        'An inline flex group with role="group" and aria-label. Members lose their inner radius and share a collapsed border.',
    },
    { state: 'hover', behavior: 'Hover is drawn by each button; the group adds no overlay of its own.' },
    { state: 'active', behavior: 'Each button keeps its own press feedback; the group does not scale as a unit.' },
    {
      state: 'focus-visible',
      behavior:
        'Each button shows its own focus ring. Arrow keys move focus along the orientation and wrap at both ends; Home and End jump to the first and last enabled member.',
    },
    {
      state: 'disabled',
      behavior:
        'isDisabled writes aria-disabled on the group and blocks click in the capture phase; the group keeps a single tab stop so the state stays discoverable.',
    },
    { state: 'loading', behavior: 'Loading belongs to one button; leave the group enabled and show progress on that button.' },
    { state: 'readonly', behavior: 'Not applicable: there is no read-only concept for buttons.' },
    { state: 'error', behavior: 'Not applicable: the group carries no validation state.' },
    { state: 'empty', behavior: 'With no children the group renders an empty named group; do not render it without actions.' },
  ],
  a11y: [
    {
      criterion: 'Group semantics (ARIA)',
      implementation:
        'The root has role="group" and a required aria-label. Orientation is reflected only through data-orientation: role=group does not support aria-orientation, so the attribute is omitted rather than invalid.',
    },
    {
      criterion: 'Single tab stop (APG roving tabindex)',
      implementation:
        'Only one member is in the tab order at a time. Arrow keys move along the orientation and wrap, Home/End jump to the ends, and disabled members are skipped.',
    },
    {
      criterion: 'Focus follows click (WCAG 2.4.3)',
      implementation:
        'Clicking a member makes it the new tab stop, so tabbing away and back returns to the last used action.',
    },
    {
      criterion: 'Disabled state (WCAG 4.1.2)',
      implementation:
        'isDisabled exposes aria-disabled and data-disabled and blocks activation without removing members from the focus order.',
    },
    {
      criterion: 'Contrast of the shared edge (WCAG 1.4.11)',
      implementation:
        'The collapsed border comes from each button variant\'s own border token, so it keeps the same contrast as a standalone button.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-button-group / [data-orientation] / [data-size] / [data-elevation]',
      description: 'Stable class and reflected props for theme overrides.',
    },
    {
      hook: '--kynthos-radius-control / --kynthos-shadow-btn|card|raised',
      description: 'Outer rounding and the optional elevation come from existing tokens; no new tokens were added.',
    },
  ],
  related: ['button', 'toolbar', 'segmented-control'],
};

export default doc;
