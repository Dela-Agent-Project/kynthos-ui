import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'typeahead',
  name: 'Typeahead',
  title: 'Typeahead',
  summary:
    'A searchable single-select input. Results come from a SearchSource that may be synchronous or asynchronous, are debounced, and open under the field in a listbox while focus stays in the input.',
  category: 'forms',
  status: 'new',
  batch: 11,
  props: [
    {
      name: 'label',
      type: 'ReactNode',
      defaultValue: '—',
      description: 'Required label, rendered and linked with aria-labelledby.',
    },
    {
      name: 'searchSource',
      type: '{ search(query); bootstrap(); cancel?() }',
      defaultValue: '—',
      description:
        'Data source. search(query) returns the matches for a query, bootstrap() the list shown on focus, and cancel() aborts the previous request. Both may return a value or a promise.',
    },
    {
      name: 'value',
      type: 'T | null',
      defaultValue: '—',
      description: 'Selected item, or null. The item shows in the input while the field is not being edited.',
    },
    {
      name: 'onChange',
      type: '(item: T | null) => void',
      defaultValue: '—',
      description: 'Called when an item is picked, and with null from the clear button.',
    },
    {
      name: 'hasEntriesOnFocus',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Shows bootstrap() results as soon as the field opens, before any query. minQueryLength still governs typed searches.',
    },
    {
      name: 'hasClear',
      type: 'boolean',
      defaultValue: 'true',
      description:
        'Shows a clear button while a value is set. Clearing reports null, closes the menu and returns focus to the input.',
    },
    {
      name: 'minQueryLength / debounceMs',
      type: 'number',
      defaultValue: '1 / 150',
      description:
        'Queries shorter than minQueryLength do not run. debounceMs delays the request; set 0 for synchronous sources.',
    },
    {
      name: 'maxMenuItems',
      type: 'number',
      defaultValue: '10',
      description: 'Maximum number of result rows kept in the menu.',
    },
    {
      name: 'status',
      type: "{ type: 'error' | 'warning' | 'success'; message?: ReactNode }",
      defaultValue: '—',
      description:
        'Validation status. Errors set aria-invalid and render with role="alert"; warnings and successes use role="status".',
    },
    {
      name: 'renderItem',
      type: '(item: T) => ReactNode',
      defaultValue: '—',
      description: 'Custom row content; the default renders item.label.',
    },
    {
      name: 'emptySearchText',
      type: 'ReactNode',
      defaultValue: "'No results found'",
      description: 'Shown when the search settles with no matches. Pass an empty string to render nothing.',
    },
    {
      name: 'startIcon',
      type: 'ReactNode',
      defaultValue: 'search icon',
      description: 'Leading decoration; defaults to a magnifier. Decorative, hidden from assistive technology.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      defaultValue: "'md'",
      description: 'Control height 28/32/40px, shared with Input and Button.',
    },
    {
      name: 'isDisabled',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Blocks opening and typing. Unlike astryx, the field is really disabled (not aria-disabled), so it leaves the tab order; disabledMessage becomes the title.',
    },
    {
      name: 'description / isLabelHidden / isRequired / isOptional',
      type: 'standard field props',
      defaultValue: '—',
      description: 'Helper text and field labelling, same contract as NumberInput and Tokenizer.',
    },
    {
      name: 'onChangeQuery / onOpenChange',
      type: 'callbacks',
      defaultValue: '—',
      description: 'Observe query text changes and menu open state without controlling them.',
    },
    {
      name: 'width / id',
      type: 'number | string / string',
      defaultValue: '—',
      description: 'Whole-field width and the native input id; the id defaults to a generated value.',
    },
  ],
  states: [
    { state: 'default', behavior: 'Field surface, line-control border, magnifier at the start and the selected label at rest.' },
    { state: 'hover', behavior: 'Border strengthens to ink-3; an invalid field strengthens to danger-ink.' },
    { state: 'focus-visible', behavior: 'The field paints a 2px accent ring; the menu opens and focus stays in the input.' },
    { state: 'loading', behavior: 'A spinner replaces the clear button while a search is in flight; the field is not aria-busy because the query can still change.' },
    { state: 'disabled', behavior: 'Inset surface, weaker border, real disabled input and a title from disabledMessage.' },
    { state: 'error', behavior: 'danger-ink border, invalid shadow, aria-invalid and an alert message.' },
    { state: 'empty', behavior: 'An empty search shows emptySearchText; while busy the empty text is suppressed.' },
    { state: 'readonly', behavior: 'Not implemented in v1; use isDisabled or render the selected label as static text.' },
    { state: 'reduced motion', behavior: 'Color transitions collapse; the busy spinner keeps its rotation because it conveys progress.' },
  ],
  a11y: [
    {
      criterion: 'Combobox pattern (WCAG 4.1.2)',
      implementation:
        'The input is role="combobox" with aria-expanded, aria-controls and aria-autocomplete="list"; options are role="option" inside a listbox, and aria-activedescendant names the highlighted row.',
    },
    {
      criterion: 'Keyboard (WCAG 2.1.1)',
      implementation:
        'ArrowDown/ArrowUp move the highlight (Down also opens), Enter selects, Escape closes and restores the selected label, Tab closes without selecting.',
    },
    {
      criterion: 'Status messages (WCAG 4.1.3)',
      implementation:
        'Selections and clears are announced through a polite live region; validation messages use alert/status roles.',
    },
    {
      criterion: 'Contrast (WCAG 1.4.3, 1.4.11)',
      implementation: 'Text uses ink tokens, borders use line-control, and the accent ring is 2px.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-typeahead / -control / -popup / -option / -empty-state',
      description:
        'Stable class names; data-size, data-invalid, data-disabled and per-row data-active/data-disabled reflect state.',
    },
    {
      hook: 'popup width',
      description: 'The popup matches the trigger width through the Radix popover trigger-width variable.',
    },
  ],
  related: ['select', 'tokenizer', 'multi-selector'],
};

export default doc;
