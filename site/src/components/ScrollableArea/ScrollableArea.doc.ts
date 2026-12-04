import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'scrollable-area',
  name: 'ScrollableArea',
  title: 'Scrollable area',
  summary:
    'A native scroll viewport with a real observed content box. It enters the Tab order only while the requested logical axis actually scrolls, reports scrollability through data attributes, keeps overscroll containment on effective axes, and exposes logical padding so nested full-bleed content keeps the same inset.',
  category: 'layout',
  status: 'new',
  batch: 19,
  props: [
    {
      name: 'axis',
      type: "'inline' | 'block' | 'both'",
      defaultValue: "'block'",
      description:
        'Which logical axis may scroll: vertical (block), horizontal (inline), or both. Also decides which dimension triggers the Tab stop and overscroll containment.',
    },
    {
      name: 'label',
      type: 'string',
      defaultValue: '—',
      description: 'Required accessible name for the viewport, applied with the chosen role.',
    },
    {
      name: 'role',
      type: "'group' | 'region'",
      defaultValue: "'group'",
      description:
        'Use group for an ordinary scroll container; region only when the area deserves an entry in landmark navigation.',
    },
    {
      name: 'overscroll',
      type: "'allow' | 'contain'",
      defaultValue: "'allow'",
      description:
        'Whether reaching an edge continues scrolling the ancestor. contain applies only to the effective axis/axes.',
    },
    {
      name: 'width / height / maxWidth / minHeight',
      type: 'number | string',
      defaultValue: '—',
      description:
        'Viewport sizing. Numbers are pixels, strings pass through, and the values are written as inline styles.',
    },
    {
      name: 'padding',
      type: '0 | 0.5 | 1 | 1.5 | 2 | 3 | 4 | 5 | 6 | 8 | 10',
      defaultValue: '0',
      description: 'Content padding on all four logical edges.',
    },
    {
      name: 'paddingInline / paddingBlock',
      type: 'step',
      defaultValue: 'padding',
      description: 'Logical inline or block padding; overrides the corresponding edges of padding.',
    },
    {
      name: 'paddingInlineStart / paddingInlineEnd',
      type: 'step',
      defaultValue: 'paddingInline',
      description: 'One logical edge of the inline axis; overrides paddingInline on that side.',
    },
    {
      name: 'paddingBlockStart / paddingBlockEnd',
      type: 'step',
      defaultValue: 'paddingBlock',
      description: 'One logical edge of the block axis; overrides paddingBlock on that side.',
    },
    {
      name: 'children',
      type: 'ReactNode',
      defaultValue: '—',
      description: 'Content rendered inside the observed box, which keeps a 100% minimum size.',
    },
    {
      name: '...rest / className',
      type: "React.ComponentProps<'div'>",
      defaultValue: '—',
      description: 'Other div attributes pass to the viewport; className merges with the scroll classes.',
    },
  ],
  states: [
    { state: 'fits', behavior: 'No effective overflow: the viewport has no tabIndex and data-scrollable is absent.' },
    { state: 'scrollable block', behavior: 'Vertical overflow adds tabIndex=0 and data-scrollable-block; arrow keys and Page Up/Down scroll natively.' },
    { state: 'scrollable inline', behavior: 'Horizontal overflow adds tabIndex=0 and data-scrollable-inline; the content box grows to max-content with a 100% minimum.' },
    { state: 'scrollable both', behavior: 'Either axis overflowing makes the viewport focusable; the two axes report independently.' },
    { state: 'contain', behavior: 'overscroll-behavior is applied only on the effective axes, so an inline-only area does not affect vertical scrolling of its ancestors.' },
    { state: 'focus-visible', behavior: 'A 2px accent outline is drawn inset so the overflow edges cannot clip it.' },
  ],
  a11y: [
    {
      criterion: 'Keyboard scrolling (WCAG 2.1.1)',
      implementation:
        'The viewport joins the Tab order only while a requested axis scrolls, so keyboard users can focus it and use native arrow/Page keys. When everything fits it stays out of the Tab order.',
    },
    {
      criterion: 'Named container (WCAG 1.3.1)',
      implementation:
        'Every viewport has a required accessible name. The default role is group; region is opt-in so ordinary scroll boxes do not flood landmark navigation.',
    },
    {
      criterion: 'Visible focus (WCAG 2.4.7)',
      implementation:
        'The focus outline is inset by 2px, keeping it visible inside overflow clipping and against the content.',
    },
    {
      criterion: 'Reading order (WCAG 1.3.2)',
      implementation:
        'The content box is a single normal-flow child; horizontal scrolling never reorders the DOM.',
    },
  ],
  theming: [
    { hook: '.kynthos-scrollable-area', description: 'Viewport; overflow, overscroll and focus outline.' },
    { hook: '.kynthos-scrollable-area-content', description: 'Inner observed content box; padding and min sizing.' },
    { hook: '[data-axis] / [data-scrollable]', description: 'Axis and live scrollability hooks for theme affordances.' },
  ],
  related: ['table', 'app-shell', 'resizable'],
};

export default doc;
