import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'multi-selector',
  name: 'MultiSelector',
  title: 'Multi selector',
  summary:
    'A checkbox dropdown for choosing several values from a finite list. The trigger summarizes the selection as a count, labels or badges; the panel can search, select all and clear.',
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
      name: 'options',
      type: '(string | { value; label; disabled? })[]',
      defaultValue: '—',
      description:
        'The selectable list. Strings are shorthand for an option whose label equals its value.',
    },
    {
      name: 'value',
      type: 'string[]',
      defaultValue: '—',
      description: 'Selected values, controlled. Order is the order in which values were added.',
    },
    {
      name: 'onChange',
      type: '(value: string[]) => void',
      defaultValue: '—',
      description: 'Called with the complete next selection for toggles, select-all and clear.',
    },
    {
      name: 'triggerDisplay',
      type: "'count' | 'labels' | 'badges'",
      defaultValue: "'count'",
      description:
        'count shows "N selected" (or the single label), labels joins every label, badges shows chips with a +N overflow.',
    },
    {
      name: 'maxBadges',
      type: 'number',
      defaultValue: '3',
      description: 'Badge cap in badges mode before the +N counter.',
    },
    {
      name: 'hasSelectAll',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Shows a select-all row above the options. It selects every enabled option, or deselects them when all are already selected; hidden while searching.',
    },
    {
      name: 'hasSearch',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Adds a search field in the panel header with a magnifier and a clear button. Filtering is case-insensitive and matches anywhere in the label.',
    },
    {
      name: 'emptyText / emptySearchText',
      type: 'ReactNode',
      defaultValue: "'No options' / 'No results found'",
      description: 'Panel messages for an empty list and for a query without matches.',
    },
    {
      name: 'hasClear',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Shows a clear button in the trigger while values are selected; clearing reports [].',
    },
    {
      name: 'isDisabled / isReadOnly',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Disabled blocks opening and dims to the inset surface. Read-only keeps the value visible and focusable with aria-readonly but blocks opening. Disabled wins.',
    },
    {
      name: 'disabledMessage',
      type: 'string',
      defaultValue: '—',
      description: 'Reason for the disabled state, exposed as the trigger title.',
    },
    {
      name: 'status',
      type: "{ type: 'error' | 'warning' | 'success'; message?: ReactNode }",
      defaultValue: '—',
      description: 'Message below the trigger; errors set aria-invalid and use role="alert".',
    },
    {
      name: 'htmlName',
      type: 'string',
      defaultValue: '—',
      description: 'Renders one hidden input per selected value, like a native multiple select.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      defaultValue: "'md'",
      description: 'Trigger height 28/32/40px, shared with Input and Select.',
    },
    {
      name: 'description / isLabelHidden / isRequired / isOptional / width / id',
      type: 'standard field props',
      defaultValue: '—',
      description: 'Same field contract as the other form controls.',
    },
  ],
  states: [
    { state: 'default', behavior: 'Field surface, line-control border, chevron at the end, summary text at the start.' },
    { state: 'open', behavior: 'Chevron rotates 180deg; the panel lists options with a decorative checkbox indicator per row.' },
    { state: 'hover', behavior: 'Trigger border strengthens; option rows use the hover surface.' },
    { state: 'focus-visible', behavior: 'Trigger and option rows draw a 2px accent ring, inset on rows so neighbours do not overlap.' },
    { state: 'active', behavior: 'A row press toggles immediately and keeps the panel open for further picks.' },
    { state: 'disabled', behavior: 'Inset trigger, weaker border, no panel; title carries disabledMessage.' },
    { state: 'readonly', behavior: 'Inset trigger, value visible, aria-readonly; pointer and keyboard cannot open the panel.' },
    { state: 'error', behavior: 'danger-ink border with invalid shadow and aria-invalid; the message is an alert.' },
    { state: 'empty', behavior: 'emptyText for an empty list, emptySearchText for a query without matches.' },
    { state: 'reduced motion', behavior: 'Chevron rotation and color transitions collapse; no essential motion is lost.' },
  ],
  a11y: [
    {
      criterion: 'Combobox + multi-select listbox (WCAG 4.1.2)',
      implementation:
        'The trigger is role="combobox" with aria-haspopup="listbox" and aria-expanded; the panel is a listbox with aria-multiselectable, and every row is role="option" with aria-selected. The Select all row is the first option, so arrow keys enter the option list from it instead of skipping it.',
    },
    {
      criterion: 'Keyboard (WCAG 2.1.1)',
      implementation:
        'With search, typing filters and ArrowDown enters the list; ArrowUp/Down cycle rows, Home/End jump, Enter/Space toggle, Escape closes and returns focus to the trigger.',
    },
    {
      criterion: 'Announcements (WCAG 4.1.3)',
      implementation:
        'Every change announces the option and the new count through a polite live region.',
    },
    {
      criterion: 'Form submission',
      implementation: 'htmlName renders one hidden input per value so native forms receive the set.',
    },
    {
      criterion: 'Contrast (WCAG 1.4.11)',
      implementation: 'The indicator ring uses line-control and the checked fill uses accent with on-accent glyphs.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-multi-selector / -trigger / -popup / -option / -empty-state',
      description: 'Stable class names; data-size, data-invalid, data-disabled, data-readonly and per-row data-active/data-selected.',
    },
  ],
  related: ['select', 'checkbox-list', 'tokenizer'],
};

export default doc;
