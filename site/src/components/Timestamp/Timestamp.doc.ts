import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'timestamp',
  name: 'Timestamp',
  title: 'Timestamp',
  summary:
    'Formats one instant as a relative phrase or an absolute date and time, with an optional live update. Relative formats render an absolute UTC date on the first frame and switch after mount, so server and client output agree.',
  category: 'display',
  status: 'new',
  batch: 22,
  props: [
    {
      name: 'value',
      type: 'string | number',
      description:
        'Unix timestamp in seconds (not milliseconds) or an ISO 8601 string. A millisecond value is read as a far-future date. Invalid input renders "Invalid date" with data-invalid.',
    },
    {
      name: 'format',
      type: "'relative' | 'relative_short' | 'auto' | 'date' | 'date_long' | 'date_weekday' | 'date_time' | 'time' | 'unix_seconds'",
      defaultValue: "'auto'",
      description:
        'auto shows a relative phrase inside the threshold and date_time beyond it. Absolute formats never read the clock.',
    },
    {
      name: 'timezoneID',
      type: 'string',
      defaultValue: '—',
      description: 'IANA zone for absolute formats; omit or pass local for the viewer zone.',
    },
    {
      name: 'autoThreshold',
      type: 'number',
      defaultValue: '604800',
      description: 'Seconds within which auto stays relative (default seven days).',
    },
    { name: 'isLive', type: 'boolean', defaultValue: 'false', description: 'Refreshes relative text every minute.' },
    {
      name: 'isTimezoneShown',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Appends the zone abbreviation to date_time and time output.',
    },
    { name: 'type', type: "'body' | 'large' | 'label' | 'supporting' | 'code' | 'display-1…3' | 'inherit'", defaultValue: "'supporting'", description: 'Typography role.' },
    { name: 'size', type: "'4xs' … '4xl'", defaultValue: '—', description: 'Explicit font-size override.' },
    { name: 'color', type: "'primary' | 'secondary' | 'disabled' | 'placeholder' | 'accent' | 'inherit'", defaultValue: "'secondary'", description: 'Text color.' },
    { name: 'weight', type: "'normal' | 'medium' | 'semibold' | 'bold'", defaultValue: '—', description: 'Font-weight override.' },
  ],
  states: [
    {
      state: 'default',
      behavior: 'One <time> element with an ISO datetime and text from the chosen format.',
    },
    { state: 'hover', behavior: 'Not applicable: there is no hover card in v1; the full instant is the title/datetime value.' },
    { state: 'active', behavior: 'Not applicable.' },
    { state: 'focus-visible', behavior: 'Not applicable: no tab stop.' },
    { state: 'disabled', behavior: 'Not applicable; use color="disabled" to de-emphasize.' },
    { state: 'loading', behavior: 'Not applicable: formatting is synchronous.' },
    { state: 'readonly', behavior: 'Always read-only.' },
    { state: 'error', behavior: 'Invalid values render "Invalid date" and data-invalid instead of throwing.' },
    { state: 'empty', behavior: 'An empty string parses as invalid; render nothing upstream if the value may be absent.' },
  ],
  a11y: [
    {
      criterion: 'Machine-readable time (HTML)',
      implementation: 'The <time> datetime attribute carries the full ISO 8601 instant regardless of the visible format.',
    },
    {
      criterion: 'Relative text clarity',
      implementation:
        'relative formats read as phrases ("2 hours ago"); absolute formats are used when precision matters or the item is old.',
    },
    {
      criterion: 'Hydration stability',
      implementation:
        'Relative and auto formats render an absolute UTC date before mount, then switch on the client, avoiding server/client mismatch.',
    },
    { criterion: 'Tabular figures', implementation: 'tabular-nums keeps numeric timestamps steady while scanning.' },
  ],
  theming: [
    { hook: '.kynthos-timestamp / [data-format] / [data-type] / [data-color] / [data-invalid]', description: 'Stable class and reflected props.' },
    { hook: '--kynthos-ink family', description: 'Text colors resolve to semantic ink tokens.' },
  ],
  related: ['timer', 'metadata-list', 'item'],
};

export default doc;
