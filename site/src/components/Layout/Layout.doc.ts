import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'layout',
  name: 'Layout',
  title: 'Layout',
  summary:
    'A five-slot page skeleton: header, start panel, content, end panel, and footer. It handles the flex plumbing, optional dividers, content width, and padding so product pages do not re-implement the same nested containers. The layout itself is presentational; landmarks and headings belong to the content you place inside it.',
  category: 'layout',
  status: 'new',
  batch: 20,
  props: [
    {
      name: 'header / footer',
      type: 'ReactNode',
      description: 'Full-width top and bottom slots, kept outside the horizontal body row.',
    },
    {
      name: 'start / end',
      type: 'ReactNode',
      description:
        'Shrink-to-fit side panels around the content. start is the inline-start side and end is the inline-end side, so both follow writing direction.',
    },
    {
      name: 'content',
      type: 'ReactNode',
      description: 'Main slot. children is an alias; content wins when both are provided.',
    },
    {
      name: 'children',
      type: 'ReactNode',
      description: 'Alias for content. Use whichever reads better at the call site.',
    },
    {
      name: 'height',
      type: "'fill' | 'auto'",
      defaultValue: "'fill'",
      description:
        'fill stretches the layout to the parent height (h-full plus min-h-0); auto grows with content.',
    },
    {
      name: 'contentWidth',
      type: 'number | string',
      description:
        'Maximum content width. Numbers are pixels; strings pass through. When set, the content box is full width and centered.',
    },
    {
      name: 'padding',
      type: '0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10',
      defaultValue: '0',
      description: 'Padding on the content slot, applied outside the max-width box so the gap survives centering.',
    },
    {
      name: 'defaultHasDividers',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Draws border-line between adjacent slots: header bottom, start end, end start, footer top. Only rendered slots receive a divider.',
    },
    {
      name: 'LayoutHeader / LayoutContent / LayoutFooter / LayoutPanel',
      type: 'component',
      description:
        'Optional wrappers for manual composition when the slot API is too rigid. Each keeps the same data-slot contract.',
    },
    {
      name: '...rest / className',
      type: "React.ComponentProps<'div'>",
      description: 'Other div attributes pass to the root; className merges with the flex classes.',
    },
  ],
  states: [
    { state: 'all slots', behavior: 'Header, start, content, end and footer render in reading order with no extra wrappers between them.' },
    { state: 'partial slots', behavior: 'Omitted slots produce no empty containers; content always remains the flexible middle region.' },
    { state: 'fill', behavior: 'The root takes the parent height and content can scroll inside; the parent must have a bounded height.' },
    { state: 'auto', behavior: 'The root grows with content, suitable for documents and settings pages inside a scrolling main.' },
    { state: 'contentWidth', behavior: 'The inner content box is capped and centered, while padding stays on the outer slot.' },
    { state: 'dividers', behavior: 'Borders appear only where two rendered slots meet.' },
  ],
  a11y: [
    {
      criterion: 'Reading order (WCAG 1.3.2)',
      implementation:
        'Slots are emitted in visual reading order: header, start, content, end, footer. Side panels therefore precede the main content in DOM order, matching their inline-start placement.',
    },
    {
      criterion: 'Landmarks (WCAG 1.3.1)',
      implementation:
        'Layout adds no landmark roles. Put header, nav, main or aside elements inside the slots so each page chooses its own landmark structure.',
    },
    {
      criterion: 'Reflow (WCAG 1.4.10)',
      implementation:
        'Slots are flex children with min-w-0, so content can shrink instead of forcing horizontal page scroll. Use ScrollableArea inside a slot when its own content must scroll.',
    },
  ],
  theming: [
    { hook: '.kynthos-layout', description: 'Root flex column and height behavior.' },
    { hook: '.kynthos-layout-header / -content / -footer / -panel', description: 'Manual composition wrappers.' },
    { hook: '[data-slot^="layout-"]', description: 'Stable slot hooks for dividers and consumer styling.' },
    { hook: '[data-height]', description: 'fill or auto layout hook.' },
  ],
  related: ['app-shell', 'section', 'stack', 'scrollable-area'],
};

export default doc;
