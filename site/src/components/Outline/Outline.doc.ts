import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'outline',
  name: 'Outline',
  title: 'Outline',
  summary:
    'A table of contents for one page: heading anchors with a sliding accent indicator and, when uncontrolled, scroll-spy that marks the heading currently at the reading position.',
  category: 'layout',
  status: 'new',
  batch: 22,
  props: [
    {
      name: 'items',
      type: 'OutlineItem[]',
      description: 'Ordered headings: { id, label, level }. id must match the target heading element.',
    },
    {
      name: 'activeId',
      type: 'string',
      defaultValue: '—',
      description: 'Controlled current item; providing it turns off the built-in scroll-spy.',
    },
    {
      name: 'onActiveIdChange',
      type: '(id: string) => void',
      defaultValue: '—',
      description: 'Called when scroll-spy or a link click changes the active item.',
    },
    {
      name: 'label',
      type: 'string',
      defaultValue: "'Table of contents'",
      description: 'Accessible name for the nav landmark; a caller aria-label wins.',
    },
    { name: 'density', type: "'default' | 'compact'", defaultValue: "'default'", description: 'Row spacing.' },
    {
      name: 'offset',
      type: 'number',
      defaultValue: '0',
      description: 'Height of a fixed header above the content; both the scroll landing and the activation line allow for it.',
    },
    {
      name: 'onNavigateStart / onNavigateEnd',
      type: '(id: string) => void',
      defaultValue: '—',
      description: 'Bound the programmatic scroll so an arrival effect can run on the target heading.',
    },
  ],
  states: [
    {
      state: 'default',
      behavior: 'Anchor list on a vertical track with the accent indicator at the first item.',
    },
    { state: 'hover', behavior: 'Inactive rows move from ink-2 to ink; the active row stays accent.' },
    { state: 'active', behavior: 'aria-current="location" and the accent color plus medium weight.' },
    {
      state: 'focus-visible',
      behavior: 'Native anchors show the browser or theme focus ring; Enter and Space follow the link.',
    },
    { state: 'disabled', behavior: 'Not applicable: omit the item instead.' },
    { state: 'loading', behavior: 'Not applicable: the outline is computed from headings.' },
    { state: 'readonly', behavior: 'Always read-only apart from navigation.' },
    { state: 'error', behavior: 'Not applicable.' },
    { state: 'empty', behavior: 'With no items the nav renders empty; do not render it for empty documents.' },
  ],
  a11y: [
    {
      criterion: 'Navigation landmark (ARIA)',
      implementation: 'Renders nav with an accessible label, so it can be jumped to from a screen reader landmark list.',
    },
    {
      criterion: 'Current location (ARIA)',
      implementation: 'The active anchor carries aria-current="location".',
    },
    {
      criterion: 'Scroll-spy does not steal focus',
      implementation: 'Scrolling changes only aria-current and color; focus stays wherever the user put it.',
    },
    {
      criterion: 'Reduced motion (WCAG 2.3.3)',
      implementation: 'The programmatic scroll switches to instant and the indicator transition is disabled under prefers-reduced-motion.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-outline / [data-density] / [data-slot="outline-indicator"]',
      description: 'Stable class, density reflection, and a dedicated indicator hook.',
    },
    { hook: '--kynthos-accent / --kynthos-line', description: 'Indicator and track colors come from tokens.' },
  ],
  related: ['side-nav', 'tabs', 'breadcrumbs'],
};

export default doc;
