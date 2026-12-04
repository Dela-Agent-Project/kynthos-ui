import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'stepper',
  name: 'Stepper',
  title: 'Stepper',
  summary:
    'Progress through a sequence of numbered steps, rendered as an ordered list. Earlier steps read as completed, the active step carries aria-current="step", and each step can be a button for non-linear flows. This is the process stepper; the editable number field is NumberStepper.',
  category: 'layout',
  status: 'new',
  batch: 16,
  props: [
    {
      name: 'activeStep',
      type: 'number',
      defaultValue: '—',
      description:
        'Zero-based index of the current step. Lower indexes render as completed, higher ones as upcoming.',
    },
    {
      name: 'children',
      type: 'ReactNode',
      defaultValue: '—',
      description: 'Step elements in order. Each Step needs a step index matching its position.',
    },
    {
      name: 'orientation',
      type: "'horizontal' | 'vertical'",
      defaultValue: "'horizontal'",
      description:
        'Layout direction. Horizontal works for short labels; vertical gives descriptions room.',
    },
    {
      name: 'onStepClick',
      type: '(index: number) => void',
      defaultValue: '—',
      description:
        'Enables non-linear navigation. Every step becomes a button; disabled steps stay focusable and announce aria-disabled but do not activate.',
    },
    {
      name: 'label',
      type: 'string',
      defaultValue: "'Progress'",
      description: 'Accessible name of the ordered list.',
    },
    {
      name: 'density',
      type: "'compact' | 'balanced' | 'spacious'",
      defaultValue: "'balanced'",
      description: 'Spacing between steps. Steps can override it individually.',
    },
    {
      name: 'Step · step / label / description',
      type: 'number / string / ReactNode',
      defaultValue: '— / — / —',
      description:
        'Zero-based index, the step name, and optional supporting text below the label.',
    },
    {
      name: 'Step · indicator',
      type: "'auto' | 'number' | 'none' | ReactNode",
      defaultValue: "'auto'",
      description:
        'auto shows a check for completed steps and the number otherwise; number always shows the number; none leaves only the connector; a node replaces the drawing.',
    },
    {
      name: 'Step · status / isDisabled / isOptional',
      type: "'accent' | 'success' | 'warning' | 'error' / boolean / boolean",
      defaultValue: '— / false / false',
      description:
        'status tints the active indicator; isDisabled keeps the row focusable with aria-disabled but blocks activation; isOptional appends an Optional hint.',
    },
    {
      name: 'Step · endContent / density',
      type: 'ReactNode / density',
      defaultValue: '— / inherited',
      description: 'Trailing content in the label row, and a per-step spacing override.',
    },
  ],
  states: [
    { state: 'completed', behavior: 'Filled accent indicator with a check and an accent connector up to the active step.' },
    { state: 'active', behavior: 'Outlined accent indicator, aria-current="step", and the strongest label contrast.' },
    { state: 'upcoming', behavior: 'Neutral outlined indicator, ink-2 label, and a neutral connector.' },
    { state: 'hover (clickable)', behavior: 'Steps get the shared hover fill; the pointer only changes the row, never the progress.' },
    { state: 'focus-visible', behavior: 'Clickable steps take the 2px accent ring with a 2px offset.' },
    { state: 'disabled', behavior: 'Muted indicator, aria-disabled on the row and button, no hover fill, and no callback.' },
    { state: 'error / warning', behavior: 'The active indicator takes the semantic ink color; aria-current still marks the position.' },
    { state: 'reduced motion', behavior: 'Color transitions are removed; state changes are instant.' },
  ],
  a11y: [
    {
      criterion: 'Ordered sequence (WCAG 1.3.1)',
      implementation:
        'The root is <ol aria-label> with one <li> per step, so the sequence and the total count are announced without extra roles.',
    },
    {
      criterion: 'Current step (WCAG 2.4.8)',
      implementation:
        'The active step writes aria-current="step"; color is a reinforcement, not the only signal.',
    },
    {
      criterion: 'Non-linear navigation (WCAG 2.1.1)',
      implementation:
        'With onStepClick, each step is a native button reachable with Tab and activated by Enter or Space.',
    },
    {
      criterion: 'Disabled steps (WCAG 4.1.2)',
      implementation:
        'Disabled steps keep their place, announce aria-disabled, and ignore activation instead of disappearing.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-stepper / [data-orientation] / [data-density]',
      description: 'Root list direction and spacing.',
    },
    {
      hook: '.kynthos-step / [data-progress] / [data-status] / [data-disabled]',
      description: 'Step state hooks for custom indicator and label colors.',
    },
    {
      hook: '.kynthos-step-indicator / .kynthos-step-connector',
      description: 'Indicator surface and connector fill for each progress state.',
    },
  ],
  related: ['number-stepper', 'progress-bar', 'tabs'],
};

export default doc;
