import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'heading',
  name: 'Heading',
  title: 'Heading',
  summary:
    'Semantic headings h1–h6 with a descending visual scale. level chooses the element and default size; type can switch the visual treatment to a display role without changing the tag; accessibilityLevel writes aria-level when the outline and the visual hierarchy disagree.',
  category: 'display',
  status: 'new',
  batch: 9,
  props: [
    {
      name: 'level',
      type: '1 | 2 | 3 | 4 | 5 | 6',
      defaultValue: '—',
      description:
        'Semantic outline level. Renders h1–h6 and selects the default visual size; it is required so a heading never loses its element.',
    },
    {
      name: 'type',
      type: "'display-1' | 'display-2' | 'display-3'",
      defaultValue: '—',
      description:
        'Display-scale visual treatment for hero copy or data callouts: display-1 is 3rem, display-2 is 2.25rem, display-3 is 1.875rem, each one step larger than the same-numbered level and with tighter tracking. The rendered tag still comes from level.',
    },
    {
      name: 'accessibilityLevel',
      type: '1 | 2 | 3 | 4 | 5 | 6',
      defaultValue: 'from level',
      description:
        'Writes aria-level when the visual level differs from the outline, e.g. a reusable card heading placed under an h2.',
    },
    {
      name: 'weight',
      type: "'normal' | 'medium' | 'semibold' | 'bold'",
      defaultValue: "'semibold' (display type uses its own weight)",
      description: 'Font-weight override.',
    },
    {
      name: 'color',
      type: "'primary' | 'secondary' | 'disabled' | 'placeholder' | 'accent' | 'inherit'",
      defaultValue: "'primary'",
      description: 'Token color for the heading text.',
    },
    {
      name: 'display',
      type: "'inline' | 'block'",
      defaultValue: "'block'",
      description: 'Headings are block by default; inline is available for headings inside a sentence.',
    },
    {
      name: 'maxLines / hasTruncateTooltip',
      type: 'number / boolean',
      defaultValue: '0 / true',
      description:
        'Same truncation contract as Text: clamp to n lines, and expose the full string as a native title only when overflow is measured.',
    },
    {
      name: 'wordBreak / textWrap / justify',
      type: 'Text props',
      defaultValue: '—',
      description: 'Forwarded to Text for long words, balanced wrapping and logical alignment.',
    },
  ],
  states: [
    { state: 'default', behavior: 'A block heading at the level scale with semibold weight.' },
    { state: 'hover', behavior: 'Not applicable: headings are not interactive.' },
    { state: 'active', behavior: 'Not applicable: no press state.' },
    { state: 'focus-visible', behavior: 'Not applicable: headings add no tab stop.' },
    { state: 'disabled', behavior: 'color="disabled" dims the text; the heading remains in the outline.' },
    { state: 'loading', behavior: 'Not applicable: use Skeleton for a placeholder line.' },
    { state: 'readonly', behavior: 'Not applicable: no input behavior.' },
    { state: 'error', behavior: 'Not applicable: validation belongs to the form, not the heading.' },
    { state: 'empty', behavior: 'An empty heading leaves a gap in the outline; do not render it.' },
    {
      state: 'truncated',
      behavior: 'maxLines clips the heading; the full string stays in the DOM and gets a native title when measured as truncated.',
    },
  ],
  a11y: [
    {
      criterion: 'Heading outline (WCAG 1.3.1)',
      implementation:
        'level maps directly to h1–h6, so the document outline matches the visible hierarchy. Do not choose a level for its font size.',
    },
    {
      criterion: 'Visual vs semantic level (WCAG 1.3.1)',
      implementation:
        'When a component must render a different visual scale, keep level for the tag and set accessibilityLevel; the component writes aria-level instead of swapping the tag.',
    },
    {
      criterion: 'Contrast (WCAG 1.4.3)',
      implementation: 'Colors resolve to ink tokens; accent uses accent-ink at 4.5:1 or better.',
    },
    {
      criterion: 'Resize and zoom (WCAG 1.4.4)',
      implementation: 'The scale is rem-based and does not use fixed pixel heights.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-text[data-type] / [data-color] / [data-display]',
      description: 'Heading composes Text, so the same stable hooks and theme overrides apply.',
    },
    {
      hook: 'level scale',
      description:
        'h1–h6 map to 4xl–base with tight leading; display-1/2/3 run one step larger (5xl/4xl/3xl) with tracking-tight, so a display heading never reads as the plain level size.',
    },
  ],
  related: ['text', 'link'],
};

export default doc;
