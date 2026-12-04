import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'stack',
  name: 'Stack',
  title: 'Stack',
  summary:
    'One-axis flex layout. Stack defaults to a vertical flow; HStack and VStack are direction presets. Gap, padding, alignment, wrapping, sizing and scrolling are props, so page code rarely needs raw flex classes.',
  category: 'layout',
  status: 'new',
  batch: 8,
  props: [
    {
      name: 'direction',
      type: "'horizontal' | 'vertical'",
      defaultValue: "'vertical'",
      description:
        'Main axis. horizontal flows along the inline axis (left to right in LTR); vertical flows top to bottom.',
    },
    {
      name: 'gap',
      type: '0 | 0.5 | 1 | 1.5 | 2 | 3 | 4 | 5 | 6 | 8 | 10',
      defaultValue: '—',
      description:
        'Space between items on the spacing scale (0.25rem per step). Pass a number expression, e.g. gap={4}, not a string.',
    },
    {
      name: 'padding / paddingInline / paddingBlock',
      type: 'same spacing scale',
      defaultValue: '—',
      description:
        'Inner padding on all sides, then per axis. Axis props override padding on their axis.',
    },
    {
      name: 'paddingInlineStart / paddingInlineEnd / paddingBlockStart / paddingBlockEnd',
      type: 'same spacing scale',
      defaultValue: '—',
      description: 'Per-edge padding. The most specific value wins: edge > axis > padding.',
    },
    {
      name: 'hAlign / vAlign',
      type: "'start' | 'center' | 'end' | 'between' | 'around' | 'evenly' | 'stretch'",
      defaultValue: '—',
      description:
        'Physical-axis alignment. hAlign is the inline axis, vAlign is the block axis; which one is main/cross follows direction.',
    },
    {
      name: 'justify / align',
      type: 'main / cross alignment values',
      defaultValue: '—',
      description:
        'Direction-aware aliases used when hAlign/vAlign are unset: justify is the main axis, align is the cross axis.',
    },
    {
      name: 'wrap',
      type: "'nowrap' | 'wrap' | 'wrap-reverse'",
      defaultValue: "'nowrap'",
      description: 'Whether items may flow onto additional lines.',
    },
    {
      name: 'isScrollable',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Adds overflow: auto so the stack scrolls instead of overflowing its box.',
    },
    {
      name: 'width / height / maxWidth / minHeight',
      type: 'number | string',
      defaultValue: '—',
      description: 'Numbers become px; strings are used as-is. Applied as inline sizing, not utility classes.',
    },
    {
      name: 'as',
      type: 'ElementType',
      defaultValue: "'div'",
      description: 'Polymorphic root, e.g. as="section" or as="ul". The ref and native props follow the rendered element.',
    },
    {
      name: 'className',
      type: 'string',
      defaultValue: '—',
      description: 'Merged last with cn; use it for one-off layout, not to replace token colors.',
    },
  ],
  states: [
    {
      state: 'default',
      behavior: 'A flex container with the requested direction, gap and padding; no visual surface of its own.',
    },
    {
      state: 'hover',
      behavior: 'Not applicable: Stack paints no background and has no pointer behavior.',
    },
    {
      state: 'active',
      behavior: 'Not applicable: Stack is not interactive.',
    },
    {
      state: 'focus-visible',
      behavior: 'Not applicable: Stack never enters the Tab order.',
    },
    {
      state: 'disabled',
      behavior: 'Not applicable: layout has no disabled concept.',
    },
    {
      state: 'loading',
      behavior: 'Not applicable: async state belongs to the content, e.g. Skeleton inside the stack.',
    },
    {
      state: 'readonly',
      behavior: 'Not applicable: no input behavior.',
    },
    {
      state: 'error',
      behavior: 'Not applicable: validation belongs to Field or ErrorText.',
    },
    {
      state: 'empty',
      behavior: 'An empty stack keeps its padding and gap but paints nothing; hide it or render an EmptyState.',
    },
  ],
  a11y: [
    {
      criterion: 'Semantics (WCAG 1.3.1)',
      implementation:
        'The root is a plain div unless as is set. Layout alone adds no role or landmark; callers choose section, nav, ul or another element.',
    },
    {
      criterion: 'Reading order (WCAG 1.3.2)',
      implementation:
        'Flex order is not changed; DOM order stays the reading order. Do not use wrap-reverse to reorder meaningful content.',
    },
    {
      criterion: 'Reflow (WCAG 1.4.10)',
      implementation:
        'No fixed widths are imposed. Sizing props are caller-supplied, and wrapping is available for toolbars at 320px.',
    },
    {
      criterion: 'Keyboard (WCAG 2.1.1)',
      implementation: 'The container adds no tab stops; focus follows the interactive children.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-stack / [data-direction] / [data-wrap]',
      description: 'Stable class and reflected visual props for theme overrides.',
    },
    {
      hook: 'gap and padding utilities',
      description: 'All spacing comes from the Tailwind spacing scale, which is token-driven; no raw pixel values are emitted.',
    },
  ],
  related: ['grid', 'card'],
};

export default doc;
