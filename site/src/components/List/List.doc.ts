import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'list',
  name: 'List',
  title: 'List',
  summary:
    'A semantic list of rows built on Item. Use ul or ol, bullet or numbering styles, dividers, density and an optional header that names the list. Rows can be links, buttons or static, with the selection and disabled semantics of Item.',
  category: 'display',
  status: 'new',
  batch: 17,
  props: [
    {
      name: 'children',
      type: 'ReactNode',
      defaultValue: '—',
      description: 'ListItem elements. Each renders an li whose content and interaction come from Item.',
    },
    {
      name: 'density',
      type: "'compact' | 'balanced' | 'spacious'",
      defaultValue: "'balanced'",
      description: 'Row spacing passed to every ListItem; an item can override it.',
    },
    {
      name: 'hasDividers',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Adds a hairline between rows using the line token.',
    },
    {
      name: 'header',
      type: 'ReactNode',
      defaultValue: '—',
      description: 'Visible list title, connected to the list with aria-labelledby.',
    },
    {
      name: 'listStyle',
      type: "'none' | 'disc' | 'decimal' | 'circle'",
      defaultValue: "'none'",
      description:
        'Decimal renders an ordered list and supports start; the others render a ul. Bullets and numbers are rendered as aria-hidden text in each row (the flex row suppresses native ::marker), so they stay visible and aligned with the first line of the label.',
    },
    {
      name: 'start',
      type: 'number',
      defaultValue: '1',
      description: 'First number of an ordered list, forwarded to the ol start attribute.',
    },
    {
      name: 'edge',
      type: "'padded' | 'flush'",
      defaultValue: "'padded'",
      description: 'Padded keeps an inset around rows; flush lets rows sit against the container edge.',
    },
    {
      name: 'label',
      type: 'string',
      defaultValue: '—',
      description: 'Accessible name when there is no visible header.',
    },
    {
      name: 'ListItem · Item props',
      type: 'ItemProps',
      defaultValue: '—',
      description:
        'label, description, marker, start/end content, onClick, href, isSelected, isDisabled, align and clamp props are inherited from Item.',
    },
  ],
  states: [
    { state: 'default', behavior: 'Rows sit flush inside the padded list with no markers.' },
    { state: 'header', behavior: 'A muted title above the list names it through aria-labelledby.' },
    { state: 'ordered', behavior: 'listStyle="decimal" renders an ol and honors start.' },
    { state: 'dividers', behavior: 'A single hairline separates rows; the last row has none.' },
    { state: 'selected row', behavior: 'Row fill plus aria-current="true" from Item.' },
    { state: 'disabled row', behavior: 'Muted, aria-disabled, focusable but not activatable.' },
  ],
  a11y: [
    {
      criterion: 'List semantics (WCAG 1.3.1)',
      implementation: 'The root is a real ul or ol with li children; the header names it with aria-labelledby.',
    },
    {
      criterion: 'Named list (WCAG 1.3.1)',
      implementation: 'Every list should have a header or label so multiple lists on a page stay distinguishable.',
    },
    {
      criterion: 'Row activation (WCAG 2.1.1)',
      implementation: 'Interactive rows are links or buttons covering the row, as in Item; Tab and Enter both work.',
    },
  ],
  theming: [
    { hook: '.kynthos-list / [data-density] / [data-edge] / [data-list-style]', description: 'List padding, spacing, edge behavior and the requested marker style.' },
    { hook: '.kynthos-item within the list', description: 'Row fills, dividers and state hooks come from Item.' },
  ],
  related: ['item', 'metadata-list', 'tree-list'],
};

export default doc;
