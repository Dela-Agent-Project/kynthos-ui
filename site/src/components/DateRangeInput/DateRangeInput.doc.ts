import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'date-range-input',
  name: 'DateRangeInput',
  title: 'Date range input',
  summary:
    'A trigger that opens a range calendar. The first pick sets the start, the second sets the end, and picking earlier than the start swaps the two so the range stays ordered.',
  category: 'forms',
  status: 'new',
  batch: 11,
  props: [
    {
      name: 'value',
      type: '{ start: Date | null; end: Date | null }',
      defaultValue: '—',
      description: 'Controlled range. Both null renders the placeholder.',
    },
    {
      name: 'onValueChange',
      type: '(value: { start; end }) => void',
      defaultValue: '—',
      description:
        'Called with the new range when a start is picked, a range completes, or the clear button empties it.',
    },
    {
      name: 'placeholder',
      type: 'string',
      defaultValue: "'Select a date range'",
      description: 'Text shown when no end is set.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Disables the trigger; the popover never opens.',
    },
    {
      name: 'min / max',
      type: 'Date',
      defaultValue: '—',
      description: 'Bounds forwarded to the calendar; days outside are not selectable.',
    },
    {
      name: 'aria-label / aria-labelledby / aria-describedby / aria-invalid',
      type: 'ARIA attributes',
      defaultValue: '—',
      description:
        'Forwarded to the trigger button. Use aria-label when the control has no external label element; pass aria-invalid to mark a validation error.',
    },
    {
      name: 'formatRange',
      type: '(value) => string | null',
      defaultValue: 'exported helper',
      description:
        'The exported formatting helper: same-year ranges drop the start year ("Mar 4 – Mar 10, 2026"); a pending start reads "Mar 4, 2026 – …".',
    },
  ],
  states: [
    { state: 'default', behavior: 'Input-shaped trigger with a calendar icon, placeholder and chevron.' },
    { state: 'open', behavior: 'Popover with the range calendar; the trigger keeps one Tab stop and focus moves into the grid.' },
    { state: 'pending', behavior: 'After the first pick the trigger reads "Mar 4, 2026 – …" and the calendar previews the span on hover.' },
    { state: 'complete', behavior: 'Both ends formatted; the popover closes and focus returns to the trigger.' },
    { state: 'hover', behavior: 'Trigger border strengthens to ink-3; days preview the range on hover.' },
    { state: 'focus-visible', behavior: 'Trigger ring on the button; day cells follow the calendar roving tabindex model.' },
    { state: 'disabled', behavior: 'Trigger is really disabled, dimmed with cursor not-allowed; no popover.' },
    { state: 'error', behavior: 'aria-invalid turns the trigger border danger with the invalid shadow.' },
    { state: 'empty', behavior: 'Both ends null shows the placeholder and no clear button.' },
    { state: 'reduced motion', behavior: 'Trigger transitions collapse; calendar color changes stay instant.' },
  ],
  a11y: [
    {
      criterion: 'Trigger naming (WCAG 4.1.2)',
      implementation:
        'The trigger is a native button; name it with aria-label or aria-labelledby and describe it with aria-describedby. The visible range (or placeholder) is appended to that name so WCAG 2.5.3 holds.',
    },
    {
      criterion: 'Range calendar (WCAG 4.1.2)',
      implementation:
        'The grid carries aria-multiselectable; endpoints and every day inside the range have aria-selected, and the month label is a polite live region.',
    },
    {
      criterion: 'Keyboard (WCAG 2.1.1)',
      implementation:
        'Enter/Space on the trigger opens; arrows move by day/week, Home/End reach the week ends, PageUp/PageDown change month, Enter/Space selects the day and Escape closes.',
    },
    {
      criterion: 'Color-independent range (WCAG 1.4.1)',
      implementation:
        'Endpoints use the accent fill, middle days the accent tint, and both keep aria-selected, so the range is not conveyed by color alone.',
    },
    {
      criterion: 'Contrast (WCAG 1.4.3)',
      implementation: 'Middle-day text uses ink on accent-tint; endpoint text uses on-accent on accent.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-date-range-input',
      description: 'Stable trigger class; data-empty marks the placeholder state.',
    },
    {
      hook: 'calendar range',
      description: 'Day cells expose data-range="start" | "middle" | "end" for theme hooks.',
    },
  ],
  related: ['date-picker', 'calendar', 'field'],
};

export default doc;
