import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'top-nav',
  name: 'TopNav',
  title: 'Top navigation',
  summary:
    'A horizontal navigation landmark for product-level destinations. Four slots cover brand, primary links, a centered search or tab area, and account actions; items render as links or buttons and mark the current page with aria-current.',
  category: 'layout',
  status: 'new',
  batch: 15,
  props: [
    {
      name: 'heading',
      type: 'ReactNode',
      defaultValue: '—',
      description: 'Brand slot at the left edge, normally a TopNavHeading.',
    },
    {
      name: 'startContent / children',
      type: 'ReactNode',
      defaultValue: '—',
      description:
        'Primary navigation after the brand. children is an alias so the common nav-item pattern is not dropped; startContent wins when both are given.',
    },
    {
      name: 'centerContent',
      type: 'ReactNode',
      defaultValue: '—',
      description:
        'Middle slot for search or tabs. Providing it switches the bar to a three-region layout while the three groups fit one row.',
    },
    {
      name: 'endContent',
      type: 'ReactNode',
      defaultValue: '—',
      description: 'Right-aligned account, search or action controls.',
    },
    {
      name: 'label',
      type: 'string',
      defaultValue: "'Top navigation'",
      description: 'Accessible name of the nav landmark.',
    },
    {
      name: 'TopNavHeading · logo / heading / headingHref',
      type: 'ReactNode / string / string',
      defaultValue: '—',
      description:
        'Brand lockup. superheading and subheading add lines above and below, each with its own optional href; headerEndContent holds a badge or status.',
    },
    {
      name: 'TopNavItem · label / href / isSelected',
      type: 'string / string / boolean',
      defaultValue: "— / — / false",
      description:
        'One destination. href renders an anchor, otherwise a button. isSelected writes aria-current="page" and draws the accent underline.',
    },
    {
      name: 'TopNavItem · icon / isIconOnly / isDisabled',
      type: 'ReactNode / boolean / boolean',
      defaultValue: '— / false / false',
      description:
        'icon sits before the label. isIconOnly hides the text and uses label as the aria-label. Disabled items lose href, set aria-disabled and ignore activation.',
    },
  ],
  states: [
    { state: 'default', behavior: 'Surface bar with a bottom border; items sit on one 40px row with quiet ink-2 text.' },
    { state: 'hover', behavior: 'Items take the shared hover fill and ink text; links keep their underline styling off.' },
    { state: 'selected', behavior: 'aria-current="page", the selected fill and a 2px accent underline at the bar edge.' },
    { state: 'focus-visible', behavior: 'A 2px accent ring with a 2px offset on every item.' },
    { state: 'disabled', behavior: 'Muted and non-interactive; a disabled link keeps role="link" but has no href and aria-disabled.' },
    { state: 'icon-only', behavior: 'A square 40px target with the label as its accessible name and no visible text.' },
    { state: 'three-region', behavior: 'With centerContent the middle slot stays centered while all three groups fit; the bar can wrap on narrow screens.' },
    { state: 'reduced motion', behavior: 'Color transitions are removed; state changes are instant.' },
  ],
  a11y: [
    {
      criterion: 'Navigation landmark (WCAG 1.3.1)',
      implementation: 'The root is <nav aria-label>; the label can be changed when several navs share a page.',
    },
    {
      criterion: 'Current page (WCAG 2.4.8)',
      implementation: 'isSelected writes aria-current="page" on the anchor or button; the underline is a visual duplicate, not the only signal.',
    },
    {
      criterion: 'Icon-only items (WCAG 4.1.2)',
      implementation: 'With isIconOnly the label becomes the aria-label and the text is not rendered, so no unnamed icon buttons appear.',
    },
    {
      criterion: 'Disabled destinations (WCAG 4.1.2)',
      implementation: 'Disabled links keep link semantics with role="link", drop href and set aria-disabled; disabled buttons use the native disabled attribute.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-top-nav',
      description: 'Bar height, surface, border and horizontal padding.',
    },
    {
      hook: '.kynthos-top-nav-item / [data-selected] / [data-disabled]',
      description: 'Item fill, text, underline and disabled treatment.',
    },
    {
      hook: '.kynthos-top-nav-heading',
      description: 'Brand lockup typography and spacing.',
    },
  ],
  related: ['side-nav', 'tabs', 'breadcrumbs'],
};

export default doc;
