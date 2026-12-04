import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'carousel',
  name: 'Carousel',
  title: 'Carousel',
  summary:
    'A horizontal carousel built on native scrolling: optional CSS scroll-snap, previous/next buttons that disappear from focus at the edges, edge fades, loop mode and an imperative handle. Slides, buttons and the scroll container all carry the semantics keyboard and screen reader users need.',
  category: 'display',
  status: 'new',
  batch: 18,
  props: [
    {
      name: 'children',
      type: 'ReactNode',
      defaultValue: '—',
      description:
        'One element per slide. Each child is wrapped in a slide group with role="group", aria-roledescription="slide" and aria-label="Slide N of M"; give each slide its own accessible name inside if it contains a heading.',
    },
    {
      name: 'gap',
      type: '0 | 0.5 | 1 | 1.5 | 2 | 3 | 4',
      defaultValue: '1',
      description: 'Spacing between slides through the shared spacing scale.',
    },
    {
      name: 'hasButtons',
      type: 'boolean',
      defaultValue: 'true',
      description:
        'Shows previous/next buttons only when the content overflows. At the edges without loop, the button keeps aria-disabled and its wrapper becomes inert, so it leaves the Tab order and the accessibility tree.',
    },
    {
      name: 'hasEdgeFade',
      type: 'boolean',
      defaultValue: 'true',
      description:
        'Fades the scrollable edge with a gradient while there is more content in that direction. The gradient reads var(--kynthos-carousel-fade, var(--kynthos-surface)); set --kynthos-carousel-fade when the carousel sits on a different background.',
    },
    {
      name: 'hasLoop',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Previous from the first slide jumps to the end and next from the last jump to the start. Edge buttons stay enabled; only takes effect while the content overflows.',
    },
    {
      name: 'hasSnap',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Enables native CSS scroll-snap (snap-x + scroll-smooth) and snap-start on every slide. Page-level gesture helpers such as useSnapPaging are not part of 1.0.',
    },
    {
      name: 'padding',
      type: '0–10',
      defaultValue: '—',
      description: 'Inner padding of the scroll container, mirrored into scroll-padding so snapped slides align with the edge.',
    },
    {
      name: 'label',
      type: 'string',
      defaultValue: "'Carousel'",
      description: 'Accessible name for the carousel region and the scroll group. Name what the carousel contains, e.g. “Featured models”.',
    },
    {
      name: 'handleRef',
      type: 'Ref<CarouselHandle>',
      defaultValue: '—',
      description:
        'Imperative handle: scrollNext, scrollPrev, scrollTo(index), canScrollNext and canScrollPrev. Use it for external controls or to coordinate with a pagination row.',
    },
    {
      name: 'className',
      type: 'string',
      defaultValue: '—',
      description: 'Appended to the root region; use it for width and placement, not to hide overflow (the scroller owns that).',
    },
  ],
  states: [
    { state: 'no overflow', behavior: 'The scroll container stays at tabIndex=-1, no buttons or fades render, and the layout is a plain horizontal flex row.' },
    { state: 'overflowing', behavior: 'The scroll container becomes a Tab stop (tabIndex=0) so arrow keys and native scrolling work; buttons and edge fades appear.' },
    { state: 'at start', behavior: 'The previous button is aria-disabled and inert; only the end fade renders.' },
    { state: 'at end', behavior: 'The next button is aria-disabled and inert; only the start fade renders.' },
    { state: 'looping', behavior: 'Both buttons stay enabled and wrap around; fades follow the real scroll position.' },
    { state: 'focus handoff', behavior: 'If the focused button becomes inert at an edge, focus moves to the scroll container instead of falling to body.' },
    { state: 'snapping', behavior: 'Slides align to the start edge while scrolling; scroll-padding keeps the first and last slide aligned with the padded edge.' },
    { state: 'prefers-reduced-motion', behavior: 'Programmatic scrolls still use the browser’s smooth behavior; no additional animation is added by the component.' },
  ],
  a11y: [
    {
      criterion: 'Carousel structure (WCAG 1.3.1)',
      implementation:
        'The root is a region with aria-roledescription="carousel"; the scroller is a named group; every slide is a group with aria-roledescription="slide" and a position label.',
    },
    {
      criterion: 'Keyboard scrolling (WCAG 2.1.1)',
      implementation:
        'When content overflows, the scroll container itself is in the Tab order and responds to native arrow keys. Buttons alone are not treated as sufficient keyboard access.',
    },
    {
      criterion: 'Disabled edge controls (WCAG 4.1.2)',
      implementation:
        'Edge buttons use aria-disabled and an inert wrapper instead of disappearing from the DOM, so layout is stable and the disabled state is announced before the button leaves the accessibility tree.',
    },
    {
      criterion: 'Focus not lost (WCAG 2.4.3)',
      implementation:
        'If the active element becomes inert when a button disables at an edge, focus moves to the scroll container rather than the document body.',
    },
    {
      criterion: 'Button names (WCAG 4.1.2)',
      implementation: 'Icon-only buttons carry aria-label="Previous slide" / "Next slide".',
    },
  ],
  theming: [
    { hook: '.kynthos-carousel', description: 'Root region; width, radius and outer spacing.' },
    { hook: '.kynthos-carousel-scroller', description: 'Scroll container; gap, padding and scrollbar styling.' },
    { hook: '.kynthos-carousel-slide', description: 'Per-slide wrapper; width constraints for each slide.' },
    { hook: '--kynthos-carousel-fade', description: 'Overrides the edge-fade color when the carousel is not on a surface background.' },
  ],
  related: ['card', 'button', 'thumbnail'],
};

export default doc;
