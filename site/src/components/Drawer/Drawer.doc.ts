import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'drawer',
  name: 'Drawer',
  title: 'Drawer',
  summary:
    'A side panel that slides in from the inline start or end edge, full height, above the page. It is the side counterpart of Sheet: modal focus handling, scroll lock, Escape and scrim dismissal, and focus return come from Radix Dialog.',
  category: 'overlays',
  status: 'new',
  batch: 16,
  props: [
    {
      name: 'Drawer · open / onOpenChange',
      type: 'boolean / (open: boolean) => void',
      defaultValue: 'uncontrolled',
      description:
        'Controlled open state. Omit both for an uncontrolled drawer driven by DrawerTrigger.',
    },
    {
      name: 'DrawerContent · side',
      type: "'start' | 'end'",
      defaultValue: "'end'",
      description:
        "Edge the panel is anchored to: end is the right edge in LTR (the inspector convention), start is the left. RTL mirroring is not implemented yet.",
    },
    {
      name: 'DrawerContent · width',
      type: 'number | string',
      defaultValue: '400',
      description:
        'Desktop width; numbers are pixels. The panel caps at 100vw minus a 3.5rem reveal so the page stays visible on narrow screens.',
    },
    {
      name: 'DrawerContent · padding',
      type: "'none' | 'sm' | 'md' | 'lg'",
      defaultValue: "'lg'",
      description: 'Content inset: 0, 12px, 16px or 24px (default lg, matching Dialog and Sheet).',
    },
    {
      name: 'DrawerContent · hasScrim / hasCloseButton / closeLabel',
      type: 'boolean / boolean / string',
      defaultValue: 'true / true / "Close"',
      description:
        'hasScrim dims the page. The Radix Overlay is always rendered, so background scroll is locked and pointer interaction is blocked even when hasScrim is false; only the dimming color is removed. The built-in close button can be replaced by your own DrawerClose; closeLabel names it.',
    },
    {
      name: 'DrawerHeader · title / subtitle',
      type: 'ReactNode / ReactNode',
      defaultValue: '— / —',
      description:
        'Title row rendered through DrawerTitle and DrawerDescription, so the dialog is named without extra props.',
    },
    {
      name: 'DrawerHeader · startContent / endContent',
      type: 'ReactNode / ReactNode',
      defaultValue: '— / —',
      description: 'Leading artwork and trailing status content in the title row; the row reserves space for the close button.',
    },
    {
      name: 'DrawerTrigger / DrawerClose',
      type: 'Radix primitives',
      defaultValue: '—',
      description:
        'Open and close wrappers. They inherit aria-haspopup, aria-expanded and focus return from Radix Dialog.',
    },
  ],
  states: [
    { state: 'closed', behavior: 'Nothing stays in the DOM except the trigger; no scroll lock and no hidden focus targets.' },
    { state: 'open', behavior: 'Modal dialog with a scrim, focus moved inside, and background scroll locked.' },
    { state: 'side start / end', behavior: 'The panel sits flush against the chosen viewport edge and reflects data-side.' },
    { state: 'narrow', behavior: 'Width is capped so at least 3.5rem of the page remains visible behind the panel.' },
    { state: 'focus-visible', behavior: 'The close button takes the 2px accent ring; focus is trapped inside the dialog.' },
    { state: 'Escape / scrim click', behavior: 'Both report onOpenChange(false); focus returns to the trigger.' },
  ],
  a11y: [
    {
      criterion: 'Modal dialog (WCAG 4.1.2)',
      implementation:
        'DrawerContent sets aria-modal="true" alongside Radix role="dialog"; DrawerTitle names the dialog and DrawerDescription describes it.',
    },
    {
      criterion: 'Focus containment (WCAG 2.4.3)',
      implementation:
        'Focus moves into the panel on open, Tab and Shift+Tab cycle inside it, and closing returns focus to the trigger.',
    },
    {
      criterion: 'Dismissal (WCAG 2.1.2)',
      implementation:
        'Escape and a successful scrim press both close the drawer; the scrim press waits until the press started and ended on the scrim.',
    },
    {
      criterion: 'Screen reader isolation (WCAG 1.3.1)',
      implementation:
        'Content outside the dialog is marked aria-hidden while it is open, so only the drawer is read.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-drawer / [data-side]',
      description: 'Panel surface, border side and shadow; data-side exposes the anchored edge.',
    },
    {
      hook: '.kynthos-drawer-header / .kynthos-drawer-close',
      description: 'Header spacing, title typography, and the close button hit area.',
    },
  ],
  related: ['sheet', 'dialog', 'mobile-nav'],
};

export default doc;
