import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'time-picker',
  name: 'TimePicker',
  title: 'Time picker',
  summary:
    'A form control that opens a two-column time wheel in a popover. The trigger is a native button styled like the outline Input and shows a 24-hour HH:MM value; the Hours and Minutes columns scroll, take arrow keys, and accept pointer picks. Changing a column reports a new Date and keeps the popover open, so the wheel stays usable while the trigger text updates. Only hours and minutes change: the calendar date, seconds, and milliseconds of the value are preserved.',
  category: 'forms',
  status: 'new',
  batch: 7,
  props: [
    {
      name: 'value',
      type: 'Date',
      defaultValue: '—',
      description:
        'The controlled time. Required: the picker always shows a value and has no empty state. The trigger reads only getHours and getMinutes and formats them as HH:MM; the date, seconds, and milliseconds are left untouched until a pick builds the next value.',
    },
    {
      name: 'onValueChange',
      type: '(date: Date) => void',
      description:
        'Called with a copy of value whose hours and minutes are the picked row. Everything else in the Date is preserved, including the calendar day, seconds, milliseconds, and the local time zone of the value. It is not called when a command would leave both fields unchanged, such as clicking the centered row or pressing Home while already at 00. The popover stays open after a pick.',
    },
    {
      name: 'className',
      type: 'string',
      defaultValue: '—',
      description:
        'Appended to the trigger class list with cn. The trigger is full width by default; use this for layout width in a form row.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Sets native disabled on the trigger: it leaves the Tab order, ignores clicks, never opens the popover, and drops to 50% opacity with a not-allowed cursor. Reason text belongs outside the control.',
    },
    {
      name: 'id',
      type: 'string',
      defaultValue: '—',
      description:
        'Forwarded to the native trigger button so a Field label can point at it with htmlFor. The component deliberately has no hidden input and no form value of its own; the caller keeps the Date in state.',
    },
    {
      name: 'aria-label / aria-labelledby / aria-describedby / aria-invalid',
      type: 'React aria attributes',
      defaultValue: '—',
      description:
        'Forwarded to the trigger. Field uses them to attach the visible label, hint, and error text; aria-invalid also turns the trigger border and ring to the danger role. Without a Field label, give the trigger an aria-label or aria-labelledby because its visible text is only the time.',
    },
    {
      name: '...rest',
      type: "Omit<React.ComponentProps<'button'>, 'value' | 'defaultValue' | 'onChange'>",
      defaultValue: '—',
      description:
        'Other native button attributes and handlers go to the trigger, such as data-* attributes, onClick, onFocus, and title. value, defaultValue, and onChange are removed from the type because a Date is not a valid button value. The component owns type="button", data-slot, and the base class list.',
    },
    {
      name: 'min / max / hourFormat / seconds',
      type: 'not supported in v1',
      defaultValue: '—',
      description:
        'The v1 surface is deliberately narrow: 24-hour HH:MM only. There is no 12-hour or AM/PM column, no time zone conversion, no min/max bounds, and no seconds column. Callers restrict allowed times or format output outside the control. Seconds and milliseconds in the value are preserved, but they are not editable here.',
    },
  ],
  states: [
    {
      state: 'default',
      behavior:
        'A native button at the md control height with the same border, radius, field background, and text as the outline Input: the value "HH:MM" in tabular numerals on the left and a decorative Clock icon in --kynthos-ink-3 on the right. Closed, aria-expanded is false.',
    },
    {
      state: 'hover',
      behavior:
        'The trigger border strengthens from --kynthos-line-control to --kynthos-ink-3 when enabled; the disabled trigger keeps its border. The value stays --kynthos-ink and the Clock icon stays --kynthos-ink-3.',
    },
    {
      state: 'active',
      behavior:
        'A native button press with no scale or offset, so the trigger keeps the same geometry while the pointer is down. Releasing opens the popover.',
    },
    {
      state: 'focus-visible',
      behavior:
        'Keyboard focus draws the shared 2px accent-ink outline with a 2px offset on the trigger. Inside the popover, the focused column draws the same accent-ink outline around its 48px-wide column box.',
    },
    {
      state: 'open',
      behavior:
        'The popover is a dialog named "Choose a time" with a small Hours / Minutes label row above two 7-row columns. The labels are visible context; the columns keep their own aria-labels, so each wheel is still announced independently. The selected value sits in the middle row, filled with --kynthos-ink and --kynthos-surface text; the other six rows use --kynthos-ink-3 on the popover surface at full opacity. Focus moves to the Hours column as soon as the popover opens.',
    },
    {
      state: 'hover (rows)',
      behavior:
        'Unselected rows take the shared --kynthos-hover fill and --kynthos-ink text, confirming that a row is a pointer shortcut. The selected row keeps its dark fill, and the centered row ignores clicks because it would not change the value.',
    },
    {
      state: 'disabled',
      behavior:
        'Native disabled removes the trigger from the Tab order, blocks the popover, applies 50% opacity with a not-allowed cursor, and keeps the border from reacting to hover. The value stays readable.',
    },
    {
      state: 'loading',
      behavior:
        'Not applicable: the picker has no asynchronous work. If a caller loads availability, keep the picker mounted and handle the pending request outside the control rather than replacing the trigger with a spinner.',
    },
    {
      state: 'readonly',
      behavior:
        'Not applicable: the trigger is a button, not an editable field. To present a fixed time, render text or pass disabled.',
    },
    {
      state: 'error',
      behavior:
        'With aria-invalid, the trigger border and ring switch to the danger role (--kynthos-danger-ink and the invalid shadow). Pair it with Field error text; Field writes the message id into aria-describedby and announces it with role=alert.',
    },
    {
      state: 'empty',
      behavior:
        'Not applicable: value is required, so the trigger always shows HH:MM. There is no placeholder and no data-empty attribute.',
    },
    {
      state: 'prefers-reduced-motion',
      behavior:
        'The 150ms border and colour transition on the trigger is removed under prefers-reduced-motion, and the row colour transition is removed with it. The popover has no open or close animation.',
    },
    {
      state: 'Keyboard',
      behavior:
        'Tab reaches the trigger; Enter or Space opens the popover and focus lands on the Hours column. ArrowUp raises the value by one row and ArrowDown lowers it by one, following the spinbutton pattern: pressing ArrowUp at 23 wraps to 00, pressing ArrowDown at 00 wraps to 23, and minutes wrap 59 to 00 when increasing. PageUp raises by five and PageDown lowers by five; Home and End jump to 00 and the last value. Tab moves to the Minutes column, and Escape closes the popover and returns focus to the trigger.',
    },
  ],
  a11y: [
    {
      criterion: 'Trigger name (WCAG 4.1.2)',
      implementation:
        'The trigger is a native button whose visible text is HH:MM. A caller-supplied aria-label is extended with the visible time, and a caller-supplied aria-labelledby gets the time node appended, so WCAG 2.5.3 holds. The Clock icon is aria-hidden, so it never enters the name. A Field label names the control through htmlFor and aria-labelledby.',
    },
    {
      criterion: 'Popover relationship (WCAG 4.1.2)',
      implementation:
        'PopoverTrigger adds aria-haspopup="dialog", aria-expanded, and aria-controls to the trigger, and the popover surface is role=dialog named "Choose a time".',
    },
    {
      criterion: 'Column semantics (WCAG 4.1.2)',
      implementation:
        'Each column is its own role="spinbutton" with aria-label "Hours" or "Minutes", aria-valuemin 0, aria-valuemax 23 or 59, aria-valuenow, and a zero-padded aria-valuetext. The column is the only focusable control; the visible rows are excluded from the accessibility tree.',
    },
    {
      criterion: 'Pointer rows are shortcuts, not controls (WCAG 1.3.1)',
      implementation:
        'Rows are plain aria-hidden divs with onClick and are not focusable or exposed as buttons, so the spinbutton does not contain nested interactive controls. Pointer presses call preventDefault on mousedown, keeping focus on the column so arrow keys keep working after a click.',
    },
    {
      criterion: 'Keyboard operable (WCAG 2.1.1)',
      implementation:
        'Enter or Space opens the trigger. Inside a column, ArrowUp raises the value and ArrowDown lowers it, both with wraparound (23 to 00, 00 to 23, and minutes 59 to 00); PageUp raises by five and PageDown lowers by five, and Home and End reach the first and last value. Every handled key calls preventDefault so the page or popover does not scroll instead. Wheel input over a column follows the same direction: scrolling up raises the value and scrolling down lowers it. It uses a non-passive listener and also calls preventDefault, so turning the wheel changes the time without scrolling the page behind the popover.',
    },
    {
      criterion: 'Focus entry',
      implementation:
        'Opening sets focus to the first spinbutton, the Hours column, instead of the first DOM focusable element, so the keyboard starts on a wheel the user can immediately turn.',
    },
    {
      criterion: 'Focus return (WCAG 2.4.3)',
      implementation:
        'Escape closes the popover and returns focus to the trigger, so the keyboard continues from the field. Picking a row does not close the popover; focus stays on the column, and the value keeps updating in place.',
    },
    {
      criterion: 'Target size (WCAG 2.5.8)',
      implementation:
        'Each pointer row is 48 by 28 CSS pixels, above the 24 by 24 minimum in both axes. The focusable column box spans the full seven-row stack, about 48 by 208 pixels, so wheel and keyboard users get the same large target.',
    },
    {
      criterion: 'Contrast (WCAG 1.4.3)',
      implementation:
        'The selected row is --kynthos-surface text on --kynthos-ink: light pairs range from 15.22:1 in delight to 17.31:1 in graphite, and dark pairs from 14.00:1 in dela to 14.18:1 in delight. The lowest selected pair is therefore 14.00:1. Unselected rows use --kynthos-ink-3 on --kynthos-surface, at least 5.19:1. All seven rows keep full opacity, so the rows three steps from the center meet the same text contrast as the nearer rows.',
    },
    {
      criterion: 'Disabled state (WCAG 3.3.1)',
      implementation:
        'disabled uses the native attribute, so the trigger is announced as unavailable and removed from the Tab order; no click handler can open the popover.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-time-picker',
      description:
        'Stable class on the trigger button; themes can adjust the field chrome without touching Popover.',
    },
    {
      hook: 'data-state',
      description:
        'Set by Radix to open or closed on the trigger, so themes can react to the popover state without arbitrary variants.',
    },
    {
      hook: 'data-slot="time-picker"',
      description:
        'Structural slot marker on the trigger for themes and tests; the popover content keeps data-slot="popover-content".',
    },
    {
      hook: 'aria-invalid',
      description:
        'Present when the caller marks the control invalid; the default style already maps it to the danger border and the invalid shadow.',
    },
    {
      hook: 'data-slot="time-column-labels"',
      description:
        'Visible Hours / Minutes labels above the wheels. They mirror the spinbutton aria-labels for sighted users; the columns remain the named controls.',
    },
    {
      hook: 'data-slot="time-column" / data-slot="time-row" / data-selected',
      description:
        'Hooks inside the popover: each column carries data-slot="time-column", every row data-slot="time-row", and the centered row data-selected="true". Rows are aria-hidden, so restyling them never changes the accessible value; the column remains the control.',
    },
  ],
  related: ['Popover', 'DatePicker', 'Field', 'Input'],
};

export default doc;
