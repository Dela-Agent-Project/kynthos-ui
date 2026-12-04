import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'power-search',
  name: 'PowerSearch',
  title: 'Power search',
  summary:
    'A structured query bar: type to pick a field, choose an operator, enter a value, and the filter becomes a removable token. Free text becomes a content filter when the config names a content field.',
  category: 'forms',
  status: 'new',
  batch: 22,
  props: [
    {
      name: 'config',
      type: 'PowerSearchConfig',
      description:
        'Fields and operators. Each operator declares its value type: empty, string, integer, float, enum, or enum_list in v1.',
    },
    { name: 'filters', type: 'PowerSearchFilter[]', description: 'Controlled active filters.' },
    {
      name: 'onChange',
      type: "(filters, changeType: 'add' | 'edit' | 'remove', index) => void",
      description: 'Reports the next filter list, the change kind, and the affected index (clear all uses -1).',
    },
    { name: 'label', type: 'string', defaultValue: "'Search'", description: 'Accessible name for the input.' },
    { name: 'isLabelHidden', type: 'boolean', defaultValue: 'true', description: 'Visually hides the label while keeping it accessible.' },
    { name: 'placeholder', type: 'string', defaultValue: "'Search...'", description: 'Shown while there are no filters.' },
    { name: 'hasAutoFocus', type: 'boolean', defaultValue: 'false', description: 'Focuses the input on mount.' },
    { name: 'hasClear', type: 'boolean', defaultValue: 'true', description: 'Shows a Clear control when filters exist.' },
    { name: 'isReadOnly / isDisabled', type: 'boolean', defaultValue: 'false', description: 'Read-only and disabled states; both stop editing.' },
    { name: 'disabledMessage', type: 'string', defaultValue: '—', description: 'Title text explaining why the control is disabled.' },
    { name: 'status', type: "{ type: 'warning' | 'error' | 'success'; message?: string }", defaultValue: '—', description: 'Validation message with a live status region.' },
    { name: 'startIcon', type: 'ReactNode', defaultValue: '—', description: 'Leading icon; defaults to a search glyph.' },
    { name: 'maxSearchResults', type: 'number', defaultValue: '10', description: 'Maximum field suggestions shown.' },
    { name: 'resultCount', type: 'number | string', defaultValue: '—', description: 'Display-only result count beside the clear control.' },
    { name: 'endContent', type: 'ReactNode', defaultValue: '—', description: 'Trailing controls in the bar.' },
    { name: 'size', type: "'sm' | 'md' | 'lg'", defaultValue: "'md'", description: 'Bar height and text size.' },
  ],
  states: [
    { state: 'default', behavior: 'A combobox input with the search glyph and any active filter tokens.' },
    { state: 'hover', behavior: 'Token remove buttons and Clear gain a hover surface.' },
    { state: 'active', behavior: 'Native button and input press feedback.' },
    {
      state: 'focus-visible',
      behavior: 'The control box shows a focus ring; the suggestion listbox is keyboard driven with arrows, Enter, and Escape.',
    },
    { state: 'disabled', behavior: 'The input is disabled and the bar is dimmed.' },
    { state: 'loading', behavior: 'Not applicable; show query progress through status or resultCount.' },
    { state: 'readonly', behavior: 'The bar is dimmed and editing is blocked while filters stay readable.' },
    { state: 'error', behavior: 'status.type="error" marks the bar invalid and announces the message.' },
    { state: 'empty', behavior: 'No filters shows the placeholder and the full field list on focus.' },
  ],
  a11y: [
    {
      criterion: 'Combobox pattern (ARIA)',
      implementation:
        'The input is role="combobox" with aria-expanded, aria-controls, and aria-activedescendant; options are role="option".',
    },
    {
      criterion: 'Named tokens',
      implementation: 'Each remove button is named "Remove filter <field operator value>".',
    },
    {
      criterion: 'Keyboard-only editing (WCAG 2.1.1)',
      implementation:
        'Arrows move suggestions, Enter selects or saves, Escape closes, and Backspace on an empty input removes the last filter.',
    },
    {
      criterion: 'Status announcements (WCAG 4.1.3)',
      implementation: 'Validation messages render in a role=status region.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-power-search / [data-disabled] / [data-readonly] / .kynthos-power-search-token',
      description: 'Stable classes on the bar and tokens.',
    },
    {
      hook: '--kynthos-field / --kynthos-line-control / --kynthos-accent-tint',
      description: 'Bar and token surfaces use field and semantic tokens.',
    },
  ],
  related: ['typeahead', 'token', 'table'],
};

export default doc;
