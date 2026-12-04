import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'tooltip',
  name: 'Tooltip',
  title: 'Tooltip',
  summary:
    'A short hint attached to one trigger. It opens on hover after a delay and on keyboard focus, closes on Escape, and only supplements the trigger — it never replaces the accessible name the trigger must already have.',
  category: 'overlays',
  status: 'new',
  batch: 2,
  props: [
    {
      name: 'content',
      type: 'ReactNode',
      defaultValue: '—',
      description:
        'The hint itself. One sentence or a small non-interactive fragment; buttons and links do not belong here because focus never moves into a tooltip.',
    },
    {
      name: 'children',
      type: 'ReactElement',
      defaultValue: '—',
      description:
        'The trigger: exactly one focusable element that already has its own accessible name (an icon-only Button needs aria-label). Radix Slot merges the trigger props onto it.',
    },
    {
      name: 'side',
      type: "'top' | 'right' | 'bottom' | 'left'",
      defaultValue: "'top'",
      description: 'Preferred placement; Radix flips to the opposite side when the viewport runs out of room.',
    },
    {
      name: 'align',
      type: "'start' | 'center' | 'end'",
      defaultValue: "'center'",
      description: 'Alignment along the chosen side; it also flips on collisions.',
    },
    {
      name: 'sideOffset',
      type: 'number',
      defaultValue: '6',
      description: 'Gap between the trigger and the tooltip, in pixels.',
    },
    {
      name: 'delay',
      type: 'number',
      defaultValue: '300',
      description:
        'Hover delay in milliseconds before the tooltip opens; keyboard focus opens after a short 100 ms settle delay so a focus-triggered page scroll cannot close the hint immediately. Passed to the internal TooltipProvider, so the value applies to every trigger wrapped by this component.',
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
        'Reports every open or close transition (hover after delay, focus after the settle delay, Escape, outside press) for both controlled and uncontrolled use.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Render the trigger without any tooltip machinery: no Provider, Root, or Portal is mounted. Use it to retire hints (for example after onboarding) without changing the trigger markup.',
    },
    {
      name: 'hideDelay',
      type: 'number',
      defaultValue: '0',
      description:
        'Delays the close after the pointer leaves the trigger and the grace area. Escape, blur, click and pointer-down still close immediately.',
    },
    {
      name: 'focusTrigger',
      type: "'always' | 'auto' | 'never'",
      defaultValue: "'always'",
      description:
        'always opens on keyboard focus (after the 100 ms settle delay), auto only on devices that report hover, never disables focus opening.',
    },
    {
      name: 'touchTrigger',
      type: "'auto' | 'tap' | 'none'",
      defaultValue: "'auto'",
      description:
        'auto keeps the Radix behavior (touch does not open), tap opens on a touch pointer up, none never opens on touch. Use tap for a control whose only job is to reveal the hint.',
    },
    {
      name: 'hasHoverIndication',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Adds a dashed underline and the kynthos-tooltip-trigger-hint class to the trigger, signalling that more text is available.',
    },
    {
      name: 'isEnabled',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Inverse switch for disabled; false mounts no tooltip machinery, like disabled.',
    },
  ],
  states: [
    {
      state: 'default',
      behavior:
        'Closed and absent from the DOM; Radix mounts the portal only after the first open, so a page with many tooltips mounts no layers. The trigger has no permanent aria-describedby.',
    },
    {
      state: 'hover',
      behavior:
        'Opening starts on pointer move over the trigger and waits delay ms. Moving the pointer from the trigger onto the tooltip keeps it open (Radix grace area); leaving both closes it. Disabled tooltips never open.',
    },
    {
      state: 'active',
      behavior:
        'A pointer press on the trigger closes an open tooltip; the press is not consumed, so the trigger still receives its click. The press also suppresses the focus-open that the same press would otherwise cause.',
    },
    {
      state: 'focus-visible',
      behavior:
        'Keyboard or programmatic focus opens after a short 100 ms settle delay (long enough for any focus-triggered scroll to finish), without the hover delay, and the trigger keeps focus. Blur closes it; pointer focus left behind by a press on the trigger does not open it.',
    },
    {
      state: 'disabled',
      behavior:
        'Nothing is mounted: hover, focus, and Escape have no effect, and the trigger keeps its own disabled state and accessible name.',
    },
    {
      state: 'loading',
      behavior: 'Not applicable: the tooltip owns no async work; change content or set disabled when a hint no longer applies.',
    },
    {
      state: 'readonly',
      behavior: 'Not applicable: no input behavior.',
    },
    {
      state: 'error',
      behavior:
        'Not applicable: validation messages belong to Field or visible inline text; a hover-only tooltip must not be the only error message.',
    },
    {
      state: 'empty',
      behavior: 'An empty content renders an empty dark chip; omit the Tooltip instead of passing an empty value.',
    },
    {
      state: 'prefers-reduced-motion',
      behavior: 'No animation or transition is applied, so show and hide are instant under any motion preference.',
    },
    {
      state: 'Keyboard',
      behavior:
        'Tab reaches the trigger and opens the tooltip after the settle delay; Escape closes it; Tab away closes it on blur. The tooltip itself takes no focus, so the Tab order is unchanged.',
    },
  ],
  a11y: [
    {
      criterion: 'Popup role (WAI-ARIA tooltip)',
      implementation:
        'Radix renders role="tooltip" and points the trigger’s aria-describedby at the content id while open; the description link is added on open and removed on close.',
    },
    {
      criterion: 'Accessible name ownership (WCAG 4.1.2)',
      implementation:
        'The trigger supplies its own name; the tooltip adds description only. Never use a tooltip to label an icon-only button — give the button aria-label, and let the tooltip explain, not name.',
    },
    {
      criterion: 'Hover and focus both open (WCAG 2.1.1)',
      implementation:
        'Hover opens after delay ms and keyboard focus opens after a short settle delay; both reveal the same content, so pointer and keyboard users get the same hint without different markup.',
    },
    {
      criterion: 'Keyboard operable (WCAG 2.1.1)',
      implementation:
        'Focus on the trigger opens the tooltip, including when focus scrolls the trigger into view, so keyboard users can read every hint without a pointer.',
    },
    {
      criterion: 'Dismissible (WCAG 1.4.13)',
      implementation: 'Escape closes an open tooltip; pressing the trigger or blurring it also closes it.',
    },
    {
      criterion: 'Hoverable and persistent (WCAG 1.4.13)',
      implementation:
        'The pointer can leave the trigger and move onto the tooltip without closing it, and the tooltip stays visible while hovered.',
    },
    {
      criterion: 'No interactive content (WAI-ARIA tooltip)',
      implementation:
        'Focus never moves into the tooltip and touch cannot open it, so buttons or links inside are unreliable by keyboard and touch. Interactive previews belong in HoverCard.',
    },
    {
      criterion: 'Touch and screen readers',
      implementation:
        'A tap does not open the tooltip (Radix ignores touch pointer movement), and assistive technology only receives the description while it is open. Essential information must stay in visible page text.',
    },
    {
      criterion: 'Contrast (WCAG 1.4.3)',
      implementation:
        'Content uses the --kynthos-tooltip-fg on --kynthos-tooltip-bg pair; the token layer keeps that pair at or above 4.5:1 in light and dark, and shadow-tooltip draws the --kynthos-tooltip-border ring.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-tooltip',
      description: 'Stable class on the content surface; themes can restyle padding, radius, or typography there.',
    },
    {
      hook: '[data-slot="tooltip-content"]',
      description: 'Structural slot marker on the portaled content.',
    },
    {
      hook: 'data-side / data-align',
      description: 'Radix reflects the resolved placement on the content, e.g. [data-side="bottom"].',
    },
    {
      hook: 'data-state',
      description:
        'Radix marks the trigger and content with closed / delayed-open / instant-open, so themes can distinguish a hover-open from a focus-open state.',
    },
  ],
  related: ['HoverCard', 'Button'],
};

export default doc;
