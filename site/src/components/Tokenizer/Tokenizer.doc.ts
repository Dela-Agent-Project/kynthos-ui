import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'tokenizer',
  name: 'Tokenizer',
  title: 'Tokenizer',
  summary:
    'A multi-value search input: query a source, pick results as removable chips, and optionally create new entries from free text. The combobox keeps focus while a listbox menu shows matches; selections are announced through a polite live region.',
  category: 'forms',
  status: 'new',
  batch: 10,
  props: [
    {
      name: 'label',
      type: 'ReactNode',
      defaultValue: '—',
      description:
        'Required label text and the accessible name of the combobox. isLabelHidden hides it visually only.',
    },
    {
      name: 'searchSource',
      type: 'TokenizerSearchSource<T>',
      defaultValue: '—',
      description:
        'Object with search(query), bootstrap() and an optional cancel(). search and bootstrap may return an array or a Promise; cancel is called when a newer query supersedes the previous one or the menu closes.',
    },
    {
      name: 'value',
      type: 'T[]',
      defaultValue: '—',
      description:
        'Selected items. Each item needs a stable id and a label; disabled results are skipped. Already selected ids are filtered out of the menu.',
    },
    {
      name: 'onChange',
      type: '(items: T[], change: TokenizerChange<T>) => void',
      defaultValue: '—',
      description:
        'Called when an item is added, created or removed. The change argument names the affected item and the kind. Clear-all reports a remove for the last remaining item, mirroring astryx.',
    },
    {
      name: 'hasCreate',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Adds a "Create …" row for typed text that matches no existing option and no selected label. The created item is { id: "create:<text>", label: "<text>" } with change type "create".',
    },
    {
      name: 'maxEntries',
      type: 'number',
      defaultValue: '—',
      description:
        'Selection cap. When reached the input switches to read-only, keeps focus and closes the menu; chips can still be removed to make room.',
    },
    {
      name: 'hasClear',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Shows a clear-all button while at least one token exists.',
    },
    {
      name: 'hasEntriesOnFocus',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Calls bootstrap() and opens the menu when the input receives focus, before any typing.',
    },
    {
      name: 'minQueryLength',
      type: 'number',
      defaultValue: '1',
      description:
        'Shortest query that triggers search(). Non-empty queries shorter than this show nothing unless hasCreate is on, which derives the create row from the text itself.',
    },
    {
      name: 'debounceMs',
      type: 'number',
      defaultValue: '150',
      description: 'Delay before a query reaches the source. Set 0 for synchronous arrays.',
    },
    {
      name: 'maxMenuItems',
      type: 'number',
      defaultValue: '10',
      description: 'Result cap before the create row is appended.',
    },
    {
      name: 'emptySearchText',
      type: 'ReactNode',
      defaultValue: "'No results found'",
      description: 'Content shown when the current query has no matches and no create row.',
    },
    {
      name: 'renderItem / renderToken',
      type: '(item: T) => ReactNode, (item: T, onRemove: () => void) => ReactNode',
      defaultValue: '—',
      description:
        'Replace the default result label or the default chip. renderToken receives the removal callback so custom chips stay removable.',
    },
    {
      name: 'startIcon / endContent',
      type: 'ReactNode',
      defaultValue: '—',
      description:
        'Content at the start of the input row and at its end. endContent sits after the input, before the clear button.',
    },
    {
      name: 'status',
      type: "{ type: 'error' | 'warning' | 'success'; message?: ReactNode }",
      defaultValue: '—',
      description: 'Validation status; error sets aria-invalid on the combobox and on the control.',
    },
    {
      name: 'description',
      type: 'ReactNode',
      defaultValue: '—',
      description: 'Helper text under the label; joins aria-describedby.',
    },
    {
      name: 'isRequired / isOptional',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Required adds aria-required and an asterisk; optional shows an "Optional" tag. No native required attribute is used.',
    },
    {
      name: 'isDisabled',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Blocks search, removal and clearing; chips stay visible. disabledMessage becomes the control title.',
    },
    {
      name: 'htmlName',
      type: 'string',
      defaultValue: '—',
      description: 'When set, renders one hidden input per selected id for form submission.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      defaultValue: "'md'",
      description: 'Minimum control height and chip/input text size.',
    },
    {
      name: 'hasAutoFocus',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Focuses the combobox input on mount.',
    },
    {
      name: 'onChangeQuery',
      type: '(query: string) => void',
      defaultValue: '—',
      description: 'Fired whenever the query text changes, before debounced search runs.',
    },
    {
      name: 'width',
      type: 'number | string',
      defaultValue: '—',
      description:
        'Width of the whole field. Numbers are pixels and also set the menu width; strings are used as-is.',
    },
  ],
  states: [
    {
      state: 'default',
      behavior: 'Field-background control with line-control border and wrapping chips; placeholder shows only while empty.',
    },
    { state: 'hover', behavior: 'Border strengthens to ink-3; chip remove buttons gain a hover background.' },
    { state: 'active', behavior: 'Choosing an option adds a chip immediately; no separate pressed skin.' },
    {
      state: 'focus-visible',
      behavior:
        'The control box shows a 2px accent ring via focus-within while the keyboard focus stays in the combobox input.',
    },
    {
      state: 'disabled',
      behavior:
        'Inset background and weaker border; the input is read-only and disabled, chip removal is blocked, and labels stay readable instead of being dimmed. disabledMessage is exposed as a title.',
    },
    {
      state: 'loading',
      behavior:
        'A spinner appears in the control while a query is in flight; aria-busy is not set because the field stays editable.',
    },
    {
      state: 'readonly',
      behavior: 'Not applicable: selections are edited or the field is disabled.',
    },
    {
      state: 'error',
      behavior: 'status error colors the border danger-ink, sets aria-invalid and announces the message.',
    },
    {
      state: 'empty',
      behavior: 'No tokens shows the placeholder; a query with no matches shows emptySearchText in the menu.',
    },
    {
      state: 'limit reached',
      behavior:
        'At maxEntries the input stays in place as read-only, keeps focus and the menu closes; the chips and their remove buttons remain, so removing one restores typing.',
    },
  ],
  a11y: [
    {
      criterion: 'Combobox pattern (WCAG 4.1.2)',
      implementation:
        'The input is role="combobox" with aria-expanded, aria-controls and aria-autocomplete="list". Focus stays in the input and aria-activedescendant points at the active option.',
    },
    {
      criterion: 'Listbox options (WCAG 4.1.2)',
      implementation:
        'Results render as role="option" inside a labelled role="listbox"; disabled options expose aria-disabled and are skipped by selection.',
    },
    {
      criterion: 'Announcements (WCAG 4.1.3)',
      implementation:
        'Adds, removes and clear-all write to a visually hidden role="status" aria-live="polite" region.',
    },
    {
      criterion: 'Keyboard (WCAG 2.1.1)',
      implementation:
        'ArrowDown/ArrowUp move the active option, Enter selects it, Escape closes the menu, Backspace on an empty query removes the last token, and Tab closes the menu.',
    },
    {
      criterion: 'Labelling (WCAG 1.3.1)',
      implementation:
        'The label is a real <label htmlFor> tied to the combobox; the listbox is named from the label when it is a string.',
    },
    {
      criterion: 'Target size (WCAG 2.5.8)',
      implementation:
        'Chip remove buttons are 16px with the chip padding extending the hit area; the clear button is 24px.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-tokenizer / .kynthos-tokenizer-control / .kynthos-tokenizer-input / .kynthos-tokenizer-token / .kynthos-tokenizer-menu',
      description:
        'Stable class names; data-size, data-invalid and data-disabled reflect the field, and options use data-active / data-disabled.',
    },
    {
      hook: 'menu surface',
      description: 'The popup uses the shared surface, line, radius and overlay shadow tokens.',
    },
  ],
  related: ['select', 'input', 'field', 'badge'],
};

export default doc;
