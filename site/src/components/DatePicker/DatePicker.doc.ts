import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'date-picker',
  name: 'DatePicker',
  title: 'Date picker',
  summary:
    'A form control that opens a Calendar in a popover. The trigger is a native button styled like the outline Input, and it shows the selected date as "Dec 1, 2026" or a placeholder. Picking a day keeps the time of day from the previous value, closes the popover, and returns focus to the trigger.',
  category: 'forms',
  status: 'new',
  batch: 3,
  props: [
    {
      name: 'value',
      type: 'Date | null',
      defaultValue: '—',
      description:
        'The selected date. Required and controlled: null shows the placeholder. The trigger and calendar read only the calendar day; the time of day is preserved when a new day is picked.',
    },
    {
      name: 'onValueChange',
      type: '(date: Date) => void',
      defaultValue: '—',
      description:
        'Called with the chosen day after a pointer pick, Enter, or Space inside the calendar. The returned Date keeps the hours, minutes, seconds, and milliseconds of the previous value; when value was null the time starts at 00:00:00.000. The popover closes at the same time.',
    },
    {
      name: 'placeholder',
      type: 'string',
      defaultValue: "'Select a date'",
      description:
        'Text shown when value is null. It also becomes part of the trigger accessible name, so keep it specific ("Choose deadline date") or give the trigger its own aria-label or aria-labelledby through a Field label.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Sets native disabled on the trigger: it leaves the Tab order, ignores clicks, never opens the popover, and drops to 50% opacity with a not-allowed cursor.',
    },
    {
      name: 'min',
      type: 'Date',
      defaultValue: '—',
      description:
        'Earliest selectable day, passed to Calendar unchanged. Earlier days are aria-disabled, and keyboard movement stops at the boundary.',
    },
    {
      name: 'max',
      type: 'Date',
      defaultValue: '—',
      description:
        'Latest selectable day, passed to Calendar unchanged. Later days are aria-disabled, and month navigation stops when no day past the shown month is in range.',
    },
    {
      name: 'className',
      type: 'string',
      defaultValue: '—',
      description:
        'Appended to the trigger class list with cn. The trigger is full width by default; use this for layout width in a form row.',
    },
    {
      name: 'id',
      type: 'string',
      defaultValue: '—',
      description:
        'Forwarded to the native trigger button so a Field label can point at it with htmlFor. The component deliberately has no name prop: a native button name is not submitted with a form, and DatePicker holds no hidden input, so callers must keep the date in their own state.',
    },
    {
      name: 'aria-label / aria-labelledby / aria-describedby / aria-invalid',
      type: 'React aria attributes',
      defaultValue: '—',
      description:
        'Forwarded to the trigger. Field uses these to attach the label, hint, and error text; aria-invalid also turns the trigger border and ring to the danger role. aria-required is not forwarded because the trigger is a button, where that attribute has no role to describe; the Field label and its required marker carry the requirement visually.',
    },
  ],
  states: [
    {
      state: 'default',
      behavior:
        'A native button at the md control height with the same border, radius, field background, and text as the outline Input, showing a calendar icon, the date "Dec 1, 2026", and a chevron. Closed, aria-expanded is false. With no value the placeholder uses --kynthos-ink-3 and data-empty is present.',
    },
    {
      state: 'hover',
      behavior:
        'The border strengthens from --kynthos-line-control to --kynthos-ink-3 when enabled; the disabled trigger keeps its border. The icons stay --kynthos-ink-3 and the text stays --kynthos-ink.',
    },
    {
      state: 'active',
      behavior:
        'A native button press with no scale or offset; the pressed state is not styled separately, so the trigger keeps the same geometry while the pointer is down.',
    },
    {
      state: 'focus-visible',
      behavior:
        'Keyboard focus draws the shared 2px accent outline with a 2px offset. The outline is on the trigger, so a closed and an open picker show the same focus treatment.',
    },
    {
      state: 'disabled',
      behavior:
        'Native disabled removes the trigger from the Tab order, blocks the popover, applies --kynthos-ink-3 icons with 50% opacity and a not-allowed cursor, and keeps the border from reacting to hover.',
    },
    {
      state: 'loading',
      behavior:
        'Not applicable: the picker has no asynchronous work. If a caller loads availability, keep the picker mounted and disable unavailable days through min/max rather than replacing the trigger with a spinner.',
    },
    {
      state: 'readonly',
      behavior:
        'Not applicable: the trigger is a button, not an editable field. To present a date that cannot be changed, render text or pass disabled.',
    },
    {
      state: 'error',
      behavior:
        'With aria-invalid, the border and ring switch to the danger role (--kynthos-danger-ink and the invalid shadow). Pair it with Field error text; Field writes the message id into aria-describedby and announces it with role=alert.',
    },
    {
      state: 'empty',
      behavior:
        'With value null the trigger shows the placeholder and the popover opens on the current month; the calendar Tab stop starts on today when in range, otherwise on the first enabled day.',
    },
    {
      state: 'prefers-reduced-motion',
      behavior:
        'The 150ms border and colour transition on the trigger is removed under prefers-reduced-motion. The popover itself has no open or close animation.',
    },
    {
      state: 'Keyboard',
      behavior:
        'Tab reaches the trigger; Enter or Space opens the popover and focus moves to the calendar selected day (or today when nothing is selected). Arrow, Home, End, and PageUp/PageDown move through days, and Enter or Space picks a day, closes the popover, and returns focus to the trigger. Escape closes without picking and also returns focus to the trigger.',
    },
  ],
  a11y: [
    {
      criterion: 'Trigger name (WCAG 4.1.2)',
      implementation:
        'The trigger is a native button whose text is the formatted date or the placeholder. A caller-supplied aria-label is extended with that visible text, and a caller-supplied aria-labelledby gets the value node appended, so WCAG 2.5.3 holds. Icons are aria-hidden so they never enter the name.',
    },
    {
      criterion: 'Popover relationship (WCAG 4.1.2)',
      implementation:
        'PopoverTrigger adds aria-haspopup="dialog", aria-expanded, and aria-controls to the trigger, and the popover surface is role=dialog named "Choose a date".',
    },
    {
      criterion: 'Focus entry',
      implementation:
        'Opening sets focus to the calendar Tab stop — the selected day, or today when nothing is selected — instead of the first DOM control (the Previous month button), so the keyboard lands where picking happens.',
    },
    {
      criterion: 'Focus return (WCAG 2.4.3)',
      implementation:
        'Escape and picking a day close the popover and return focus to the trigger, so the keyboard continues from the field. A pointer press outside dismisses the popover but leaves focus where the press landed (the body when the click hits empty page space); this is Radix Popover behaviour, not a focus return.',
    },
    {
      criterion: 'Keyboard operable (WCAG 2.1.1)',
      implementation:
        'Enter or Space opens the trigger. Inside, arrow keys move by day or week, Home and End reach the week edges, PageUp and PageDown change month, and Enter or Space picks the focused day.',
    },
    {
      criterion: 'Bounds (WCAG 3.3.1)',
      implementation:
        'min and max are passed through to Calendar, which exposes out-of-range days as aria-disabled and keeps keyboard focus away from them.',
    },
    {
      criterion: 'Disabled state (WCAG 3.3.1)',
      implementation:
        'disabled uses the native attribute, so the trigger is announced as unavailable and removed from the Tab order; no click handler can open the popover.',
    },
    {
      criterion: 'Contrast (WCAG 1.4.3)',
      implementation:
        'The value uses --kynthos-ink on --kynthos-field, the placeholder --kynthos-ink-3 on --kynthos-field, and the danger border uses --kynthos-danger-ink; all pairs meet 4.5:1 at the token layer, and the focus ring uses the accent role.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-date-picker',
      description:
        'Stable class on the trigger button; themes can adjust the field chrome without touching Calendar or Popover.',
    },
    {
      hook: 'data-empty',
      description:
        'Present as data-empty="true" while value is null; use it to restyle the placeholder or icon treatment.',
    },
    {
      hook: 'data-state',
      description:
        'Set by Radix to open or closed on the trigger, so themes can react to the popover state without arbitrary variants.',
    },
    {
      hook: 'aria-invalid',
      description:
        'Present when the caller marks the control invalid; the default style already maps it to the danger border and the invalid shadow.',
    },
    {
      hook: 'data-slot="date-picker"',
      description:
        'Structural slot marker on the trigger for themes and tests; the popover content keeps the usual data-slot="popover-content".',
    },
  ],
  related: ['Calendar', 'Popover', 'Field', 'Input'],
};

export default doc;
