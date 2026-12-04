import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'center',
  name: 'Center',
  title: 'Center',
  summary:
    'Centers content on one or both flex axes. A layout-only container: it adds no role and no label, so semantics and accessible names stay on the content.',
  category: 'layout',
  status: 'new',
  batch: 21,
  props: [
    {
      name: 'axis',
      type: "'both' | 'horizontal' | 'vertical'",
      defaultValue: "'both'",
      description:
        'Which axes to center on. horizontal centers the flex main axis, vertical the cross axis; both centers both.',
    },
    {
      name: 'width',
      type: 'number | string',
      defaultValue: '—',
      description: 'Container width. Numbers are pixels; strings are used as-is.',
    },
    {
      name: 'height',
      type: 'number | string',
      defaultValue: '—',
      description:
        'Container height. Give it when centering on the cross axis, since that needs available space.',
    },
    {
      name: 'maxWidth',
      type: 'number | string',
      defaultValue: '—',
      description: 'Maximum width, number as pixels or a CSS length.',
    },
    {
      name: 'minHeight',
      type: 'number | string',
      defaultValue: '—',
      description: 'Minimum height, number as pixels or a CSS length.',
    },
    {
      name: 'padding',
      type: '0 | 0.5 | 1 | 1.5 | 2 | 3 | 4 | 5 | 6 | 8 | 10',
      defaultValue: '—',
      description: 'Padding on all sides, on the shared spacing scale.',
    },
    {
      name: 'paddingInline / paddingBlock',
      type: '0 | 0.5 | 1 | 1.5 | 2 | 3 | 4 | 5 | 6 | 8 | 10',
      defaultValue: '—',
      description: 'Logical axis padding; overrides padding on that axis.',
    },
    {
      name: 'paddingInlineStart / paddingInlineEnd / paddingBlockStart / paddingBlockEnd',
      type: '0 | 0.5 | 1 | 1.5 | 2 | 3 | 4 | 5 | 6 | 8 | 10',
      defaultValue: '—',
      description: 'Logical single-edge padding; overrides the axis value on that edge only.',
    },
    {
      name: 'isInline',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Uses inline-flex, for centering icons or badges inside a line of text.',
    },
    {
      name: 'children',
      type: 'ReactNode',
      description: 'Content to center.',
    },
  ],
  states: [
    {
      state: 'default',
      behavior: 'A flex container that centers its children according to axis and isInline.',
    },
    { state: 'hover', behavior: 'Not applicable: Center adds no interactive styling.' },
    { state: 'active', behavior: 'Not applicable: it cannot be pressed.' },
    { state: 'focus-visible', behavior: 'Not applicable: it adds no tab stop.' },
    { state: 'disabled', behavior: 'Not applicable: layout containers have no disabled concept.' },
    { state: 'loading', behavior: 'Not applicable: render a Spinner as the centered child.' },
    { state: 'readonly', behavior: 'Not applicable: no input behavior.' },
    { state: 'error', behavior: 'Not applicable: no validation state.' },
    {
      state: 'empty',
      behavior:
        'With no children the container still applies its sizing and padding; it collapses to zero height unless a height or minHeight is given.',
    },
  ],
  a11y: [
    {
      criterion: 'No extra semantics',
      implementation:
        'The component renders a div with no role and no accessible name; headings, landmarks, and labels belong on the content.',
    },
    {
      criterion: 'Reading order (WCAG 1.3.2)',
      implementation:
        'Centering is visual only; the DOM order is unchanged, so assistive technology reads content in source order.',
    },
    {
      criterion: 'Text at zoom (WCAG 1.4.4)',
      implementation:
        'A single-axis vertical center needs a height; if the content is text, allow it to grow (minHeight rather than a fixed height) so it is not clipped at 200% zoom.',
    },
    {
      criterion: 'Reduced motion',
      implementation: 'No animation is added.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-center / [data-axis]',
      description: 'Stable class and reflected axis for theme overrides.',
    },
    {
      hook: 'spacing scale',
      description: 'Padding uses the same 0–10 steps as Section, Stack, and Card.',
    },
  ],
  related: ['stack', 'grid', 'section'],
};

export default doc;
