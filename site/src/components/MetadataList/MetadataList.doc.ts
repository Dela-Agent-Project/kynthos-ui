import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'metadata-list',
  name: 'MetadataList',
  title: 'Metadata list',
  summary:
    'Key-value metadata rendered as a description list: label/value pairs in one or more columns, labels on the start or top, optional title, horizontal flow, and collapse after a maximum number of items with an accessible show-more control.',
  category: 'display',
  status: 'new',
  batch: 17,
  props: [
    {
      name: 'children',
      type: 'ReactNode',
      defaultValue: '—',
      description: 'MetadataListItem elements, required.',
    },
    {
      name: 'columns',
      type: "'single' | 'multi' | number",
      defaultValue: "'single'",
      description:
        'One column, two columns, or an explicit count. The grid template is written inline so any count works.',
    },
    {
      name: 'label',
      type: '{ position?: "start" | "top"; width?: number | string }',
      defaultValue: 'start for one column, top for multi',
      description:
        'Label placement and, in start mode, its width (numbers are pixels). The default width is 7rem.',
    },
    {
      name: 'maxNumOfItems',
      type: 'number',
      defaultValue: '—',
      description:
        'Collapses items beyond the limit behind a "Show all N" button with aria-expanded and aria-controls.',
    },
    {
      name: 'orientation',
      type: "'vertical' | 'horizontal'",
      defaultValue: "'vertical'",
      description: 'Horizontal flows items in a wrapping row and forces top labels.',
    },
    {
      name: 'title',
      type: 'ReactNode',
      defaultValue: '—',
      description: 'Visible title above the list. The dl itself is named by surrounding headings.',
    },
    {
      name: 'MetadataListItem · label / children',
      type: 'string / ReactNode',
      defaultValue: '—',
      description: 'The dt text and the dd value. Values wrap long tokens instead of overflowing.',
    },
    {
      name: 'MetadataListItem · icon',
      type: 'ReactNode',
      defaultValue: '—',
      description: 'Decorative leading icon beside the label.',
    },
  ],
  states: [
    { state: 'single column', behavior: 'Label on the left with a fixed width; value wraps on the right.' },
    { state: 'multi column', behavior: 'Grid of configurable columns; labels sit above values.' },
    { state: 'horizontal', behavior: 'Items flow horizontally and wrap; labels stay on top.' },
    { state: 'collapsed', behavior: 'Only the first N items render; the toggle reports aria-expanded=false.' },
    { state: 'expanded', behavior: 'Every item renders; the toggle reads Show less and aria-expanded=true.' },
    { state: 'long value', behavior: 'Values use wrap-anywhere so hashes and URLs do not overflow the grid.' },
  ],
  a11y: [
    {
      criterion: 'Description list (WCAG 1.3.1)',
      implementation: 'The root is a dl; each item pairs a dt with a dd, so terms and definitions are machine-readable.',
    },
    {
      criterion: 'Disclosure (WCAG 4.1.2)',
      implementation: 'The show-more toggle carries aria-expanded and aria-controls pointing at the list container.',
    },
    {
      criterion: 'Readable order (WCAG 1.3.2)',
      implementation:
        'Grid columns are visual only; the DOM order stays one label/value pair after another in source order.',
    },
  ],
  theming: [
    { hook: '.kynthos-metadata-list / [data-columns] / [data-label-position]', description: 'Grid and label placement hooks.' },
    { hook: '.kynthos-metadata-list-item', description: 'Pair spacing and label/value typography.' },
    { hook: '.kynthos-metadata-list-toggle', description: 'Show more/less control styling.' },
  ],
  related: ['list', 'item', 'field'],
};

export default doc;
