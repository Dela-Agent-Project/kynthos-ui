import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'hover-card',
  name: 'HoverCard',
  title: 'Hover card',
  summary:
    'A preview card anchored to one trigger. It opens on hover after a delay or on focus, the pointer can move onto it, and Escape closes it. It is a preview, not a dialog: keep the information it shows available on the page, and never put the only path to an action inside it.',
  category: 'overlays',
  status: 'new',
  batch: 2,
  props: [
    {
      name: 'content',
      type: 'ReactNode',
      defaultValue: '—',
      description:
        'Card body, for example a name, role, and one-line bio. Buttons and links may appear, but they must be optional extras: Radix removes focusable items inside the card from the Tab order.',
    },
    {
      name: 'children',
      type: 'ReactElement',
      defaultValue: '—',
      description:
        'The trigger: one element with its own accessible name, usually the user link itself. Radix Slot merges the trigger props onto it, so the link keeps its href and keyboard behavior.',
    },
    {
      name: 'side',
      type: "'top' | 'right' | 'bottom' | 'left'",
      defaultValue: "'bottom'",
      description: 'Preferred placement; Radix flips to the opposite side when the viewport runs out of room.',
    },
    {
      name: 'align',
      type: "'start' | 'center' | 'end'",
      defaultValue: "'start'",
      description:
        'Alignment along the chosen side. start lines the card up with the beginning of the trigger, which reads as a continuation of the sentence.',
    },
    {
      name: 'sideOffset',
      type: 'number',
      defaultValue: '8',
      description: 'Gap between the trigger and the card, in pixels.',
    },
    {
      name: 'openDelay',
      type: 'number',
      defaultValue: '300',
      description: 'Hover delay in milliseconds before the card opens. A shorter value makes the preview feel immediate; too short and accidental passes open it.',
    },
    {
      name: 'closeDelay',
      type: 'number',
      defaultValue: '150',
      description:
        'Grace period in milliseconds before closing after the pointer leaves the trigger or the card. It gives the pointer time to cross the gap between them.',
    },
    {
      name: 'open',
      type: 'boolean',
      defaultValue: '—',
      description:
        'Controlled open state. When provided, the caller owns the state and must update it from onOpenChange; when omitted, hover, focus, and Escape manage it.',
    },
    {
      name: 'onOpenChange',
      type: '(open: boolean) => void',
      defaultValue: '—',
      description:
        'Reports every open or close request (hover, focus, Escape, outside press) for both controlled and uncontrolled use.',
    },
  ],
  states: [
    {
      state: 'default',
      behavior:
        'Closed and absent from the DOM; the trigger carries data-state="closed". Radix mounts the portal only after the first open.',
    },
    {
      state: 'hover',
      behavior:
        'Entering the trigger schedules an open after openDelay ms. The pointer can move onto the card without closing it; leaving the trigger or the card schedules a close after closeDelay ms, so crossing the gap is safe.',
    },
    {
      state: 'active',
      behavior:
        'Not applicable: the card has no pressed state. Links and buttons inside keep their own active styling, but they are not part of the card’s required path.',
    },
    {
      state: 'focus-visible',
      behavior:
        'Focus on the trigger opens the card after openDelay ms; blur schedules a close after closeDelay ms. Focus is not trapped and never moves into the card on its own.',
    },
    {
      state: 'disabled',
      behavior:
        'No disabled prop: a hover card is optional by nature. Hide it by not rendering it or by controlling open; the trigger stays fully operable either way.',
    },
    {
      state: 'loading',
      behavior: 'Not applicable: the card owns no async work. Render a loading line inside content if the preview is fetched.',
    },
    {
      state: 'readonly',
      behavior: 'Not applicable: no input behavior.',
    },
    {
      state: 'error',
      behavior: 'Not applicable: an error belongs in page text or Field; a hover-only card must not be the only place an error appears.',
    },
    {
      state: 'empty',
      behavior: 'An empty content renders an empty padded card; omit the HoverCard instead of passing an empty value.',
    },
    {
      state: 'prefers-reduced-motion',
      behavior: 'No animation or transition is applied, so show and hide are instant under any motion preference.',
    },
    {
      state: 'Keyboard',
      behavior:
        'Tab to the trigger opens the card after openDelay; Escape closes it. Radix sets tabindex="-1" on focusable items inside the card, so the Tab order continues past the trigger — another reason the card cannot hold required actions.',
    },
  ],
  a11y: [
    {
      criterion: 'Preview, not a dialog (WAI-ARIA)',
      implementation:
        'Radix gives the card no role and does not point aria-describedby at it, and assistive technology may never announce its content. The trigger’s name and every essential fact must exist in page text; the card only repeats or enriches it.',
    },
    {
      criterion: 'Trigger name (WCAG 4.1.2)',
      implementation:
        'The triggering link or button supplies its own accessible name from its text. Do not put the only label inside the card.',
    },
    {
      criterion: 'Keyboard operable (WCAG 2.1.1)',
      implementation:
        'Focus on the trigger opens the card, so keyboard users can read the preview without a pointer. Escape closes it and focus stays on the trigger.',
    },
    {
      criterion: 'No required actions inside (WCAG 2.1.1)',
      implementation:
        'Radix removes focusable items inside the card from the Tab order. Any action offered there must also be reachable elsewhere on the page; the card cannot be the only route.',
    },
    {
      criterion: 'Dismissible (WCAG 1.4.13)',
      implementation: 'Escape closes the card, a press outside closes it, and leaving the trigger and card closes it after closeDelay.',
    },
    {
      criterion: 'Hoverable and persistent (WCAG 1.4.13)',
      implementation: 'The pointer can leave the trigger, cross the gap, and stay on the card without it closing; the card remains while hovered.',
    },
    {
      criterion: 'Touch and screen readers',
      implementation:
        'Radix ignores touch pointer entry, but a tap focuses the trigger and focus opens the card after openDelay, so touch behaviour is not dependable either way. Treat the card as a mouse and keyboard convenience and never as the only way to learn or do something.',
    },
    {
      criterion: 'Contrast (WCAG 1.4.3)',
      implementation:
        'The surface uses text-ink on bg-surface with a border-line edge and shadow-overlay elevation; the token layer keeps body text at or above 4.5:1 in light and dark.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-hover-card',
      description: 'Stable class on the card surface; themes can change width, padding, radius, or elevation there.',
    },
    {
      hook: '[data-slot="hover-card-content"]',
      description: 'Structural slot marker on the portaled card.',
    },
    {
      hook: 'data-side / data-align',
      description: 'Radix reflects the resolved placement on the card, e.g. [data-side="bottom"].',
    },
    {
      hook: 'data-state',
      description: 'Radix marks the trigger and the card with open / closed.',
    },
  ],
  related: ['Tooltip', 'Button'],
};

export default doc;
