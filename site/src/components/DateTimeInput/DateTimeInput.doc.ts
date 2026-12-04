import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'date-time-input',
  name: 'DateTimeInput',
  title: 'Date time input',
  summary:
    'A single field that combines a calendar with inline hour, minute and optional second columns. One popover shows the date grid and the time wheels side by side so a full datetime is picked in one place.',
  category: 'forms',
  status: 'new',
  batch: 12,
  props: [
    {
      name: 'label',
      type: 'ReactNode',
      defaultValue: '—',
      description:
        'Required label. It names the trigger through aria-labelledby and focuses the trigger when clicked.',
    },
    {
      name: 'value',
      type: 'Date | null',
      defaultValue: '—',
      description:
        'Controlled value in local time. null means no date selected; the time wheels still hold a draft that defaults to the current clock time.',
    },
    {
      name: 'onValueChange',
      type: '(value: Date | null) => void',
      defaultValue: '—',
      description:
        'Called with the composed datetime after a date or time change, and with null when cleared.',
    },
    {
      name: 'hasSeconds',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Adds a seconds column and includes seconds in the closed-time text and the hidden input value.',
    },
    {
      name: 'min / max',
      type: 'Date',
      defaultValue: '—',
      description:
        'Bounds forwarded to the calendar (by day) and enforced on commit: a time that would fall outside the range is clamped to min or max.',
    },
    {
      name: 'hasClear',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Shows a clear button in the trigger while a value exists; clearing reports null, resets the time draft to now and returns focus to the trigger.',
    },
    {
      name: 'placeholder',
      type: 'string',
      defaultValue: "'Select a date'",
      description: 'Text in the date half while no date is selected. The time half always shows a concrete time.',
    },
    {
      name: 'timeLabel',
      type: 'string',
      defaultValue: "'Time'",
      description: 'Accessible name for the time column group.',
    },
    {
      name: 'status',
      type: "{ type: 'error' | 'warning' | 'success'; message?: ReactNode }",
      defaultValue: '—',
      description: 'Message below the field; errors set aria-invalid and use role="alert".',
    },
    {
      name: 'isDisabled / disabledMessage',
      type: 'boolean / string',
      defaultValue: 'false / —',
      description:
        'Disabled blocks opening and dims to the inset surface; the reason is exposed as the trigger title.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      defaultValue: "'md'",
      description: 'Trigger height 28/32/40px, shared with Input and Select.',
    },
    {
      name: 'htmlName',
      type: 'string',
      defaultValue: '—',
      description:
        'Renders one hidden input with the local ISO value (YYYY-MM-DDTHH:MM or with :SS) while a value exists.',
    },
    {
      name: 'formatDateTime(value, hasSeconds)',
      type: '(Date | null, boolean?) => string | null',
      defaultValue: '—',
      description:
        'Exported helper that formats a local Date as YYYY-MM-DDTHH:MM[:SS] (or null); htmlName uses the same string.',
    },
    {
      name: 'description / isLabelHidden / isRequired / isOptional / width / id',
      type: 'standard field props',
      defaultValue: '—',
      description: 'Same field contract as the other form controls.',
    },
  ],
  states: [
    { state: 'default', behavior: 'Field surface and line-control border; date icon, date text, clock icon, time text and chevron in one row.' },
    { state: 'open', behavior: 'Calendar and time wheels appear in one panel; they sit side by side from 640px and stack below it.' },
    { state: 'hover', behavior: 'Trigger border strengthens; wheel rows and calendar days use the hover surface.' },
    { state: 'focus-visible', behavior: 'Trigger draws a 2px accent outline; calendar days and each wheel column draw their own accent ring.' },
    { state: 'active', behavior: 'A day press composes the datetime and keeps the panel open so the time can be adjusted next.' },
    { state: 'disabled', behavior: 'Inset trigger, weaker border, no panel; title carries disabledMessage.' },
    { state: 'error', behavior: 'danger-ink border with invalid shadow and aria-invalid; the message is an alert.' },
    { state: 'empty', behavior: 'The date half shows the placeholder; the time half keeps a concrete draft time.' },
    { state: 'reduced motion', behavior: 'Chevron rotation and color transitions collapse; no essential motion is lost.' },
  ],
  a11y: [
    {
      criterion: 'Labeled control (WCAG 1.3.1, 4.1.2)',
      implementation:
        'The trigger is a button labelled by the field label plus the visible date and time spans (aria-labelledby), so the accessible name already contains the current value. The description carries only the helper text, status message and required hint, so screen readers do not hear the date twice.',
    },
    {
      criterion: 'Keyboard (WCAG 2.1.1)',
      implementation:
        'Tab moves between the trigger, the calendar grid and the time columns. The calendar uses a roving tab index with arrow keys, Home/End and PageUp/PageDown; each time column is a spinbutton with Arrow/Page/Home/End keys. Escape closes and returns focus to the trigger.',
    },
    {
      criterion: 'Dialog semantics (WCAG 4.1.2)',
      implementation:
        'The popover is a Radix dialog named "Choose date and time"; opening moves focus to the selected day, or to the hour column when the time half was pressed.',
    },
    {
      criterion: 'Range feedback',
      implementation:
        'Out-of-range days are aria-disabled in the grid; a time outside min/max is clamped to the nearest bound instead of being announced as invalid.',
    },
    {
      criterion: 'Form submission',
      implementation:
        'htmlName renders a hidden input with the local ISO datetime, so native forms receive the same string the component displays.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-date-time-input / -trigger / -time / -time-column / -time-row',
      description:
        'Stable class names; data-size, data-invalid, data-disabled and data-empty on the root or trigger, plus per-row data-selected on the wheels.',
    },
  ],
  related: ['date-picker', 'date-range-input', 'time-picker', 'calendar'],
};

export default doc;
