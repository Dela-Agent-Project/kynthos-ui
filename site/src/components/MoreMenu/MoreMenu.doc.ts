import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'more-menu',
  name: 'MoreMenu',
  title: 'More menu',
  summary:
    'An icon-only overflow trigger with an action menu, for table rows, card corners and toolbar ends. Menu behavior comes from DropdownMenu: arrow keys, Home/End, typeahead, disabled rows, Escape, and focus return.',
  category: 'controls',
  status: 'new',
  batch: 16,
  props: [
    {
      name: 'items',
      type: 'MoreMenuEntry[]',
      defaultValue: '—',
      description:
        'Action rows plus separators and group labels. Action rows carry id, label, optional icon, and either onSelect or href.',
    },
    {
      name: 'label',
      type: 'string',
      defaultValue: "'More options'",
      description: 'Accessible name of the icon trigger. Name the object, not the pattern: "Order actions" beats "More options" in repeated rows.',
    },
    {
      name: 'variant / size',
      type: 'button variant / "sm" | "md" | "lg"',
      defaultValue: "'ghost' / 'md'",
      description: 'Trigger appearance. Sizes map to icon-sm, icon-md and icon-lg button sizes.',
    },
    {
      name: 'icon',
      type: 'ReactNode',
      defaultValue: 'three-dot glyph',
      description: 'Replaces the default three-dot icon.',
    },
    {
      name: 'isDisabled',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Disables the trigger; the menu cannot open.',
    },
    {
      name: 'placement / alignment',
      type: "'above' | 'below' | 'start' | 'end' / 'start' | 'center' | 'end'",
      defaultValue: "'below' / 'start'",
      description: 'Anchoring of the menu. Overflow menus at the end of a row usually want alignment="end".',
    },
    {
      name: 'open / onOpenChange',
      type: 'boolean / (open: boolean) => void',
      defaultValue: 'uncontrolled',
      description: 'Controlled open state, forwarded to DropdownMenu.',
    },
    {
      name: 'Row · onSelect / href / isDisabled / variant',
      type: 'handler / string / boolean / "default" | "danger"',
      defaultValue: '—',
      description:
        'Actions run onSelect and close the menu; href rows render as links. Disabled rows stay announced but do nothing. danger styles the row in the danger vocabulary.',
    },
  ],
  states: [
    { state: 'default', behavior: 'Ghost icon button; the menu is not mounted.' },
    { state: 'open', behavior: 'Anchored menu with a raised surface; the trigger keeps its label.' },
    { state: 'hover / keyboard highlight', behavior: 'Rows share one highlight style with a 2px accent outline.' },
    { state: 'disabled trigger', behavior: 'Muted trigger that cannot open the menu.' },
    { state: 'disabled row', behavior: 'Announced as disabled, skipped by arrow keys, and selects nothing.' },
    { state: 'danger row', behavior: 'Danger ink and tint for irreversible actions.' },
  ],
  a11y: [
    {
      criterion: 'Menu button (WCAG 4.1.2)',
      implementation:
        'The trigger exposes aria-haspopup="menu" and aria-expanded through DropdownMenu; the menu is a labelled role="menu".',
    },
    {
      criterion: 'Keyboard operation (WCAG 2.1.1)',
      implementation:
        'Arrow keys, Home/End and typeahead move the highlight; Enter or Space selects; Escape closes and returns focus.',
    },
    {
      criterion: 'Named trigger (WCAG 4.1.2)',
      implementation: 'label is required in practice for an icon-only trigger; each repeated menu should name its object.',
    },
  ],
  theming: [
    { hook: '.kynthos-more-menu', description: 'Trigger button class alongside the shared kynthos-button styles.' },
    { hook: '[data-highlighted] on rows', description: 'Shared menu highlight fill and outline from DropdownMenu.' },
  ],
  related: ['dropdown-menu', 'toolbar', 'overflow-list'],
};

export default doc;
