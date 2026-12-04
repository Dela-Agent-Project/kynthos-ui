import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'mobile-nav',
  name: 'MobileNav',
  title: 'Mobile navigation',
  summary:
    'A controlled navigation drawer for small screens: a fixed header with a close button and a scrollable content region, typically holding a SideNav. It does not watch the viewport and renders no toggle of its own; the caller or AppShell decides when it opens.',
  category: 'layout',
  status: 'new',
  batch: 16,
  props: [
    {
      name: 'open / onOpenChange',
      type: 'boolean / (open: boolean) => void',
      defaultValue: '—',
      description:
        'Required controlled pair. The close button, Escape and a scrim press all report false.',
    },
    {
      name: 'children',
      type: 'ReactNode',
      defaultValue: '—',
      description:
        'Drawer content, usually SideNav sections and items. The region scrolls independently of the header.',
    },
    {
      name: 'header',
      type: 'ReactNode',
      defaultValue: '—',
      description:
        'Header content. A string renders as the drawer title and also names the dialog; a node renders as given.',
    },
    {
      name: 'label',
      type: 'string',
      defaultValue: 'header string / "Navigation"',
      description: 'Accessible name of the dialog. Precedence: label, string header, then the default.',
    },
    {
      name: 'width / side',
      type: 'number / "start" | "end"',
      defaultValue: '320 / "start"',
      description:
        'Panel width in pixels and the edge it slides from. Narrow screens keep a page reveal through Drawer.',
    },
    {
      name: 'closeLabel',
      type: 'string',
      defaultValue: "'Close navigation'",
      description: 'Accessible name of the header close button.',
    },
  ],
  states: [
    { state: 'closed', behavior: 'The drawer is not mounted; the page keeps focus and scroll.' },
    { state: 'open', behavior: 'Modal drawer with a scrim, focus inside, and the background scroll locked.' },
    { state: 'scrolling', behavior: 'Only the content region scrolls; the header and close button stay put.' },
    { state: 'focus-visible', behavior: 'The close button takes the accent ring; focus cycles inside the drawer.' },
    { state: 'dismiss', behavior: 'Close button, Escape and the scrim all report onOpenChange(false) and return focus.' },
  ],
  a11y: [
    {
      criterion: 'Modal navigation dialog (WCAG 4.1.2)',
      implementation: 'Radix Dialog provides role="dialog" aria-modal with a name from label or the string header.',
    },
    {
      criterion: 'Keyboard escape (WCAG 2.1.2)',
      implementation: 'Escape and the labelled close button both dismiss the drawer; focus returns to the opener.',
    },
    {
      criterion: 'Orientation (WCAG 1.3.1)',
      implementation:
        'The drawer is a landmark in the dialog, not a replacement for the page navigation; the SideNav inside keeps its own nav label.',
    },
  ],
  theming: [
    { hook: '.kynthos-mobile-nav-header / .kynthos-mobile-nav-close', description: 'Header row and close button styling.' },
    { hook: '.kynthos-mobile-nav', description: 'Root column that splits the fixed header from the scrolling content.' },
  ],
  related: ['side-nav', 'drawer', 'sheet'],
};

export default doc;
