import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'token',
  name: 'Token',
  title: 'Token',
  summary:
    'A small removable or clickable label for selections, filters, and categories. Use Badge for display-only metadata and Token when the user can act on the item.',
  category: 'display',
  status: 'new',
  batch: 22,
  props: [
    { name: 'label', type: 'string', description: 'Label text; also the accessible name for the click overlay and remove button.' },
    { name: 'size', type: "'sm' | 'md' | 'lg'", defaultValue: "'md'", description: 'Height and text size from the control scale.' },
    {
      name: 'color',
      type: "'default' | 'accent' | 'success' | 'warning' | 'danger'",
      defaultValue: "'default'",
      description:
        'Semantic color. Kynthos does not adopt the eleven astryx color names; the palette follows the design system semantic tokens.',
    },
    { name: 'icon', type: 'ReactNode', defaultValue: '—', description: 'Decorative leading icon.' },
    { name: 'isDisabled', type: 'boolean', defaultValue: 'false', description: 'Dims the token and blocks click and removal.' },
    { name: 'onRemove', type: '(event: MouseEvent) => void', defaultValue: '—', description: 'Renders a named remove button and reports activation.' },
    {
      name: 'onClick',
      type: '(event: MouseEvent) => void',
      defaultValue: '—',
      description: 'Renders an invisible button overlay so the token can be pressed without nesting buttons.',
    },
    { name: 'href', type: 'string', defaultValue: '—', description: 'Renders the root as a link; http(s) destinations open with rel protection.' },
    { name: 'description', type: 'string', defaultValue: '—', description: 'aria-description for extra context.' },
    { name: 'endContent', type: 'ReactNode', defaultValue: '—', description: 'Trailing content such as a count or status dot.' },
    { name: 'isLabelHidden', type: 'boolean', defaultValue: 'false', description: 'Keeps the label for screen readers only.' },
  ],
  states: [
    { state: 'default', behavior: 'Inline chip with the chosen semantic tint.' },
    { state: 'hover', behavior: 'Interactive tokens brighten slightly; the remove button gains a hover surface.' },
    { state: 'active', behavior: 'Pressed state comes from the underlying button or link.' },
    {
      state: 'focus-visible',
      behavior: 'The click overlay or the remove button shows a focus ring; both are separate tab stops when both exist.',
    },
    {
      state: 'disabled',
      behavior: 'aria-disabled and reduced opacity; the click overlay keeps its tab stop but does nothing and the remove button is disabled.',
    },
    { state: 'loading', behavior: 'Not applicable: tokens represent settled values.' },
    { state: 'readonly', behavior: 'Not applicable: use a Badge for read-only metadata.' },
    { state: 'error', behavior: 'Not applicable: choose the danger color to signal a problem.' },
    { state: 'empty', behavior: 'An empty label leaves an empty pill; labels are required content.' },
  ],
  a11y: [
    {
      criterion: 'Named action (WCAG 4.1.2)',
      implementation: 'The invisible button uses the label as its name; the remove button is named "Remove <label>".',
    },
    {
      criterion: 'No nested buttons (HTML)',
      implementation: 'With both onClick and onRemove, the root stays a span and the click affordance is an overlay button.',
    },
    {
      criterion: 'Color not the only signal (WCAG 1.4.1)',
      implementation: 'The label text always carries the meaning; color is redundant.',
    },
    {
      criterion: 'Link safety',
      implementation: 'External links open in a new tab with noreferrer noopener; disabled links drop href.',
    },
  ],
  theming: [
    { hook: '.kynthos-token / [data-color] / [data-size] / [data-disabled]', description: 'Stable class and reflected props.' },
    { hook: '--kynthos-*-tint / --kynthos-*-ink', description: 'Five semantic tints and their readable ink partners.' },
  ],
  related: ['badge', 'tokenizer', 'citation'],
};

export default doc;
