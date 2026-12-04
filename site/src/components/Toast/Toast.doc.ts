import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'toast',
  name: 'Toast',
  title: 'Toast',
  summary:
    'A short, non-modal notification stacked at the top center of the viewport. Declarative and store-free: each Toast owns open/defaultOpen, while ToastProvider and ToastViewport mount once. Radix announces title, description, and action altText through one hidden live region; danger switches that announcement to assertive. There is no entrance or exit animation.',
  category: 'feedback',
  status: 'new',
  batch: 6,
  props: [
    {
      name: 'title',
      type: 'string',
      defaultValue: '—',
      description:
        'Required heading. It is the first part of the announcement and the aria-labelledby target of the card, so keyboard users who Tab to the card hear it as the accessible name.',
    },
    {
      name: 'description',
      type: 'string',
      defaultValue: '—',
      description:
        'Optional supporting line below the title in text-xs text-ink-2. Its id becomes the card aria-describedby, and its text follows the title in the announcement. Long words wrap with overflow-wrap: anywhere instead of widening the card.',
    },
    {
      name: 'tone',
      type: "'neutral' | 'success' | 'danger'",
      defaultValue: "'neutral'",
      description:
        'Visual tone for the leading icon: neutral uses bg-inset + text-ink-2, success uses bg-success-tint + text-success-ink, danger uses bg-danger-tint + text-danger-ink. tone also picks the Radix type: neutral and success are background (polite), danger is foreground (assertive).',
    },
    {
      name: 'open',
      type: 'boolean',
      defaultValue: '—',
      description:
        'Controlled open state, passed to Radix Root. Pair it with onOpenChange; when controlled, the component never flips its own state. The demo keeps one piece of state for several toasts, so opening a new one closes the previous.',
    },
    {
      name: 'defaultOpen',
      type: 'boolean',
      defaultValue: 'true',
      description:
        'Initial state when uncontrolled. Radix defaults to visible, so a mounted Toast shows at once; pass defaultOpen={false} for a toast that starts hidden.',
    },
    {
      name: 'onOpenChange',
      type: '(open: boolean) => void',
      defaultValue: '—',
      description:
        'Called with false when the close button, Escape, a swipe, an action click, or the auto-close timer asks to dismiss. The parent decides whether to apply it.',
    },
    {
      name: 'duration',
      type: 'number',
      defaultValue: '5000 (Provider)',
      description:
        'Auto-close delay in milliseconds; overrides the Provider duration. Infinity disables the timer, and 0 falls back to the Provider value (Radix treats falsy durations as “use the default”). The timer pauses while the pointer is over the viewport, while focus is inside it, or while the window is blurred.',
    },
    {
      name: 'closeLabel',
      type: 'string',
      defaultValue: "'Dismiss notification'",
      description:
        'Accessible name of the built-in icon-only close button. Change it only when the surrounding copy calls the action something else; the icon stays aria-hidden.',
    },
    {
      name: 'children',
      type: 'ReactNode',
      defaultValue: '—',
      description:
        'Custom content below the description, usually ToastAction or a Button. Plain text and controls participate in the announcement except elements Radix excludes (the built-in close, and actions that contribute their altText instead).',
    },
    {
      name: '...rest',
      type: "Omit<React.ComponentProps<typeof ToastPrimitive.Root>, 'type' | 'title'>",
      defaultValue: '—',
      description:
        'Other Radix Root props and native li attributes pass through, for example id, onPause, onResume, onEscapeKeyDown, forceMount, and className. type and the native title attribute are owned by the component; the visible title is the title prop.',
    },
    {
      name: 'ToastProvider label',
      type: 'string',
      defaultValue: "'Notifications'",
      description:
        'Author-localized prefix Radix puts in front of every announcement, joined with a space: “Notifications Grades synced…”. It also tells screen reader users that the interruption is a notification. The Provider must wrap both the toasts and the viewport.',
    },
    {
      name: 'ToastViewport',
      type: 'ol props, hotkey, label',
      defaultValue: "'Notifications ({hotkey})' / F8",
      description:
        'Fixed at the top center (inset-x-0 top-0 mx-auto w-full max-w-md p-4), z-toast, flex column with gap-2. The list itself is pointer-events-none so an empty viewport never blocks the page; each card restores pointer events. Radix exposes the wrapper as a region named “Notifications (F8)” and keeps focus cycling inside it with hidden focus proxies. A Toast renders nothing until a viewport is mounted inside the same Provider.',
    },
    {
      name: 'ToastAction altText',
      type: 'string',
      defaultValue: '—',
      description:
        'Required alternative description for the announcement. Radix excludes the button text from the announcement and reads altText instead, because a screen reader user may not be able to reach the action before the toast closes. Visible children still provide the button accessible name.',
    },
    {
      name: 'ToastAction onClick',
      type: 'MouseEventHandler<HTMLButtonElement>',
      defaultValue: '—',
      description:
        'Runs with the click, then the toast closes: Radix composes Action from Close, so the parent also receives onOpenChange(false). The button is a Button variant=link size=sm rendered as the Radix action.',
    },
  ],
  states: [
    {
      state: 'default',
      behavior:
        'A w-full card inside the top-center viewport: rounded-card, border-line, bg-surface, shadow-overlay, p-3, text-sm. A 20px tone chip sits on the left, the title uses font-medium text-ink, the optional description uses text-xs text-ink-2, and the icon-only close sits at the top right.',
    },
    {
      state: 'hover',
      behavior:
        'The card itself has no hover paint; the close button and any action keep their own Button hover. Hovering the viewport pauses the auto-close timer (Radix listens to pointer movement on the region and on pointerleave resumes unless focus is still inside).',
    },
    {
      state: 'active',
      behavior:
        'No pressed style on the card. The close and action buttons use Button active feedback (scale 95%, except the link variant, which stays put).',
    },
    {
      state: 'focus-visible',
      behavior:
        'The card is focusable (Radix sets tabIndex=0 on the li) and shows a 2px accent outline with a 2px offset. Buttons inside show their own focus ring. Radix does not move focus into a toast when it appears.',
    },
    {
      state: 'disabled',
      behavior:
        'Not applicable: a toast has no disabled prop. To keep one on screen, pass duration={Infinity}; to require a decision before it goes away, control open and ignore onOpenChange until the decision is made.',
    },
    {
      state: 'loading',
      behavior:
        'Not applicable: Toast owns no async work. Put a Button isLoading or a ProgressRing inside children; the card itself never becomes busy.',
    },
    {
      state: 'readonly',
      behavior:
        'Not applicable: there is nothing to edit. Content inside children is the caller’s own interactive surface.',
    },
    {
      state: 'error',
      behavior:
        'Expressed with tone="danger", which maps to Radix type="foreground". The title, description, and action altText are announced politely for neutral/success and assertively for danger; the text must still state what failed, because the icon and tint are decorative.',
    },
    {
      state: 'empty',
      behavior:
        'title is required, so a toast always has a name; description and children are optional. An icon is always rendered for the current tone, so there is no icon-less variant.',
    },
    {
      state: 'auto-close',
      behavior:
        'With a finite duration the card closes itself (Provider default 5000 ms). The timer pauses while the pointer is over the viewport, while focus is inside it, or while the window is blurred, and resumes on pointerleave (when focus is outside), focusout, or window focus. A close requested while focus is inside the card moves focus to the viewport first, so it does not drop to the body.',
    },
    {
      state: 'prefers-reduced-motion',
      behavior:
        'No entrance or exit animation is defined, so there is nothing to shorten: the card appears and disappears at once. Radix’s swipe tracking still follows the pointer; pointer-driven dismissal is not an animation and is unaffected.',
    },
    {
      state: 'Keyboard',
      behavior:
        'Tab reaches the card and its buttons; Radix’s focus proxies keep Tab cycling within the viewport instead of leaking to the page. Escape closes the focused card. F8 is the viewport hotkey: it moves focus to the viewport so keyboard users can reach a notice without tabbing through the page.',
    },
  ],
  a11y: [
    {
      criterion: 'Announcements (WCAG 4.1.3)',
      implementation:
        'Radix renders one visually hidden announcer with role="status" containing the Provider label plus the title, description, and action altText. It is removed about a second after mounting, so later focuses do not re-announce stale text. The visible card is deliberately not a second live region: that would announce every toast twice.',
    },
    {
      criterion: 'Urgency (WCAG 4.1.3)',
      implementation:
        'tone="danger" maps to type="foreground", which sets aria-live="assertive" on the announcer; neutral and success map to background, leaving it polite. The DOM role stays status in both cases, so the verified difference is aria-live, not an alert role. Reserve danger for messages the reader must know now.',
    },
    {
      criterion: 'Title and description association (WCAG 1.3.1)',
      implementation:
        'ToastTitle and ToastDescription ids are wired into the card aria-labelledby and aria-describedby. Keyboard users who land on the card hear the title as its name and the description after it; the announcement reads the same text in the same order.',
    },
    {
      criterion: 'Action name and alternative (WCAG 4.1.2)',
      implementation:
        'ToastAction requires altText. Radix excludes the button from the announcement and reads the altText instead; the visible label remains the button accessible name when the user reaches it. A blank altText makes Radix log an error and render nothing, so always pass a real sentence; the type enforces that the prop exists, not that the string is non-empty.',
    },
    {
      criterion: 'Close button name (WCAG 4.1.2)',
      implementation:
        'The built-in close is an icon-only Button with aria-label, default “Dismiss notification”; the X icon is aria-hidden. Radix marks the button as excluded from the announcement, so the label is not read as part of the message.',
    },
    {
      criterion: 'Keyboard operable (WCAG 2.1.1)',
      implementation:
        'The card is in the Tab order, Escape closes it, and Enter or Space activates the close and action buttons. F8 moves focus to the viewport. Radix’s focus proxies keep Tab inside the viewport while toasts are present, so a long page is not walked through to reach a notice.',
    },
    {
      criterion: 'Focus is not stolen (WCAG 2.4.3)',
      implementation:
        'Showing a toast does not move focus. If a toast closes while focus is inside it, Radix moves focus to the viewport instead of leaving it on a removed element.',
    },
    {
      criterion: 'Contrast (WCAG 1.4.3)',
      implementation:
        'Title uses text-ink and description text-ink-2 on bg-surface; the tone chip uses the same -tint + -ink pairs as Alert, and the icon is decorative. Tone is never the only signal: the title states the outcome in words.',
    },
    {
      criterion: 'Reflow (WCAG 1.4.10)',
      implementation:
        'The viewport is w-full max-w-md with a p-4 gutter, so the card is the full width minus 32px on a 375px screen. The body column is min-w-0 flex-1 and the description wraps anywhere, so long URLs do not force horizontal scrolling.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-toast',
      description:
        'Stable class on the card; themes can change surface, radius, spacing, or typography in one place.',
    },
    {
      hook: '.kynthos-toast-viewport',
      description:
        'Stable class on the viewport list; change position, max width, or stacking gap here.',
    },
    { hook: 'data-tone', description: 'Reflects tone, e.g. [data-tone="danger"].' },
    {
      hook: 'data-slot="toast" / "toast-viewport"',
      description: 'Structural markers for the card and the viewport.',
    },
    {
      hook: 'data-slot="toast-icon" / "toast-title" / "toast-description" / "toast-body"',
      description:
        'Markers for the decorative chip, the title, the description, and the custom children wrapper.',
    },
  ],
  related: ['Alert', 'Button'],
};

export default doc;
