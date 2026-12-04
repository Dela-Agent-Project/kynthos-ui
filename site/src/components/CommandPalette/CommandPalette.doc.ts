import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'command-palette',
  name: 'CommandPalette',
  title: 'Command palette',
  summary:
    'A modal command launcher: one search field, grouped results and full keyboard control. It follows the combobox + listbox pattern, closes on Escape or a chosen command, and keeps the search query out of the URL and page state.',
  category: 'overlays',
  status: 'new',
  batch: 15,
  props: [
    {
      name: 'open',
      type: 'boolean',
      defaultValue: '—',
      description: 'Controlled open state.',
    },
    {
      name: 'onOpenChange',
      type: '(open: boolean) => void',
      defaultValue: '—',
      description: 'Reports Escape, an outside click and a chosen command.',
    },
    {
      name: 'items',
      type: 'CommandPaletteItem[]',
      defaultValue: '—',
      description:
        'All commands. Each item has id, label, optional description, group, icon, shortcut, keywords, isDisabled and onSelect.',
    },
    {
      name: 'onSelect',
      type: '(item: CommandPaletteItem) => void',
      defaultValue: '—',
      description:
        'Called after the item’s own onSelect, before the palette closes. Put navigation or async work here.',
    },
    {
      name: 'label',
      type: 'string',
      defaultValue: "'Command palette'",
      description: 'Names the dialog, the input and the listbox.',
    },
    {
      name: 'placeholder / emptyText',
      type: 'string / string',
      defaultValue: "'Type a command or search…' / 'No results'",
      description: 'Search placeholder and the message shown when nothing matches.',
    },
    {
      name: 'filter',
      type: '(item, query) => boolean',
      defaultValue: 'case-insensitive label/description/keywords match',
      description: 'Replaces the built-in matcher; the empty query always shows every item.',
    },
    {
      name: 'footer',
      type: 'ReactNode',
      defaultValue: 'keyboard hints',
      description: 'Replaces the default arrow/Enter/Escape hint row.',
    },
    {
      name: 'width / maxHeight',
      type: 'number | string',
      defaultValue: '640 / 480',
      description:
        'Panel width and results height. Both are clamped to the viewport: width is min(width, 100vw - 32px) and height is min(maxHeight, 100dvh - 32px), so at 375px the default 640px panel becomes 343px wide and the results region scrolls inside the panel.',
    },
    {
      name: 'items[].isDisabled',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Visible but skipped by arrow keys and never executed; announced with aria-disabled.',
    },
    {
      name: 'items[].group',
      type: 'string',
      defaultValue: '—',
      description: 'Results with the same group name render under one heading.',
    },
  ],
  states: [
    { state: 'default', behavior: 'Centered dialog near the top of the viewport with the search field focused and all items listed.' },
    { state: 'query', behavior: 'Typing filters immediately by label, description and keywords; the first enabled result is highlighted.' },
    { state: 'hover', behavior: 'Pointing at a row moves the highlight; the highlight fill is shared with keyboard navigation.' },
    { state: 'focus-visible', behavior: 'Focus stays in the search field; the active option is exposed through aria-activedescendant.' },
    { state: 'disabled item', behavior: 'Muted, aria-disabled, skipped by arrow keys and ignored on click.' },
    { state: 'empty', behavior: 'When nothing matches, a role="status" message replaces the listbox and the input drops aria-activedescendant.' },
    { state: 'closed', behavior: 'Escape, an outside click or running a command closes the dialog and resets the query.' },
    { state: 'reduced motion', behavior: 'The dialog has no entrance animation; only color transitions exist.' },
  ],
  a11y: [
    {
      criterion: 'Combobox pattern (WCAG 4.1.2)',
      implementation:
        'The input is role="combobox" with aria-expanded, aria-controls and aria-activedescendant pointing at the highlighted option.',
    },
    {
      criterion: 'Listbox options (WCAG 4.1.2)',
      implementation:
        'Results are role="listbox"/role="option"; the highlighted option carries aria-selected and disabled options carry aria-disabled.',
    },
    {
      criterion: 'Keyboard access (WCAG 2.1.1)',
      implementation:
        'ArrowDown/ArrowUp move with wrap and skip disabled items, Enter runs the highlighted item, Escape closes through the dialog.',
    },
    {
      criterion: 'Focus management (WCAG 2.4.3)',
      implementation:
        'Opening focuses the search field; choosing a row keeps focus in the field until the dialog closes. DialogContent records the element that was focused when the palette opened and returns focus to it after Escape or after a command runs; the panel also carries aria-modal="true".',
    },
    {
      criterion: 'Status messages (WCAG 4.1.3)',
      implementation: 'The empty state renders with role="status" so screen readers hear that no command matched.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-command-palette',
      description: 'Dialog surface, width, padding and border.',
    },
    {
      hook: '[data-slot="command-palette-option"] / [data-active] / [data-disabled]',
      description: 'Row fill for the highlight and disabled states.',
    },
    {
      hook: '[data-slot="command-palette-footer"]',
      description: 'Hint row typography and border.',
    },
  ],
  related: ['dialog', 'dropdown-menu', 'kbd'],
};

export default doc;
