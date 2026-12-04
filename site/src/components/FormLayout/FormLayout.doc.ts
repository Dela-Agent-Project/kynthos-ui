import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'form-layout',
  name: 'FormLayout',
  title: 'Form layout',
  summary:
    'A spatial container for form fields: a vertical stack by default, equal grid tracks for horizontal rows, or labels beside inputs. It handles arrangement only; state and submission stay with the form and its fields.',
  category: 'layout',
  status: 'new',
  batch: 10,
  props: [
    {
      name: 'direction',
      type: "'vertical' | 'horizontal' | 'horizontal-labels'",
      defaultValue: "'vertical'",
      description:
        'vertical stacks children with 16px gaps; horizontal gives each child one equal fractional grid track in inline order; horizontal-labels places a label and a control in two columns and collapses to a single column below 640px.',
    },
    {
      name: 'children',
      type: 'ReactNode',
      defaultValue: '—',
      description:
        'Form fields or any block content. Nest a horizontal layout inside a vertical one to pair fields; keep horizontal-labels at the outermost level.',
    },
    {
      name: 'className / style',
      type: 'string / CSSProperties',
      defaultValue: '—',
      description:
        'Merged onto the root. In horizontal-labels direction the grid template (auto 1fr) is applied inline and caller styles win.',
    },
    {
      name: 'native div props',
      type: 'React.ComponentProps<"div">',
      defaultValue: '—',
      description:
        'id, data-* and event handlers pass through. The root renders a div, not a form; wrap it in a native <form> for submission.',
    },
  ],
  states: [
    { state: 'default', behavior: 'Renders a div with kynthos-form-layout and data-direction; no visual skin of its own.' },
    { state: 'hover', behavior: 'Not applicable: layout only.' },
    { state: 'active', behavior: 'Not applicable: layout only.' },
    { state: 'focus-visible', behavior: 'Not applicable: the container is not focusable.' },
    { state: 'disabled', behavior: 'Not applicable: disable fields individually.' },
    { state: 'loading', behavior: 'Not applicable: use a field-level loading state.' },
    { state: 'readonly', behavior: 'Not applicable.' },
    { state: 'error', behavior: 'Not applicable: errors belong to the fields and FormLayout must not color them.' },
    { state: 'empty', behavior: 'Renders an empty container with no minimum height.' },
    { state: 'narrow viewport', behavior: 'horizontal-labels collapses to the vertical stack below 640px.' },
  ],
  a11y: [
    {
      criterion: 'Structure (WCAG 1.3.1)',
      implementation:
        'A plain div adds no landmark or group role, so it does not interrupt the reading order; wrap fields in fieldset/legend or headings when grouping matters.',
    },
    {
      criterion: 'Reading order (WCAG 1.3.2)',
      implementation:
        'The grid keeps DOM order; horizontal tracks are laid out in logical inline order so the visual order matches the source.',
    },
    {
      criterion: 'Resize and zoom (WCAG 1.4.4)',
      implementation:
        'Gaps and tracks are relative; horizontal-labels returns to a single column when space runs out.',
    },
    {
      criterion: 'Labels (WCAG 3.3.2)',
      implementation:
        'FormLayout draws no labels. In horizontal-labels, the caller pairs a real <label htmlFor> with each control as shown in the demo.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-form-layout / [data-direction]',
      description: 'Stable class and a reflected direction attribute for theme or layout overrides.',
    },
    {
      hook: 'spacing',
      description: 'Gaps use the Tailwind 1rem step; no colors or shadows are painted.',
    },
  ],
  related: ['field', 'number-input', 'file-input'],
};

export default doc;
