import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'overlay',
  name: 'Overlay',
  title: 'Overlay',
  summary:
    'Places actions or labels over media and bounded surfaces, with an optional scrim and hover or focus reveal. It is a surface overlay, not a modal scrim: for dialogs use Dialog, Sheet, or Drawer.',
  category: 'overlays',
  status: 'new',
  batch: 22,
  props: [
    { name: 'children', type: 'ReactNode', defaultValue: '—', description: 'The base content: an image, video, card, or any bounded surface.' },
    { name: 'content', type: 'ReactNode', description: 'What appears above the base surface.' },
    {
      name: 'showOn',
      type: "'always' | 'hover' | 'focus' | 'hover-or-focus'",
      defaultValue: "'always'",
      description:
        'Reveal trigger. hover also reveals on keyboard focus; hidden content stays reachable by Tab and appears when focused.',
    },
    { name: 'isOpen', type: 'boolean', defaultValue: '—', description: 'Controlled visibility; takes precedence over showOn.' },
    {
      name: 'scrim',
      type: "'dark' | 'light' | false",
      defaultValue: "'dark'",
      description:
        'dark paints the media token at 65% with on-media text, so white text keeps its contrast over any bright frame; light uses the surface tint; false paints no background.',
    },
    {
      name: 'position',
      type: "'fill' | 'bottom' | 'top'",
      defaultValue: "'fill'",
      description: 'Where the overlay sits within the surface.',
    },
    {
      name: 'align',
      type: "'start' | 'center' | 'end'",
      defaultValue: "'end'",
      description: 'How the content is aligned inside the overlay.',
    },
  ],
  states: [
    { state: 'default', behavior: 'always shows the layer at full opacity over the base content.' },
    { state: 'hover', behavior: 'With showOn hover the layer fades in on pointer hover and on keyboard focus within.' },
    { state: 'active', behavior: 'Presses act on the content buttons; the layer itself has no press state.' },
    {
      state: 'focus-visible',
      behavior: 'A hidden layer becomes visible when focus enters it, so actions are discoverable by keyboard.',
    },
    { state: 'disabled', behavior: 'Not applicable; disable the content buttons.' },
    { state: 'loading', behavior: 'Not applicable; render a Spinner inside content if needed.' },
    { state: 'readonly', behavior: 'Not applicable.' },
    { state: 'error', behavior: 'Not applicable.' },
    { state: 'empty', behavior: 'An empty content still paints the scrim; pass no overlay if there is nothing to show.' },
  ],
  a11y: [
    {
      criterion: 'Keyboard reachability (WCAG 2.1.1)',
      implementation:
        'Hidden layers are only transparent and pointer-inert, never removed from the tab order; focusing an action reveals the layer.',
    },
    {
      criterion: 'Content contrast (WCAG 1.4.3)',
      implementation:
        'dark scrim is the media token at 65%, which keeps on-media text at 4.5:1 or better even over a white frame; light scrim pairs with ink.',
    },
    {
      criterion: 'Not a modal (ARIA)',
      implementation:
        'The layer adds no dialog role and does not trap focus; it is a presentation layer on the surface.',
    },
    {
      criterion: 'Reduced motion',
      implementation: 'The opacity transition is disabled under prefers-reduced-motion.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-overlay / [data-show-on] / [data-scrim] / [data-position] / [data-align]',
      description: 'Stable class and reflected props on the wrapper.',
    },
    {
      hook: '--kynthos-media / --kynthos-on-media / --kynthos-surface',
      description: 'Scrim and content colors come from tokens; no raw overlay colors.',
    },
  ],
  related: ['aspect-ratio', 'thumbnail', 'card'],
};

export default doc;
