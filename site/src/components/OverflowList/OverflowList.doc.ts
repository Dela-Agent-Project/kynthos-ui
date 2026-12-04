import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'overflow-list',
  name: 'OverflowList',
  title: 'Overflow list',
  summary:
    'A horizontal list that hides the items that do not fit and optionally renders an overflow indicator. It measures a hidden copy of every item, collapses from either end, supports a minimum and maximum visible count and bounded multi-row wrapping, and reports the collapsed set so an existing menu can own the hidden actions.',
  category: 'layout',
  status: 'new',
  batch: 19,
  props: [
    {
      name: 'children',
      type: 'ReactNode',
      defaultValue: '—',
      description:
        'Items, each a single element such as a Button or Badge. Non-element children are ignored; keys should be stable when the set changes.',
    },
    {
      name: 'overflowRenderer',
      type: '(overflowItems: OverflowItem[]) => ReactNode',
      defaultValue: '—',
      description:
        'Renders the indicator for the hidden items (child + original index). Called only while something is hidden. The indicator is measured for every hidden count, so it should render quickly and predictably.',
    },
    {
      name: 'onOverflowChange',
      type: '(overflowItems: OverflowItem[]) => void',
      defaultValue: '—',
      description:
        'Reports the collapsed set when membership or order changes; reports an empty array once everything fits again. It stays silent while nothing overflows, including on mount, and ignores unrelated re-renders.',
    },
    {
      name: 'gap',
      type: '0 | 0.5 | 1 | 1.5 | 2 | 3 | 4 | 5 | 6 | 8 | 10',
      defaultValue: '2',
      description: 'Spacing between items; the same step is used in the measurement copy.',
    },
    {
      name: 'minVisibleItems',
      type: 'number',
      defaultValue: '0',
      description:
        'Floor: show at least this many items even when they overflow the container. The row clips instead of collapsing further.',
    },
    {
      name: 'maxVisibleItems',
      type: 'number',
      defaultValue: 'no cap',
      description:
        'Ceiling: never show more than this even when everything fits. Extra items collapse into the indicator; if it is below minVisibleItems, the floor wins.',
    },
    {
      name: 'maxRows',
      type: 'number',
      defaultValue: 'single line',
      description:
        'Allow wrapping across up to this many rows before collapsing the rest. Fitting is computed row by row; row height itself is not capped, so keep items uniform.',
    },
    {
      name: 'collapseFrom',
      type: "'start' | 'end'",
      defaultValue: "'end'",
      description:
        "Which end loses items first. 'start' keeps the last items visible and renders the indicator first; 'end' keeps the leading items.",
    },
    {
      name: 'behavior',
      type: "'observeSelf' | 'observeParent'",
      defaultValue: "'observeSelf'",
      description:
        'Which width is measured: the list container or its parent. observeParent suits a content-sized list inside a flexible row.',
    },
    {
      name: '...rest / className',
      type: "React.ComponentProps<'div'>",
      defaultValue: '—',
      description:
        'Other div attributes pass to the outer wrapper; className merges there. The middle row owns the role="list" and overflow clipping.',
    },
  ],
  states: [
    { state: 'fits', behavior: 'Every item renders; no indicator and no onOverflowChange call.' },
    { state: 'overflowing', behavior: 'Only the items that fit render; the indicator takes the next slot and every visible item plus the indicator is a listitem.' },
    { state: 'collapse from start', behavior: 'The leading items are hidden, the indicator sits first, and the trailing items stay visible.' },
    { state: 'capped', behavior: 'maxVisibleItems keeps the row short even with plenty of width; the rest collapses into the indicator.' },
    { state: 'floor', behavior: 'minVisibleItems keeps key actions visible in a narrow container; the row may clip rather than hide them.' },
    { state: 'multi-row', behavior: 'Items wrap up to maxRows rows; the overflow indicator accounts for the rows it occupies.' },
    { state: 'measuring', behavior: 'A hidden, aria-hidden, invisible copy of every item and indicator is measured before paint, so there is no flash of all items.' },
  ],
  a11y: [
    {
      criterion: 'List semantics (WCAG 1.3.1)',
      implementation:
        'The visible row is role="list" and each visible item and the indicator is role="listitem". The measurement copy is aria-hidden and invisible, so it neither duplicates content nor adds stops.',
    },
    {
      criterion: 'Hidden actions reachable (WCAG 2.1.1)',
      implementation:
        'Collapsed items are removed from the DOM. When users need them, overflowRenderer should render a real control (a menu trigger) rather than a count-only badge; onOverflowChange exists so an existing menu can own them.',
    },
    {
      criterion: 'Focus (WCAG 2.4.7)',
      implementation:
        'The list wrapper never takes focus; visible items keep their own native focus behavior. If the item that had focus collapses after a resize, focus falls to body, so prefer keeping the focused action visible with minVisibleItems.',
    },
    {
      criterion: 'Reading order (WCAG 1.3.2)',
      implementation: 'Visible items stay in source order; only the two collapse modes change which items are present.',
    },
  ],
  theming: [
    { hook: '.kynthos-overflow-list / .kynthos-overflow-list-row', description: 'Outer wrapper and visible list row.' },
    { hook: '[data-overflowing]', description: 'Set while at least one item is collapsed.' },
    { hook: '[data-slot="overflow-list-indicator"]', description: 'Indicator slot; style the control inside instead of the slot when possible.' },
  ],
  related: ['toolbar', 'more-menu', 'badge', 'button'],
};

export default doc;
