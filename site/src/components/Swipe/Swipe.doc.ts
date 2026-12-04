import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'swipe',
  name: 'Swipe',
  title: 'Swipe actions',
  summary:
    'Row actions uncovered by a sideways drag. createSwipe declares the verbs, useSwipeAction attaches the gesture, thresholds, RTL mirroring, controlled open state, and the action panel to any row you render.',
  category: 'controls',
  status: 'new',
  batch: 23,
  props: [
    {
      name: 'createSwipe(options)',
      type: '(options: CreateSwipeOptions) => Swipe',
      description:
        'Pure factory. Declares leading and trailing actions and the swipe behavior. Safe at module scope or on the server; it performs no DOM work and carries no built-in text.',
    },
    {
      name: 'options.leading',
      type: 'SwipeAction[]',
      description:
        'Verbs uncovered by a drag toward the inline end (rightward in LTR). The last entry is the outermost action. Each action is { id, label, icon?, onActivate, isDisabled?, variant?, hasRemoval? }.',
    },
    {
      name: 'options.trailing',
      type: 'SwipeAction[]',
      description:
        'Verbs uncovered by a drag toward the inline start (leftward in LTR). Same shape and ordering as leading.',
    },
    {
      name: 'options.swipeBehavior',
      type: "'reveal' | 'commit'",
      defaultValue: "'reveal'",
      description:
        'reveal rests the row open with real buttons and opens past half the panel; commit slides the row out on a full swipe and fires the single action of that side. A commit side with two or more actions fires none.',
    },
    {
      name: 'useSwipeAction(swipe, options)',
      type: '(swipe, options?) => SwipeRow',
      description:
        'Attaches the swipe to a DOM row. Returns rowRef, rowProps, rowStyle, layer, isOpen, openSide, open, close, and the declared actions. Render layer as a sibling of the row content; the parent must be position: relative and clip inline overflow.',
    },
    {
      name: 'options.itemKey',
      type: 'string | number',
      description: 'Row identity passed back to every onActivate as { id, itemKey }.',
    },
    {
      name: 'options.hasOpen',
      type: 'boolean',
      description:
        'Controlled open state. Omit for gesture-managed state; when provided the component follows the prop and still reports changes through onOpenChange.',
    },
    {
      name: 'options.openSide',
      type: "'leading' | 'trailing'",
      description: 'Which side to show while hasOpen is true. Defaults to trailing, or leading when only leading actions exist.',
    },
    {
      name: 'options.onOpenChange',
      type: '(isOpen: boolean, side: "leading" | "trailing" | null) => void',
      description: 'Reports every open and close, including action taps and Escape.',
    },
    {
      name: 'options.isDisabled',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Blocks the gesture and every action activation for the row.',
    },
  ],
  states: [
    { state: 'default', behavior: 'Closed row; the action layer is inert and hidden from assistive technology.' },
    { state: 'hover', behavior: 'Action buttons use the shared hover surface of their variant.' },
    { state: 'active', behavior: 'Dragging translates the row with no transition; release settles open or closed with the standard duration.' },
    {
      state: 'focus-visible',
      behavior:
        'An open row exposes real buttons; each shows the accent focus ring and Escape closes the row even when focus is outside it.',
    },
    { state: 'disabled', behavior: 'Pointer and keyboard activation are blocked and the layer stays inert.' },
    { state: 'loading', behavior: 'Not applicable; keep progress feedback in the row content or a menu action.' },
    { state: 'readonly', behavior: 'Not applicable; a read-only row simply omits actions.' },
    { state: 'error', behavior: 'Not applicable; errors belong to the action handler and the row content.' },
    {
      state: 'empty',
      behavior: 'A swipe with no actions returns a null layer and no gesture; the row behaves as plain content.',
    },
  ],
  a11y: [
    {
      criterion: 'Keyboard access (WCAG 2.1.1)',
      implementation:
        'A closed row keeps its actions out of the tab order with inert. An open reveal row exposes the buttons of the revealed side only; the other side stays inert and aria-hidden. Escape closes the most recently opened row from anywhere on the page.',
    },
    {
      criterion: 'Swipe is an accelerator, not the only route',
      implementation:
        'The inbox demo puts every verb in a row-end More menu as well, so a mouse or keyboard user can reach Read, Archive and Delete without the gesture; a swipe is never the only route to an action.',
    },
    {
      criterion: 'Direction-aware gestures',
      implementation:
        'Gestures use logical sides. In RTL, dragging left reveals leading actions, and the transform mirrors automatically.',
    },
    {
      criterion: 'Reduced motion (WCAG 2.3.3)',
      implementation:
        'The settle transition is removed under prefers-reduced-motion; the row still reaches its resting position.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-swipe-action / [data-side] / [data-open-side] / [data-slot="swipe-panel"]',
      description: 'Stable classes and state attributes for action buttons and panels.',
    },
    {
      hook: '--kynthos-accent / --kynthos-danger / --kynthos-fill',
      description: 'Action surfaces use the accent, danger, and fill tokens with their on-colors.',
    },
  ],
  related: ['item', 'list', 'button'],
};

export default doc;
