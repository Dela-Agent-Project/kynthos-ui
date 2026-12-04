import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'calendar',
  name: 'Calendar',
  title: 'Calendar',
  summary:
    'A single-month date grid with a controlled selected date. Weeks start on Monday and every month keeps six rows, so paging never changes the height. Days are one grid with a single Tab stop: arrow keys move by day or week, Home and End reach the week edges, and PageUp and PageDown change month.',
  category: 'forms',
  status: 'new',
  batch: 3,
  props: [
    {
      name: 'value',
      type: 'Date | null',
      defaultValue: 'null',
      description:
        'The selected date, controlled by the caller. Only the calendar day is read, so a Date carrying a time of day works; null or undefined means nothing is selected. After mount, when value changes the visible month follows it and the keyboard focus lands on it, unless min/max excludes it.',
    },
    {
      name: 'onValueChange',
      type: '(date: Date) => void',
      defaultValue: '—',
      description:
        'Called with a local-midnight Date when an enabled day is picked by pointer, Enter, or Space. Disabled days and adjacent-month filler days never call it. The component does not store the value itself.',
    },
    {
      name: 'mode',
      type: "'single' | 'range'",
      defaultValue: "'single'",
      description:
        'single selects one day and reports it through onValueChange. range treats value as the start and rangeEnd as the end: the first pick reports a start with a null end, the second completes the range, and a pick before the start swaps the two ends.',
    },
    {
      name: 'rangeEnd',
      type: 'Date | null',
      defaultValue: 'null',
      description:
        'Range mode end date. The grid marks the start, the end and every day between them with aria-selected; hovering previews the span while the end is still missing.',
    },
    {
      name: 'onRangeChange',
      type: '(start: Date | null, end: Date | null) => void',
      defaultValue: '—',
      description:
        'Range mode selection callback. It is not called in single mode, where onValueChange remains the only channel.',
    },
    {
      name: 'defaultMonth',
      type: 'Date',
      defaultValue: '—',
      description:
        'The month shown on first render, as any day inside it. Defaults to the month of value, then the current month. It only seeds the initial state: later month changes stay inside the component, and changing defaultMonth after mount has no effect.',
    },
    {
      name: 'min',
      type: 'Date',
      defaultValue: '—',
      description:
        'Earliest selectable day, compared by calendar day rather than timestamp. Earlier days render with aria-disabled, cannot be picked, and arrow or Page keys stop at the boundary instead of jumping over it.',
    },
    {
      name: 'max',
      type: 'Date',
      defaultValue: '—',
      description:
        'Latest selectable day, compared by calendar day. Later days render with aria-disabled, cannot be picked, and arrow or Page keys stop at the boundary. When a whole month lies outside min and max, its month buttons are disabled.',
    },
    {
      name: 'className',
      type: 'string',
      defaultValue: '—',
      description:
        'Appended to the root class list with cn, after component styles. The default width is 16rem; use it for page spacing rather than to redesign the grid.',
    },
  ],
  states: [
    {
      state: 'default',
      behavior:
        'A header row with the month name between Previous and Next month buttons, then a weekday header row and six week rows of seven day cells. The grid is named by the visible month heading; each day is a size-8 chip and its name reads "Wednesday, May 1, 2024". The selected day fills with --kynthos-accent and uses --kynthos-on-accent text.',
    },
    {
      state: 'hover',
      behavior:
        'Enabled days gain --kynthos-hover behind the number; the selected day deepens to --kynthos-accent-hover instead of layering opacity; month buttons gain --kynthos-hover and --kynthos-ink text. Disabled days do not respond to hover.',
    },
    {
      state: 'active',
      behavior:
        'Days and month buttons are native buttons with no scale or offset on press; the click lands immediately and, for a day, calls onValueChange. Focus styling is handled by the focus-visible state, so a mouse press does not leave a ring behind.',
    },
    {
      state: 'focus-visible',
      behavior:
        'The focused day and both month buttons draw a 2px accent outline with a 2px offset. Only one day carries tabIndex=0 at a time (roving tabindex); every other day is tabIndex=-1, so Tab enters and leaves the grid once.',
    },
    {
      state: 'disabled',
      behavior:
        'Days before min or after max, plus the adjacent-month days that fill the six-row grid, carry aria-disabled=true, use --kynthos-ink-3 at 50% opacity, and cannot be picked. The roving focus never lands on them: keys that would leave min/max keep focus where it is. Previous and Next are disabled when no day in that direction is in range.',
    },
    {
      state: 'loading',
      behavior:
        'Not applicable: the calendar has no asynchronous work. A caller that loads availability should keep the calendar mounted and disable unavailable days through min/max or an outer busy state.',
    },
    {
      state: 'readonly',
      behavior:
        'Not applicable: a calendar is either interactive or not rendered. To present a date without picking, render text or a disabled DatePicker instead.',
    },
    {
      state: 'error',
      behavior:
        'Not applicable at the grid level: the calendar validates nothing. Pair it with Field and an error message when a date is required; Field adds aria-invalid and the description to the trigger of a DatePicker, not to the grid itself.',
    },
    {
      state: 'empty',
      behavior:
        'With no value, no day carries aria-selected. The Tab stop still exists: it starts on today when today is in the shown month and in range, otherwise on the first enabled day; a month with no enabled day has no Tab stop.',
    },
    {
      state: 'prefers-reduced-motion',
      behavior:
        'Day and month-button colour transitions (100ms) are removed under prefers-reduced-motion; the calendar has no layout or overlay animation to reduce.',
    },
    {
      state: 'Keyboard',
      behavior:
        'Tab reaches the single roving day. ArrowLeft and ArrowRight move one day, ArrowUp and ArrowDown one week; Home and End move to Monday and Sunday of the current week (clamped to min/max); PageUp and PageDown move one month keeping the day of the month, clamped to the shorter month. Enter or Space picks the focused day. Crossing a month edge with an arrow or Page key changes the visible month so the focused day stays visible. Keys whose target lies outside min/max do nothing and keep focus. Escape is not handled: a calendar is not a dismissible layer, and an enclosing DatePicker popover handles Escape itself.',
    },
  ],
  a11y: [
    {
      criterion: 'Grid structure (WCAG 1.3.1)',
      implementation:
        'The month is one role=grid named by the visible month heading; its first row holds role=columnheader cells for the seven weekday names, and each of the six week rows contains seven button[role=gridcell] cells. Each day button is named by its full date from Intl, for example "Wednesday, May 1, 2024".',
    },
    {
      criterion: 'Roving tabindex (WCAG 2.4.3)',
      implementation:
        'Exactly one day in the visible month has tabIndex=0; the rest are -1. Tab enters the grid once, arrow and Page keys move the stop together with focus, and Tab leaves the grid to the next control instead of walking through 42 days.',
    },
    {
      criterion: 'Keyboard operable (WCAG 2.1.1)',
      implementation:
        'Arrow keys move by day and week, Home and End reach the week edges, PageUp and PageDown change month, and Enter or Space activates the focused day through its native button behaviour.',
    },
    {
      criterion: 'Selection state (WCAG 4.1.2)',
      implementation:
        'The selected day carries aria-selected=true on its gridcell, so assistive technology announces selection beyond the accent fill. The day is also the preferred Tab stop when it is visible and enabled.',
    },
    {
      criterion: 'Today versus selection (WCAG 1.4.1)',
      implementation:
        'Today is never confused with selection: selection uses the accent fill and aria-selected, while today uses aria-current="date", a data-today attribute, and a 1px --kynthos-line-control ring. The ring meets the 3:1 non-text contrast floor on the calendar surface, and the two states can appear together without either being carried by colour alone.',
    },
    {
      criterion: 'Disabled days (WCAG 3.3.1)',
      implementation:
        'Out-of-range days and adjacent-month filler days expose aria-disabled=true instead of native disabled, so they stay in the grid structure; picking is guarded in the click handler and keyboard movement never lands on them. Month buttons at the min/max edge are natively disabled.',
    },
    {
      criterion: 'Month context announcement',
      implementation:
        'The visible month heading is a polite live region and also names the grid, so changing month with the buttons or a Page key announces the new month and year.',
    },
    {
      criterion: 'Contrast (WCAG 1.4.3)',
      implementation:
        'Day numbers use --kynthos-ink on --kynthos-surface, selected days use --kynthos-on-accent on --kynthos-accent, and weekday headers use --kynthos-ink-3 on --kynthos-surface; all pairs are corrected to 4.5:1 at the token layer. Disabled days are exempt as inactive controls.',
    },
    {
      criterion: 'Range selection (WCAG 4.1.2)',
      implementation:
        'In range mode the grid carries aria-multiselectable, endpoints and every day inside the span have aria-selected, and the selected span is also encoded in data-range so a theme never relies on color alone.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-calendar',
      description:
        'Stable root class; themes can restyle the surface, padding, and width of the whole calendar.',
    },
    {
      hook: 'data-slot="calendar-day"',
      description:
        'Marks every day button; pair it with aria-selected="true", aria-disabled="true", or data-today for state-specific theme rules.',
    },
    {
      hook: 'data-today',
      description:
        'Present as data-today="true" on the current day only; the default style draws ring-1 with --kynthos-line-control. It is independent of selection.',
    },
    {
      hook: 'data-date',
      description:
        'Stable local date key (year-month-day) on every day button, useful for tests and for themes that target a fixed date.',
    },
    {
      hook: 'data-slot="calendar-nav"',
      description:
        'Marks the Previous and Next month buttons; data-nav is prev or next, and the native disabled attribute is present at a min/max edge.',
    },
  ],
  related: ['date-picker', 'date-range-input'],
};

export default doc;
