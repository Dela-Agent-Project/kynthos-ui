import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'lightbox',
  name: 'Lightbox',
  title: 'Lightbox',
  summary:
    'A controlled full-screen image viewer built on the Radix Dialog primitive. One image, an optional caption, and a close button sit on a fixed media backing; Escape, a click on the empty area, or the close button dismisses it, while clicking the image or the caption does not. Focus is contained while open and returns to the control that opened it. Gallery paging, zoom, and download controls are out of scope.',
  category: 'overlays',
  status: 'new',
  batch: 6,
  props: [
    { name: 'open', type: 'boolean', defaultValue: '—', description: 'Controlled open state. When false the portal renders nothing; when true the full-screen viewer mounts. There is no defaultOpen: open this from your own control and keep the state in the parent.' },
    { name: 'onOpenChange', type: '(open: boolean) => void', defaultValue: '—', description: 'Called with false when Escape, a click on the empty media area, or the close button asks to close. The parent applies the change; the component never flips open itself.' },
    { name: 'src', type: 'string', defaultValue: '—', description: 'Image source, passed straight to the img. Lightbox loads nothing itself: preload the image before opening if you want to avoid a blank backing, and do not open with an empty string.' },
    { name: 'alt', type: 'string', defaultValue: '—', description: 'Image alt text, forwarded unchanged. Informative images need a description of the content; use an empty string only when the image is purely decorative and the surrounding context already carries the meaning.' },
    { name: 'caption', type: 'ReactNode', defaultValue: '—', description: 'Optional caption shown below the image and wired as the dialog description through Radix Description. Keep it short: the image and caption share one viewport, so a very long caption competes with the image instead of scrolling.' },
    { name: 'className', type: 'string', defaultValue: '—', description: 'Appended to the fixed content layer after the component styles with cn; use it only to adjust the viewer layout, not to replace the media backing or z-index.' },
  ],
  states: [
    { state: 'default', behavior: 'Closed, the portal renders nothing and the page is untouched. Open, a transparent Radix Overlay covers the viewport at fixed inset-0 z-scrim and the content layer sits above it at fixed inset-0 z-overlay with the media backing at 80% (bg-media/80), p-6, and outline-none. The transparent overlay is what carries Radix’s background scroll lock: body gets overflow hidden and data-scroll-locked, so the page behind the viewer cannot move. The image is centered above an optional caption, with max-h-full max-w-full object-contain, rounded-card, and shadow-overlay; the caption uses text-on-media. There is no entrance animation.' },
    { state: 'hover', behavior: 'Only the close button reacts: its translucent on-media fill strengthens from 10% to 20%. The image and caption have no hover style.' },
    { state: 'active', behavior: 'The close button fill strengthens further to 30% while pressed. No other part of the viewer has a pressed style.' },
    { state: 'focus-visible', behavior: 'On open, focus moves to the close button, the only tab stop unless the caption contains focusable content. The close button shows a 2px on-media outline with a 2px offset, which stays visible against the dark media backing. Tab and Shift+Tab cycle within the layer, and the content layer itself is outline-none.' },
    { state: 'disabled', behavior: 'Not applicable: the viewer has no disabled state. Visibility is controlled entirely by open/onOpenChange; a caller that never opens it disables it by omission.' },
    { state: 'loading', behavior: 'Not applicable at the component level: the browser decodes the image and the media backing plus close button render immediately. There is no spinner or skeleton inside the viewer; preload the source or show a loading state on the page before opening.' },
    { state: 'readonly', behavior: 'Not applicable: the viewer edits nothing; it only presents an image and an optional caption.' },
    { state: 'error', behavior: 'A broken src falls back to the browser’s broken-image affordance and the alt text on the media backing. The viewer still closes normally; there is no custom error view, so provide a valid src or handle failures before opening.' },
    { state: 'empty', behavior: 'src is required. An empty string behaves like a broken image, so there is no separate empty layout; do not open the viewer without a source.' },
    { state: 'prefers-reduced-motion', behavior: 'The viewer has no entrance or exit animation, so there is no motion to reduce. The close button’s hover transition is the only transition, and the global reduced-motion rule cuts it to near zero.' },
    { state: 'Keyboard', behavior: 'Escape requests close. Tab and Shift+Tab cycle inside the layer; with a plain caption the close button is the only stop. Enter and Space activate the close button. On close, focus returns to the element that had focus when the viewer opened; if the caption contains focusable content, those items take part in the cycle before the close button.' },
  ],
  a11y: [
    { criterion: 'Dialog name (WCAG 4.1.2)', implementation: 'A visually hidden Radix Title reads "Image preview" and supplies aria-labelledby, so the dialog is announced with a name even when the image alt is empty. The test asserts the dialog is found by that name.' },
    { criterion: 'Image alternative (WCAG 1.1.1)', implementation: 'alt is forwarded unchanged to the img. Informative images need a description of what the image shows; an empty alt is correct only for a decorative image whose meaning is already carried by the caption or the page.' },
    { criterion: 'Description (WCAG 1.3.1)', implementation: 'When caption is present, it is the same element shown below the image: Radix Description renders it through asChild, and its id enters the dialog aria-describedby. When caption is absent, no Description is rendered and no aria-describedby is written, so no dangling id exists; tests cover both.' },
    { criterion: 'Close button name (WCAG 4.1.2)', implementation: 'The icon-only close button has aria-label="Close image preview"; the X icon is aria-hidden so the accessible name stays clean.' },
    { criterion: 'Focus containment and scroll lock (WCAG 2.1.2)', implementation: 'The full-screen content sets aria-modal="true". Radix FocusScope traps Tab and Shift+Tab inside the full-screen layer while open; the test tabs forward and backward and asserts focus stays inside. The Radix Overlay wraps the scrim in RemoveScroll, so while the viewer is open the body is locked (overflow hidden and data-scroll-locked) and the page behind cannot scroll; closing removes the lock and restores the previous position.' },
    { criterion: 'Focus return (WCAG 2.4.3)', implementation: 'Lightbox has no built-in trigger, so it records the element that had focus when the viewer opened and returns focus to it on close, provided that element is still connected. Radix’s own close-focus handler only knows about a Radix Trigger, which is why this small piece is owned by Lightbox. The test closes with Escape and asserts the opening button regains focus.' },
    { criterion: 'Escape and backdrop dismissal (WCAG 2.1.1)', implementation: 'Escape closes through Radix. A pointer click closes only when the event target is the content layer itself, so clicking the image or caption never dismisses it; the check avoids stopPropagation and leaves focus and click defaults intact. The close button provides the explicit affordance.' },
    { criterion: 'Contrast (WCAG 1.4.3)', implementation: 'The media backing is the fixed --kynthos-media black at 80% in both light and dark themes, and the caption, close icon, and focus outline use --kynthos-on-media white. The exact ratio is not asserted in this document; the requirement is that on-media content stays clearly legible in both themes and that the close button’s focus outline is visible on the dark backing.' },
    { criterion: 'Keyboard operable (WCAG 2.1.1)', implementation: 'Every action has a keyboard path: Escape closes, Tab reaches the close button and any caption links, and Enter or Space activates them. The image and caption are not focusable, so the viewer does not add empty stops.' },
    { criterion: 'Reflow (WCAG 1.4.10)', implementation: 'The image uses max-h-full max-w-full object-contain, so a wide or tall image fits the layer at 375px and at 1120px without horizontal scrolling. The caption is limited to the layer width and wraps long tokens.' },
  ],
  theming: [
    { hook: '.kynthos-lightbox', description: 'Stable root class on the fixed content layer; themes can adjust the media backing or layout in one place.' },
    { hook: '.kynthos-lightbox-overlay', description: 'Stable class on the transparent Radix Overlay that owns the body scroll lock; the media backing stays on the content layer.' },
    { hook: '.kynthos-lightbox-close', description: 'Stable class on the icon-only close button.' },
    { hook: 'data-slot="lightbox-overlay" / "lightbox-content" / "lightbox-title" / "lightbox-image" / "lightbox-caption" / "lightbox-close"', description: 'Structural markers for the scrim, content layer, hidden title, image, caption, and close button.' },
    { hook: 'data-has-caption', description: 'Present as "true" when a caption renders; lets a theme adjust the image and caption spacing without inspecting children.' },
    { hook: 'data-state', description: 'Set by Radix to open or closed on the content layer.' },
  ],
  related: ['Dialog', 'Card'],
};

export default doc;
