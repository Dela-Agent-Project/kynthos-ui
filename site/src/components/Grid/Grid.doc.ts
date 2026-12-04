import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'grid',
  name: 'Grid',
  title: 'Grid',
  summary:
    'Two-dimensional CSS Grid. A number gives fixed tracks that never reflow; {minWidth, max, repeat} gives responsive tracks with a pixel floor and an optional column cap. GridSpan controls how one child spans columns or rows.',
  category: 'layout',
  status: 'new',
  batch: 8,
  props: [
    {
      name: 'columns',
      type: "number | { minWidth: number; max?: number; repeat?: 'fill' | 'fit' }",
      defaultValue: '1fr',
      description:
        'A number creates exactly N equal tracks at every width. An object reflows: minWidth is the per-track floor, repeat fill preserves empty tracks while fit collapses them, and max caps the column count.',
    },
    {
      name: 'gap / rowGap / columnGap',
      type: '0 | 0.5 | 1 | 1.5 | 2 | 3 | 4 | 5 | 6 | 8 | 10',
      defaultValue: '—',
      description: 'Row and column spacing. rowGap and columnGap override gap on their axis.',
    },
    {
      name: 'rowHeight',
      type: 'number',
      defaultValue: '—',
      description: 'Fixed row height in px (grid-auto-rows), e.g. for a uniform media shelf.',
    },
    {
      name: 'align',
      type: "'start' | 'center' | 'end' | 'stretch'",
      defaultValue: '—',
      description: 'align-items: vertical alignment of items inside their row.',
    },
    {
      name: 'justify',
      type: "'start' | 'center' | 'end' | 'stretch'",
      defaultValue: '—',
      description: 'justify-items: inline alignment of items inside their track.',
    },
    {
      name: 'width / height / maxWidth / minHeight',
      type: 'number | string',
      defaultValue: '—',
      description: 'Numbers become px; strings are used as-is. Applied as inline sizing.',
    },
    {
      name: 'className',
      type: 'string',
      defaultValue: '—',
      description: 'Merged last with cn. Column templates are inline by design; use the columns prop for layout.',
    },
  ],
  states: [
    {
      state: 'default',
      behavior: 'A grid container. With no columns prop it is a single 1fr track.',
    },
    { state: 'hover', behavior: 'Not applicable: the container paints nothing and has no pointer behavior.' },
    { state: 'active', behavior: 'Not applicable: the container is not interactive.' },
    { state: 'focus-visible', behavior: 'Not applicable: it adds no tab stop.' },
    { state: 'disabled', behavior: 'Not applicable: layout has no disabled concept.' },
    { state: 'loading', behavior: 'Not applicable: async state belongs to the items, e.g. Skeleton cards.' },
    { state: 'readonly', behavior: 'Not applicable: no input behavior.' },
    { state: 'error', behavior: 'Not applicable: validation belongs to the content.' },
    {
      state: 'empty',
      behavior:
        'Empty tracks remain visible when repeat="fill"; repeat="fit" collapses them. The container itself paints nothing.',
    },
  ],
  a11y: [
    {
      criterion: 'Reading order (WCAG 1.3.2)',
      implementation:
        'DOM order is the reading order. Do not reorder meaningful content with explicit grid placement; GridSpan only makes an item wider or taller.',
    },
    {
      criterion: 'Reflow (WCAG 1.4.10)',
      implementation:
        'Responsive columns use minmax with a min(100%, …) floor, so a single column shrinks instead of overflowing at 320px.',
    },
    {
      criterion: 'Semantics (WCAG 1.3.1)',
      implementation: 'The root is a plain div; callers add list or region semantics when the content needs them.',
    },
    {
      criterion: 'Keyboard (WCAG 2.1.1)',
      implementation: 'The grid adds no tab stops; focus follows its children in DOM order.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-grid / [data-columns]',
      description: 'Stable class and reflected column count for theme overrides.',
    },
    {
      hook: 'gap utilities',
      description: 'Spacing comes from the Tailwind scale, so all gaps track the token system.',
    },
  ],
  related: ['stack', 'card'],
};

export default doc;
