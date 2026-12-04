import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'app-shell',
  name: 'AppShell',
  title: 'App shell',
  summary:
    'The outer frame of a product: a skip link, an optional announcement banner, a top navigation slot, a side navigation slot, and a main region that becomes the scrolling container. On small screens the side navigation moves into a modal drawer automatically, or you can supply a custom mobile bar. The shell owns layout and focus handoff, not navigation content.',
  category: 'layout',
  status: 'new',
  batch: 20,
  props: [
    {
      name: 'children',
      type: 'ReactNode',
      description: 'Main content, rendered inside the <main> landmark.',
    },
    {
      name: 'topNav',
      type: 'ReactNode',
      description:
        'Top navigation slot. On mobile with the built-in drawer it moves into the compact bar next to the menu button.',
    },
    {
      name: 'sideNav',
      type: 'ReactNode',
      description:
        'Side navigation slot. On mobile it becomes the drawer content unless mobileNav supplies its own content.',
    },
    {
      name: 'banner',
      type: 'ReactNode',
      description: 'System announcement above the top navigation, exposed as a region named Announcement.',
    },
    {
      name: 'mobileNav',
      type: 'false | config | ReactNode',
      defaultValue: 'auto',
      description:
        'false disables the mobile layer; a config object controls the built-in drawer (toggle, open state, content, breakpoint, defaultIsMobile); any other node replaces the mobile bar entirely. Omit it to build a drawer from sideNav automatically.',
    },
    {
      name: 'height',
      type: "'fill' | 'auto'",
      defaultValue: "'fill'",
      description:
        'fill makes the shell viewport-height and scrolls main independently. auto lets the page grow and disables the internal scroll container.',
    },
    {
      name: 'variant',
      type: "'wash' | 'surface' | 'section' | 'elevated'",
      defaultValue: "'elevated'",
      description:
        'Navigation contrast treatment. elevated floats main as a bordered card over an inset wash; section adds a page border; surface keeps everything flat.',
    },
    {
      name: 'contentPadding',
      type: '0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10',
      defaultValue: '0',
      description: 'Padding inside main. Use 0 for tables and maps, 4 for forms and settings pages.',
    },
    {
      name: 'mainId',
      type: 'string',
      defaultValue: 'generated',
      description: 'Id of main and target of the skip link. Generated with useId when omitted.',
    },
    {
      name: 'skipLinkLabel',
      type: 'string',
      defaultValue: "'Skip to content'",
      description: 'Visible-on-focus skip link text.',
    },
    {
      name: 'mainLabel',
      type: 'string',
      description:
        'Optional accessible name for main. Supply it when the page has more than one navigation context.',
    },
    {
      name: '...rest / className',
      type: "React.ComponentProps<'div'>",
      description: 'Other div attributes pass to the shell root; className merges with the layout classes.',
    },
  ],
  states: [
    { state: 'desktop', behavior: 'Side navigation and top navigation are both visible; main has tabIndex -1 unless its content overflows.' },
    { state: 'main overflows', behavior: 'main becomes a focusable scroll container (tabIndex 0) with an inset focus outline, so keyboard users can scroll it.' },
    { state: 'mobile auto drawer', behavior: 'A menu button opens a modal MobileNav drawer built from sideNav; the desktop side navigation is removed from layout.' },
    { state: 'mobile custom', behavior: 'A ReactNode passed to mobileNav replaces the compact bar; the caller owns navigation and focus behavior.' },
    { state: 'mobile disabled', behavior: 'mobileNav=false keeps the desktop side navigation visible on small screens as a fallback and renders no drawer.' },
    { state: 'drawer closing', behavior: 'Switching back to the desktop breakpoint closes an open drawer automatically.' },
    { state: 'skip link focus', behavior: 'The skip link is visually hidden until focused, then moves focus to main without changing the URL hash.' },
  ],
  a11y: [
    {
      criterion: 'Bypass blocks (WCAG 2.4.1)',
      implementation:
        'The first focusable element is a skip link labelled by skipLinkLabel. It focuses main programmatically and prevents the hash jump, so focus order continues inside the content.',
    },
    {
      criterion: 'Landmarks (WCAG 1.3.1)',
      implementation:
        'The shell renders main and an optional banner region named Announcement. Top and side navigation landmarks come from the components you place in those slots.',
    },
    {
      criterion: 'Keyboard scrolling (WCAG 2.1.1)',
      implementation:
        'main joins the Tab order only when its scroll height exceeds its client height. When everything fits it stays at tabIndex -1, so the skip link can still target it without adding a dead stop.',
    },
    {
      criterion: 'Focus management (WCAG 2.4.3)',
      implementation:
        'The built-in drawer traps focus through MobileNav, returns focus to the menu button on close, and closes on Escape through the underlying dialog primitive.',
    },
    {
      criterion: 'Responsive layout (WCAG 1.4.10)',
      implementation:
        'At or below the breakpoint the layout reflows into a single column; the drawer uses modal semantics rather than squeezing a desktop sidebar off-screen.',
    },
  ],
  theming: [
    { hook: '.kynthos-app-shell', description: 'Shell root; background, border and height behavior.' },
    { hook: '.kynthos-app-shell-main', description: 'Scrolling main region; variant elevation and focus outline.' },
    { hook: '.kynthos-app-shell-skip', description: 'Skip link; hidden until focus-visible.' },
    { hook: '.kynthos-app-shell-mobile-bar', description: 'Compact mobile bar holding the menu button and top navigation.' },
    { hook: '[data-height] / [data-variant]', description: 'Layout and contrast hooks for consumer overrides.' },
  ],
  related: ['side-nav', 'mobile-nav', 'layout', 'section'],
};

export default doc;
