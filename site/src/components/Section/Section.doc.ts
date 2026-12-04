import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'section',
  name: 'Section',
  title: 'Section',
  summary:
    'A page-level section container with an optional surface, edge dividers, and logical padding. It deliberately ships no title: pair it with Heading or PanelHeader so heading level and landmark naming stay under the page author\'s control. The seven padding props resolve from broad to specific and emit a single final class per edge.',
  category: 'layout',
  status: 'new',
  batch: 20,
  props: [
    {
      name: 'variant',
      type: "'section' | 'transparent' | 'muted'",
      defaultValue: "'section'",
      description:
        'surface background for a normal section, none for a transparent wrapper, inset for a muted band.',
    },
    {
      name: 'dividers',
      type: "Array<'top' | 'bottom' | 'start' | 'end'>",
      description:
        'One or more edge borders using border-line. Logical start and end follow writing direction.',
    },
    {
      name: 'padding',
      type: '0 | 0.5 | 1 | 1.5 | 2 | 3 | 4 | 5 | 6 | 8 | 10',
      defaultValue: '4',
      description: 'Base padding on all four logical edges.',
    },
    {
      name: 'paddingInline / paddingBlock',
      type: 'step',
      defaultValue: 'padding',
      description: 'Logical axis padding. Overrides both edges of that axis.',
    },
    {
      name: 'paddingInlineStart / paddingInlineEnd',
      type: 'step',
      defaultValue: 'paddingInline',
      description: 'One inline edge. Overrides paddingInline on that side only.',
    },
    {
      name: 'paddingBlockStart / paddingBlockEnd',
      type: 'step',
      defaultValue: 'paddingBlock',
      description: 'One block edge. Overrides paddingBlock on that side only.',
    },
    {
      name: 'width / height / maxWidth / minHeight',
      type: 'number | string',
      description:
        'Sizing written as inline styles. Numbers are pixels; strings pass through. style can override any of them.',
    },
    {
      name: '...rest / className',
      type: "React.ComponentProps<'section'>",
      description: 'Section attributes pass through; className merges with the variant and padding classes.',
    },
  ],
  states: [
    { state: 'section', behavior: 'Surface background with 4-step padding on every edge; the default page band.' },
    { state: 'transparent', behavior: 'No background, useful when the parent already paints one.' },
    { state: 'muted', behavior: 'Inset background for secondary bands such as filters or summaries.' },
    { state: 'dividers', behavior: 'Each requested edge gets border-line; combine with variant to separate adjacent bands.' },
    { state: 'padding precedence', behavior: 'A single-edge value beats its axis value, which beats the base padding; only one class per edge is emitted.' },
    { state: 'sizing', behavior: 'width, height, maxWidth and minHeight are applied inline; a style prop wins over generated values.' },
  ],
  a11y: [
    {
      criterion: 'Landmarks (WCAG 1.3.1)',
      implementation:
        'A section without an accessible name has no region role, which is intentional: ordinary page bands should not flood landmark navigation. Add aria-label or aria-labelledby when the section deserves one.',
    },
    {
      criterion: 'Heading structure (WCAG 1.3.1)',
      implementation:
        'Section renders no heading. The page keeps authority over heading level and order, avoiding skipped or duplicated levels inside a generic container.',
    },
    {
      criterion: 'Reading order (WCAG 1.3.2)',
      implementation:
        'Padding and dividers are visual only; DOM order is untouched, so assistive technology reads content in source order.',
    },
    {
      criterion: 'Logical properties (WCAG 1.4.10)',
      implementation:
        'Inline and block padding and start/end dividers follow writing direction, so the same markup mirrors correctly in RTL.',
    },
  ],
  theming: [
    { hook: '.kynthos-section', description: 'Root section; background, border and padding.' },
    { hook: '[data-variant]', description: 'section, transparent or muted styling hook.' },
    { hook: '--kynthos-surface / --kynthos-inset / --kynthos-line', description: 'Tokens behind the background and divider defaults.' },
  ],
  related: ['layout', 'app-shell', 'heading', 'panel-header'],
};

export default doc;
