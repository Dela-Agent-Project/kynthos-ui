import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'aspect-ratio',
  name: 'AspectRatio',
  title: 'Aspect ratio',
  summary:
    'Holds a fixed width-to-height ratio while its container resizes. The box takes its width from the parent and derives its height from the ratio, so media, embeds, and thumbnails keep their proportions on every screen.',
  category: 'layout',
  status: 'new',
  batch: 21,
  props: [
    {
      name: 'ratio',
      type: 'number',
      description:
        'Width divided by height, for example 16 / 9 or 1 for a square. Emitted as an inline aspect-ratio declaration; a caller style prop overrides it.',
    },
    {
      name: 'shape',
      type: "'rectangle' | 'ellipse'",
      defaultValue: "'rectangle'",
      description:
        'ellipse clips the box into an oval that follows the ratio, so ratio 1 renders a circle. Pair it with fit="cover" so media fills the clip.',
    },
    {
      name: 'fit',
      type: "'cover' | 'contain' | 'center'",
      defaultValue: '—',
      description:
        'How the child is sized: cover fills and crops, contain fills and letterboxes, center keeps the natural size. Omitted leaves the child unstyled.',
    },
    {
      name: 'children',
      type: 'ReactNode',
      description:
        'Content that fills the ratio box. Pass one child; with fit set every direct child is stretched, so place overlays inside a single wrapper.',
    },
    {
      name: '...rest',
      type: "React.ComponentProps<'div'>",
      defaultValue: '—',
      description: 'Native div attributes pass through, including aria-label and data attributes.',
    },
  ],
  states: [
    {
      state: 'default',
      behavior:
        'A full-width box with the requested aspect ratio and overflow clipped. The content slot is absolutely positioned to fill it.',
    },
    { state: 'hover', behavior: 'Not applicable: the container adds no interactive styling.' },
    { state: 'active', behavior: 'Not applicable: it cannot be pressed.' },
    {
      state: 'focus-visible',
      behavior: 'Not applicable: no tab stop is added; interactive children keep their own focus ring.',
    },
    { state: 'disabled', behavior: 'Not applicable: there is no disabled concept.' },
    { state: 'loading', behavior: 'Not applicable: loading is the caller\'s concern inside the slot.' },
    { state: 'readonly', behavior: 'Not applicable: no input behavior.' },
    { state: 'error', behavior: 'Not applicable: no validation state.' },
    {
      state: 'empty',
      behavior:
        'With no child the box still reserves the ratio as a placeholder; give it a background token if it must be visible.',
    },
  ],
  a11y: [
    {
      criterion: 'No extra semantics',
      implementation:
        'The component adds no role and no accessible name, so the media child carries the whole description. Use alt text on images and aria-label on interactive children.',
    },
    {
      criterion: 'Decorative media (WCAG 1.1.1)',
      implementation: 'Pass alt="" for decorative images; the wrapper does not hide content from assistive technology.',
    },
    {
      criterion: 'Content not clipped when zoomed (WCAG 1.4.4)',
      implementation:
        'Text should stay in the normal flow rather than inside an absolutely positioned ratio box; use AspectRatio for media, not for prose.',
    },
    {
      criterion: 'Reduced motion',
      implementation: 'No animation is added, so nothing changes under prefers-reduced-motion.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-aspect-ratio / [data-shape] / [data-fit]',
      description: 'Stable class and reflected props for theme overrides.',
    },
    {
      hook: 'aspect-ratio (inline)',
      description:
        'The ratio is written inline because utility classes cannot carry arbitrary values. Override it from unlayered CSS or with the style prop; see PARITY for the responsive-override gap.',
    },
  ],
  related: ['thumbnail', 'carousel', 'card'],
};

export default doc;
