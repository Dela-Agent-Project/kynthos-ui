import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'text',
  name: 'Text',
  title: 'Text',
  summary:
    'Polymorphic text with typographic roles. type supplies a size/weight/leading preset; size, weight, color, wrap and justification override one axis at a time. maxLines clips content and optionally exposes the full string through a native title when it actually truncates.',
  category: 'display',
  status: 'new',
  batch: 9,
  props: [
    {
      name: 'type',
      type: "'body' | 'large' | 'label' | 'supporting' | 'code' | 'display-1' | 'display-2' | 'display-3' | 'inherit'",
      defaultValue: "'body'",
      description:
        'Typographic role. supporting defaults to secondary color; code uses the mono font; display roles use the display scale. inherit adds no size or leading.',
    },
    {
      name: 'size',
      type: "'4xs' | '3xs' | '2xs' | 'xsm' | 'sm' | 'base' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl'",
      defaultValue: 'from type',
      description: 'Size override. The Kynthos scale adds 4xs–2xs below the Tailwind default xs.',
    },
    {
      name: 'weight',
      type: "'normal' | 'medium' | 'semibold' | 'bold'",
      defaultValue: 'from type',
      description: 'Font-weight override.',
    },
    {
      name: 'color',
      type: "'primary' | 'secondary' | 'disabled' | 'placeholder' | 'accent' | 'inherit'",
      defaultValue: "'primary' (secondary for supporting)",
      description: 'Token color. disabled also drops opacity; inherit keeps the surrounding color.',
    },
    {
      name: 'display',
      type: "'inline' | 'block'",
      defaultValue: "'inline'",
      description: 'Inline text or a block paragraph.',
    },
    {
      name: 'as',
      type: 'ElementType',
      defaultValue: "'span'",
      description: 'Polymorphic element, e.g. p, label, h1–h6. Choose the element for semantics, not the size.',
    },
    {
      name: 'maxLines',
      type: 'number',
      defaultValue: '0',
      description:
        '0 disables truncation. 1 uses the single-line truncate recipe; n > 1 uses a -webkit-box clamp with that line count.',
    },
    {
      name: 'hasTruncateTooltip',
      type: 'boolean',
      defaultValue: 'true',
      description:
        'When maxLines > 0 and the rendered content actually overflows, the full string is exposed as a native title. The browser tooltip only appears on hover; there is no custom layer.',
    },
    {
      name: 'wordBreak',
      type: "'break-word' | 'break-all'",
      defaultValue: '—',
      description: 'Long URLs or tokens: break at word boundaries or between any characters.',
    },
    {
      name: 'textWrap',
      type: "'wrap' | 'nowrap' | 'balance' | 'pretty'",
      defaultValue: '—',
      description: 'CSS text-wrap behavior; balance is for short headings, pretty for paragraphs.',
    },
    {
      name: 'justify',
      type: "'start' | 'center' | 'end'",
      defaultValue: '—',
      description: 'Logical text alignment.',
    },
  ],
  states: [
    {
      state: 'default',
      behavior: 'Renders the chosen element with the role preset; no background, border or padding of its own.',
    },
    { state: 'hover', behavior: 'Not applicable: text is not interactive; links and buttons own hover.' },
    { state: 'active', behavior: 'Not applicable: text cannot be pressed.' },
    { state: 'focus-visible', behavior: 'Not applicable: text adds no tab stop.' },
    {
      state: 'disabled',
      behavior: 'color="disabled" uses ink-3 at 60% opacity. The surrounding control still owns disabled semantics.',
    },
    { state: 'loading', behavior: 'Not applicable: use Skeleton for placeholder text.' },
    { state: 'readonly', behavior: 'Not applicable: no input behavior.' },
    { state: 'error', behavior: 'color can be danger via className or a parent; form errors belong to ErrorText.' },
    { state: 'empty', behavior: 'Rendering no children produces an empty inline box; omit the element instead.' },
    {
      state: 'truncated',
      behavior:
        'maxLines clips with ellipsis (single line) or a line clamp. When overflow is measured, title carries the full string unless hasTruncateTooltip is false.',
    },
  ],
  a11y: [
    {
      criterion: 'Semantics (WCAG 1.3.1)',
      implementation:
        'as chooses the element. Use p for paragraphs, label for form labels and h1–h6 for headings; size alone does not create a heading.',
    },
    {
      criterion: 'Resize and zoom (WCAG 1.4.4)',
      implementation: 'Sizes are rem-based, so text scales with the browser font size.',
    },
    {
      criterion: 'Contrast (WCAG 1.4.3)',
      implementation:
        'Every color resolves to an ink token checked at 4.5:1 on page surfaces; accent uses accent-ink, not the fill color.',
    },
    {
      criterion: 'Truncation disclosure (WCAG 1.4.12)',
      implementation:
        'maxLines clips visually, and the native title exposes the full string on hover when truncation is measured. Keyboard users still get the full text in the DOM and in the accessibility tree.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-text / [data-type] / [data-color] / [data-display] / [data-max-lines]',
      description: 'Stable class and reflected visual props for theme overrides.',
    },
    {
      hook: 'type scale',
      description: 'Sizes use the Tailwind text scale including the Kynthos 4xs–2xs steps; colors use ink/accent tokens.',
    },
  ],
  related: ['heading', 'link'],
};

export default doc;
