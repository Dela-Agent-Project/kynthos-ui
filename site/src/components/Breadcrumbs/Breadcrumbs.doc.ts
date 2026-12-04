import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'breadcrumbs',
  name: 'Breadcrumbs',
  title: 'Breadcrumbs',
  summary:
    'A trail from the root to the current page. It renders a labelled nav landmark with an ordered list, decorative separators and aria-current on the current item, which is auto-detected as the last crumb.',
  category: 'display',
  status: 'new',
  batch: 13,
  props: [
    {
      name: 'Breadcrumbs: children',
      type: 'ReactNode',
      defaultValue: '—',
      description: 'BreadcrumbItem elements. Any other node renders as-is without a separator before it.',
    },
    {
      name: 'Breadcrumbs: separator',
      type: 'ReactNode',
      defaultValue: "'/'",
      description: 'Visual separator between crumbs; it is aria-hidden and never part of the accessible name.',
    },
    {
      name: 'Breadcrumbs: variant',
      type: "'default' | 'supporting'",
      defaultValue: "'default'",
      description: 'supporting uses a smaller text size for dense surfaces such as sidebars.',
    },
    {
      name: 'Breadcrumbs: label',
      type: 'string',
      defaultValue: "'Breadcrumb'",
      description: 'Accessible name of the nav landmark. Give each trail on a page its own label.',
    },
    {
      name: 'BreadcrumbItem: children',
      type: 'ReactNode',
      defaultValue: '—',
      description: 'Label content.',
    },
    {
      name: 'BreadcrumbItem: href',
      type: 'string',
      defaultValue: '—',
      description: 'Renders the crumb as a link. Omit it for the current page and for non-navigable crumbs.',
    },
    {
      name: 'BreadcrumbItem: isCurrent',
      type: 'boolean',
      defaultValue: 'auto (last item)',
      description:
        'Marks the crumb with aria-current="page". When no crumb sets it, the last child is marked automatically; an explicit value anywhere disables that fallback.',
    },
    {
      name: 'BreadcrumbItem: onClick',
      type: 'MouseEventHandler',
      defaultValue: '—',
      description: 'Renders a button when href is absent; useful for in-page trails driven by state.',
    },
    {
      name: 'BreadcrumbItem: startIcon',
      type: 'ReactNode',
      defaultValue: '—',
      description: 'Decorative icon before the label, hidden from assistive tech.',
    },
  ],
  states: [
    { state: 'default', behavior: 'Ink-3 text with the separator between crumbs; the current crumb is ink and medium weight.' },
    { state: 'hover', behavior: 'Links and buttons turn ink and underline; the current crumb has no hover response.' },
    { state: 'focus-visible', behavior: '2px accent outline with a 2px offset on each interactive crumb.' },
    { state: 'current', behavior: 'aria-current="page" on a non-interactive span; no link, no hover.' },
    { state: 'truncated', behavior: 'Each crumb truncates inside its own slot; the trail wraps on narrow widths instead of overflowing.' },
    { state: 'supporting', behavior: 'Smaller text for dense surfaces; the variant is mirrored on the nav and the items.' },
  ],
  a11y: [
    {
      criterion: 'Breadcrumb pattern (WCAG 1.3.1)',
      implementation:
        'A nav landmark named by label wraps an ordered list; each crumb is a list item; separators are aria-hidden list items so they are not announced.',
    },
    {
      criterion: 'Current page (WCAG 4.1.2)',
      implementation:
        'The current crumb renders as a span with aria-current="page", never as a link. The last child is used unless a crumb sets isCurrent explicitly.',
    },
    {
      criterion: 'Keyboard (WCAG 2.1.1)',
      implementation: 'Only link and button crumbs are focusable, in document order; the current crumb is skipped.',
    },
    {
      criterion: 'Contrast (WCAG 1.4.3)',
      implementation: 'crumbs use ink-3 and the current crumb uses ink; both meet 4.5:1 on the page surface in every brand.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-breadcrumbs / .kynthos-breadcrumb-item / .kynthos-breadcrumb-separator',
      description: 'Stable class names; data-variant on the nav, data-current on the current item.',
    },
  ],
  related: ['tabs', 'link', 'pagination'],
};

export default doc;
