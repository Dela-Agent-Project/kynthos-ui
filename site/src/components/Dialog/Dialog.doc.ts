import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'dialog',
  name: 'Dialog',
  title: 'Dialog',
  summary:
    'One modal task above the page. Radix owns the focus lifecycle: focus moves into the content on open, Tab and Shift+Tab stay inside it, Escape closes, and closing returns focus to the trigger. DialogTitle supplies the required accessible name; DialogDescription is recommended.',
  category: 'overlays',
  status: 'new',
  batch: 2,
  props: [
    { name: 'open', type: 'boolean', defaultValue: '—', description: 'Controlled open state on Dialog (Radix Root). Pair it with onOpenChange; when controlled, the component never flips its own state, the parent does.' },
    { name: 'defaultOpen', type: 'boolean', defaultValue: 'false', description: 'Initial state when uncontrolled. Useful for demos; product flows usually control open.' },
    { name: 'onOpenChange', type: '(open: boolean) => void', defaultValue: '—', description: 'Called with false when Escape, an outside pointer press, or a DialogClose asks to close. The parent decides whether to apply the request.' },
    { name: 'modal', type: 'boolean', defaultValue: 'true', description: 'Radix modal mode: the rest of the page becomes inert and hidden from assistive technology while open. Keep it on for task dialogs.' },
    { name: 'DialogTrigger asChild', type: 'boolean', defaultValue: 'false', description: 'Merges the trigger onto a child such as Button, so a real button with its own styles and keyboard behavior opens the dialog.' },
    { name: 'DialogContent className', type: 'string', defaultValue: '—', description: 'Appended after the surface styles with cn: w-full max-w-lg, rounded-window, border-line, bg-surface, shadow-overlay, p-6, max-h-full. With the built-in close button, children render in an inner overflow-y-auto region so the close button stays in the corner while long content scrolls; hasCloseButton={false} keeps children in the scrolling content itself.' },
    { name: 'DialogContent onEscapeKeyDown', type: '(event: KeyboardEvent) => void', defaultValue: '—', description: 'Fires before Escape closes the dialog. Call event.preventDefault() to keep it open, for example while a request is in flight.' },
    { name: 'DialogContent onOpenAutoFocus', type: '(event: Event) => void', defaultValue: '—', description: 'Fires when focus first enters Content. preventDefault() to choose the initial target yourself; by default Radix focuses the first tabbable element inside. On coarse pointers the content container itself is focused instead, so a phone keyboard does not cover the dialog before the user taps a field.' },
    { name: 'DialogContent onCloseAutoFocus', type: '(event: Event) => void', defaultValue: '—', description: 'Fires when Content unmounts. By default focus returns to the element that opened the dialog (the trigger).' },
    { name: 'DialogTitle', type: 'ReactNode', defaultValue: '—', description: 'Required accessible name. Radix copies its id into the Content aria-labelledby, so the dialog is announced by this visible title.' },
    { name: 'DialogDescription', type: 'ReactNode', defaultValue: '—', description: 'Recommended supporting text. Its id enters the Content aria-describedby, so the description is read after the name.' },
    { name: 'DialogClose', type: 'ReactNode', defaultValue: '—', description: 'Any content that closes the dialog. Use asChild with Button for Cancel and Save; the built-in top-right close button is always rendered as well.' },
  ],
  states: [
    { state: 'default', behavior: 'The scrim covers the viewport (z-scrim, bg-scrim); the surface sits centered in a p-4 layer at z-overlay, w-full max-w-lg, rounded-window, border-line, bg-surface, shadow-overlay, text-ink, capped by max-h-full. Content taller than the viewport scrolls inside an inner overflow-y-auto region instead of overflowing, and the built-in close button stays fixed in the top-right corner.' },
    { state: 'hover', behavior: 'Only the built-in close button reacts: hover:bg-hover and text-ink replace text-ink-2. The surface itself does not change on hover.' },
    { state: 'active', behavior: 'Not applicable: the dialog surface has no pressed style. Buttons inside keep their own active feedback.' },
    { state: 'focus-visible', behavior: 'The built-in close shows a 2px accent outline with a 2px offset; controls inside show their own focus rings. Radix keeps Tab and Shift+Tab inside Content while open.' },
    { state: 'disabled', behavior: 'Not applicable: a dialog is never disabled. To block dismissal, ignore onOpenChange or prevent Escape with onEscapeKeyDown; there is no disabled prop.' },
    { state: 'loading', behavior: 'Not applicable: Dialog owns no async work. Render a busy Button or a role=status line inside Content.' },
    { state: 'readonly', behavior: 'Not applicable: Dialog edits nothing; read-only fields inside are the fields’ responsibility.' },
    { state: 'error', behavior: 'Not applicable: validation belongs to the fields inside Content, not to the dialog.' },
    { state: 'empty', behavior: 'Not applicable: an empty dialog is a content problem; Content still renders the built-in close.' },
    { state: 'prefers-reduced-motion', behavior: 'Not applicable: Dialog adds no entrance or exit animation; Overlay and Content appear and disappear at once, and focus moves happen without motion.' },
    { state: 'Keyboard', behavior: 'Escape requests close (cancellable via onEscapeKeyDown); Tab and Shift+Tab cycle within Content; on close focus returns to the element that opened the dialog (the trigger, or the control that had focus when a controlled dialog opened); Enter and Space activate focused buttons and DialogClose inside.' },
  ],
  a11y: [
    { criterion: 'Dialog name (WCAG 4.1.2)', implementation: 'DialogTitle is required: Radix copies its id into the Content aria-labelledby so the name is the visible title. The test asserts aria-labelledby equals the title id.' },
    { criterion: 'Description (WCAG 1.3.1)', implementation: 'DialogDescription id is wired into the Content aria-describedby; the test asserts the attribute points at the description element.' },
    { criterion: 'Focus containment (WCAG 2.1.2)', implementation: 'Radix FocusScope traps Tab and Shift+Tab inside Content while open, so keyboard focus cannot reach the page behind the dialog.' },
    { criterion: 'Focus return (WCAG 2.4.3)', implementation: 'On close, focus returns to the element that had focus when the dialog opened, provided it is still connected. For Dialog that is the trigger; controlled dialogs without a trigger (AlertDialog, CommandPalette) get the same behavior from DialogContent. The test closes with Escape and asserts the trigger has focus again.' },
    { criterion: 'Escape close (WCAG 2.1.1)', implementation: 'Radix closes on Escape; onEscapeKeyDown can preventDefault to block it. Tests cover both behaviors.' },
    { criterion: 'Close button name (WCAG 4.1.2)', implementation: 'The built-in close is an icon-only button with aria-label="Close"; the icon is aria-hidden so the name stays clean.' },
    { criterion: 'Contrast (WCAG 1.4.3)', implementation: 'Title uses text-ink and description text-ink-2 on bg-surface, both ≥4.5:1 at the token layer; the close icon uses text-ink-2 at rest and text-ink on hover.' },
    { criterion: 'Modal semantics (WCAG 4.1.2)', implementation: 'DialogContent sets aria-modal="true" alongside Radix role="dialog"; Radix also calls hideOthers, so everything outside the content is aria-hidden while open, and the focus trap plus the scrim make the rest of the page inert.' },
  ],
  theming: [
    { hook: '.kynthos-dialog-content', description: 'Stable root class on the dialog surface; themes can adjust width, padding, or background in one place.' },
    { hook: '.kynthos-dialog-close', description: 'Stable class on the built-in icon-only close button.' },
    { hook: 'data-slot="dialog-overlay" / "dialog-content"', description: 'Structural markers for the scrim and the surface.' },
    { hook: 'data-slot="dialog-title" / "dialog-description" / "dialog-close"', description: 'Structural markers for the text and close parts, including a DialogClose used inside Content.' },
  ],
  related: ['Button', 'Card'],
};

export default doc;
