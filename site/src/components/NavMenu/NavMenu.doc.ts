import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'nav-menu',
  name: 'NavMenu',
  title: 'Navigation menu',
  summary:
    'A menu trigger for navigation headings: workspace, account and product switchers. The trigger is a small chevron button; rows are NavMenuItem entries with icons, descriptions, links and a current marker.',
  category: 'layout',
  status: 'new',
  batch: 16,
  props: [
    {
      name: 'label',
      type: 'string',
      defaultValue: '—',
      description:
        'Accessible name for both the trigger and the menu, e.g. "Workspace menu". Required so repeated headers stay distinguishable.',
    },
    {
      name: 'trigger',
      type: 'ReactNode',
      defaultValue: 'chevron glyph',
      description: 'Trigger content. A string renders as a text button; any node replaces the chevron.',
    },
    {
      name: 'placement / alignment',
      type: "'above' | 'below' | 'start' | 'end' / 'start' | 'center' | 'end'",
      defaultValue: "'below' / 'start'",
      description: 'Anchoring of the menu relative to the trigger.',
    },
    {
      name: 'children',
      type: 'ReactNode',
      defaultValue: '—',
      description: 'NavMenuItem rows. Group them with DropdownMenu labels and separators when there are several sections.',
    },
    {
      name: 'NavMenuItem · label / description',
      type: 'string / string',
      defaultValue: '— / —',
      description: 'Primary row text and an optional second line that truncates.',
    },
    {
      name: 'NavMenuItem · icon / href / onClick',
      type: 'ReactNode / string / () => void',
      defaultValue: '—',
      description: 'Leading icon, link destination, or an action callback. href rows render as anchors.',
    },
    {
      name: 'NavMenuItem · isSelected / isDisabled',
      type: 'boolean / boolean',
      defaultValue: 'false / false',
      description:
        'isSelected writes aria-current="true" for the current workspace or account. Disabled rows stay announced and skip activation.',
    },
  ],
  states: [
    { state: 'default', behavior: 'Small chevron button beside a heading; the menu is not mounted.' },
    { state: 'open', behavior: 'Anchored one-column menu with a raised surface and at least 12rem width.' },
    { state: 'selected row', behavior: 'aria-current="true" plus data-selected for the current workspace; the marker is not color-only.' },
    { state: 'disabled row', behavior: 'Announced as disabled, skipped by arrow keys, and does nothing on selection.' },
    { state: 'hover / keyboard highlight', behavior: 'Shared menu highlight fill and accent outline.' },
    { state: 'Escape', behavior: 'Closes the menu and returns focus to the trigger.' },
  ],
  a11y: [
    {
      criterion: 'Menu button (WCAG 4.1.2)',
      implementation:
        'The trigger carries aria-haspopup and aria-expanded; the menu is a named role="menu" from label.',
    },
    {
      criterion: 'Keyboard model (WCAG 2.1.1)',
      implementation:
        'Arrow keys, Home/End, typeahead, Enter/Space and Escape follow the APG menu pattern through DropdownMenu.',
    },
    {
      criterion: 'Current item (WCAG 2.4.8)',
      implementation: 'NavMenuItem isSelected writes aria-current="true" on the row.',
    },
    {
      criterion: 'Named trigger (WCAG 4.1.2)',
      implementation:
        'A chevron-only trigger is named by label, never left unnamed. With a visible text trigger, label is rendered as sr-only text inside the button so the name contains the visible words (WCAG 2.5.3) instead of overriding them with aria-label.',
    },
  ],
  theming: [
    { hook: '.kynthos-nav-menu-trigger', description: 'Chevron button color and hover fill.' },
    { hook: '.kynthos-nav-menu / .kynthos-nav-menu-item', description: 'Menu minimum width and row layout for two-line entries.' },
  ],
  related: ['dropdown-menu', 'side-nav', 'top-nav'],
};

export default doc;
