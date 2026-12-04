import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'item',
  name: 'Item',
  title: 'Item',
  summary:
    'A shared row primitive for lists, trees and cards: label, description, marker, start and end content, with an invisible button or link covering the row. Nested controls stay clickable above the overlay, and disabled rows keep focus while refusing activation.',
  category: 'display',
  status: 'new',
  batch: 17,
  props: [
    {
      name: 'label',
      type: 'ReactNode',
      defaultValue: '—',
      description:
        'Primary text, required. Strings truncate to one line unless labelLines is set; other nodes render as given.',
    },
    {
      name: 'description',
      type: 'ReactNode',
      defaultValue: '—',
      description: 'Secondary text below (stacked) or beside (inline) the label.',
    },
    {
      name: 'marker / startContent / endContent',
      type: 'ReactNode',
      defaultValue: '—',
      description:
        'Marker sits before start content (bullets, numbering); start content holds icons or avatars; end content holds badges, time or row actions.',
    },
    {
      name: 'as',
      type: 'ElementType',
      defaultValue: "'div'",
      description: 'Root element. Use li inside a List; custom link components are allowed.',
    },
    {
      name: 'align / density',
      type: "'center' | 'start' | 'first-line' / 'compact' | 'balanced' | 'spacious'",
      defaultValue: "'center' / 'balanced'",
      description: 'Vertical alignment of the slots and the row padding/type scale.',
    },
    {
      name: 'layout / labelLines / descriptionLines',
      type: "'stacked' | 'inline' / number / number",
      defaultValue: "'stacked' / — / —",
      description:
        'Stacked puts the description under the label; inline puts it beside. Line limits clamp to 1–6 lines.',
    },
    {
      name: 'onClick / href / target / rel',
      type: 'handler / string / string / string',
      defaultValue: '— / — / _self / —',
      description:
        'Either one makes the whole row interactive through an invisible control. _blank adds noopener noreferrer.',
    },
    {
      name: 'isHighlighted / isSelected / isDisabled',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Highlight mirrors keyboard or hover state; selected writes aria-current="true"; disabled keeps focus, sets aria-disabled, drops href and blocks callbacks.',
    },
  ],
  states: [
    { state: 'default', behavior: 'Neutral row with ink text and a muted description.' },
    { state: 'hover (interactive)', behavior: 'Rows take the shared hover fill; highlighting is not the only affordance.' },
    { state: 'selected', behavior: 'Selected fill plus aria-current="true" on the root.' },
    { state: 'highlighted', behavior: 'data-highlighted plus the hover fill, used to mirror roving focus.' },
    { state: 'focus-visible', behavior: 'The invisible control draws an inset 2px accent ring around the row.' },
    { state: 'disabled', behavior: 'Muted text, aria-disabled, still focusable, no navigation or callback.' },
    { state: 'nested control', behavior: 'Buttons and links in the slots sit above the overlay and receive their own clicks.' },
  ],
  a11y: [
    {
      criterion: 'One activation target (WCAG 4.1.2)',
      implementation:
        'A single invisible button or anchor owns activation; the visual row is not clickable as a div, so assistive tech sees one control with the row name.',
    },
    {
      criterion: 'Nested controls (WCAG 2.1.1)',
      implementation: 'Slot content is layered above the overlay and keeps its own focus and activation.',
    },
    {
      criterion: 'Disabled rows (WCAG 4.1.2)',
      implementation: 'Disabled rows stay in the tab order with aria-disabled and refuse href and callbacks.',
    },
    {
      criterion: 'Current item (WCAG 2.4.8)',
      implementation: 'isSelected writes aria-current="true" on the root, matching list navigation semantics.',
    },
  ],
  theming: [
    { hook: '.kynthos-item / [data-density] / [data-selected] / [data-highlighted]', description: 'Row spacing, fills and state hooks.' },
    { hook: '[data-slot="item-start"] / [data-slot="item-end"]', description: 'Slot layering above the invisible control.' },
  ],
  related: ['list', 'metadata-list', 'tree-list'],
};

export default doc;
