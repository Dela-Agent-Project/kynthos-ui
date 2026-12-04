import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'toolbar',
  name: 'Toolbar',
  title: 'Toolbar',
  summary:
    'A named toolbar row with start, optional center, and end areas. It owns role="toolbar", a single roving Tab stop, and arrow-key movement in the chosen orientation; size sets a minimum height without forcing child control sizes in 1.0.',
  category: 'layout',
  status: 'new',
  batch: 19,
  props: [
    {
      name: 'label',
      type: 'string',
      defaultValue: '—',
      description: 'Required accessible name, applied as aria-label on the toolbar.',
    },
    {
      name: 'startContent',
      type: 'ReactNode',
      defaultValue: '—',
      description: 'Leading area (left in LTR): back button, title, view switcher.',
    },
    {
      name: 'centerContent',
      type: 'ReactNode',
      defaultValue: '—',
      description:
        'Middle area, centered and allowed to grow. It shares the wrapping row with the sides, so a narrow container wraps instead of overlapping.',
    },
    {
      name: 'endContent',
      type: 'ReactNode',
      defaultValue: '—',
      description: 'Trailing area pushed to the end with ms-auto: filters, secondary actions, primary action.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      defaultValue: "'md'",
      description:
        'Sets min-height (control-sm/md/lg) and data-size for themes. 1.0 does not cascade the size into Button/Input/Tabs; set their sizes explicitly.',
    },
    {
      name: 'gap',
      type: '0 | 0.5 | 1 | 1.5 | 2 | 3 | 4 | 5 | 6 | 8 | 10',
      defaultValue: '1',
      description: 'Gap between items inside each area and between the areas.',
    },
    {
      name: 'orientation',
      type: "'horizontal' | 'vertical'",
      defaultValue: "'horizontal'",
      description:
        'Keyboard direction: Left/Right for horizontal, Up/Down for vertical. Vertical also stacks the areas and writes aria-orientation.',
    },
    {
      name: 'variant',
      type: "'transparent' | 'surface' | 'inset'",
      defaultValue: "'transparent'",
      description: 'Visual chrome: none, a bordered surface card, or an inset background.',
    },
    {
      name: 'dividers',
      type: "Array<'top' | 'bottom' | 'start' | 'end'>",
      defaultValue: '—',
      description: 'Optional border edges drawn with border-line; combine with variant when separating the toolbar from content.',
    },
    {
      name: '...rest / className',
      type: "React.ComponentProps<'div'>",
      defaultValue: '—',
      description: 'Other div attributes pass through; className merges at the end of the class list.',
    },
  ],
  states: [
    { state: 'default', behavior: 'One flex row with start, center and end areas; the first focusable control is the only Tab stop.' },
    { state: 'roving focus', behavior: 'Arrow keys move focus and transfer tabIndex=0; every other control is -1. Home/End jump to the first/last enabled control.' },
    { state: 'disabled child', behavior: 'Natively disabled controls and aria-disabled ones are skipped by arrow navigation; aria-disabled controls still keep a focus stop if nothing else is enabled.' },
    { state: 'vertical', behavior: 'Areas stack, aria-orientation="vertical" is announced, and Up/Down replace Left/Right.' },
    { state: 'variant surface', behavior: 'Bordered rounded-card surface with horizontal padding; the inset variant uses bg-inset instead.' },
    { state: 'wrapping', behavior: 'The row uses flex-wrap; when the center or end area cannot fit it moves to the next line instead of overlapping the start area.' },
  ],
  a11y: [
    {
      criterion: 'Toolbar pattern (WCAG 4.1.2)',
      implementation:
        'role="toolbar" with a required aria-label and aria-orientation for vertical toolbars. A MutationObserver re-initializes roving tabindex when children change.',
    },
    {
      criterion: 'Single Tab stop (WCAG 2.4.3)',
      implementation:
        'Exactly one focusable control has tabIndex=0; Tab leaves the toolbar instead of walking every button. Arrow keys provide the internal movement.',
    },
    {
      criterion: 'Direction clarity (WCAG 1.3.1)',
      implementation: 'The orientation prop matches the visual stack and the arrow keys that move between controls.',
    },
    {
      criterion: 'Visible focus (WCAG 2.4.7)',
      implementation:
        'The toolbar does not replace child focus styles; Button and Input keep the shared accent focus ring.',
    },
  ],
  theming: [
    { hook: '.kynthos-toolbar', description: 'Stable root class; layout, gap and chrome.' },
    { hook: 'data-size / data-variant', description: 'Size and visual chrome hooks for themes; no attribute exists for the divider list.' },
    { hook: '[data-slot="toolbar-start|center|end"]', description: 'Individual areas for alignment and wrapping overrides.' },
  ],
  related: ['overflow-list', 'button', 'segmented-control'],
};

export default doc;
