import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'pagination',
  name: 'Pagination',
  title: 'Pagination',
  summary:
    'A labelled navigation landmark for stepping through pages. Six variants cover numbered pages, a range readout, a compact page readout, dots, an editable page box and prev/next only; an optional native selector changes the page size.',
  category: 'controls',
  status: 'new',
  batch: 13,
  props: [
    {
      name: 'page',
      type: 'number',
      defaultValue: '—',
      description: 'Current page, 1-based, controlled.',
    },
    {
      name: 'onChange',
      type: '(page: number) => void',
      defaultValue: '—',
      description: 'Called with the clamped next page for every control, including the page box.',
    },
    {
      name: 'totalItems / totalPages',
      type: 'number',
      defaultValue: '—',
      description:
        'totalPages wins; otherwise totalItems divided by pageSize gives the count. With neither, only prev/next and the current page render.',
    },
    {
      name: 'pageSize / pageSizeOptions / onPageSizeChange',
      type: 'number / number[] / (pageSize) => void',
      defaultValue: '10 / — / —',
      description:
        'pageSize feeds the count readout. pageSizeOptions shows a native "Per page" select; a change reports the new size and then page 1, matching astryx.',
    },
    {
      name: 'variant',
      type: "'pages' | 'count' | 'compact' | 'dots' | 'input' | 'none'",
      defaultValue: "'pages'",
      description:
        'pages shows a page window with ellipses, count shows "21–30 of 95", compact shows "Page 2 of 8", dots shows 24px dot buttons that wrap in narrow containers, input shows an editable page box, none shows only prev/next.',
    },
    {
      name: 'siblingCount',
      type: 'number',
      defaultValue: '1',
      description: 'Page buttons on each side of the current page in the pages variant.',
    },
    {
      name: 'step',
      type: 'number',
      defaultValue: '1',
      description:
        'Pages moved by prev/next. Clamped to the range; when above 1 the accessible names report the stride.',
    },
    {
      name: 'hasFirstLast',
      type: 'boolean',
      defaultValue: "true for input, false otherwise",
      description: 'Shows first/last buttons. Only meaningful in the input and compact variants; omitted when the page count is unknown.',
    },
    {
      name: 'pageLabel',
      type: 'string',
      defaultValue: "'Page'",
      description: 'Visible label before the page box in the input variant.',
    },
    {
      name: 'size',
      type: "'sm' | 'md'",
      defaultValue: "'md'",
      description: 'Control height 28/32px and text size.',
    },
    {
      name: 'isDisabled / label',
      type: 'boolean / string',
      defaultValue: "false / 'Pagination'",
      description:
        'Disables every control. label names the nav landmark; give each pager on a page its own label.',
    },
  ],
  states: [
    { state: 'default', behavior: 'Field-surface buttons with line-control borders; the current page uses the accent fill and on-accent text.' },
    { state: 'hover', behavior: 'Page and step buttons use the hover surface; the current page uses accent-hover.' },
    { state: 'focus-visible', behavior: '2px accent outline with a 2px offset on every control, including dots.' },
    { state: 'disabled', behavior: 'Prev/next disable at the ends; isDisabled disables everything and uses the inset surface.' },
    { state: 'current', behavior: 'aria-current="page" on the current page button or dot.' },
    { state: 'ellipsis', behavior: 'Decorative ellipsis list items, aria-hidden, between non-adjacent page buttons.' },
    {
      state: 'overflow',
      behavior:
        'Dots wrap instead of forcing one unbreakable row, so the control stays complete in narrow layouts; the input and page-size controls share the 28/32px size scale.',
    },
    { state: 'empty', behavior: 'With no page count only prev/next and the current page render; count/compact readouts fall back to "Page X".' },
    { state: 'reduced motion', behavior: 'Color transitions collapse; no essential motion is lost.' },
  ],
  a11y: [
    {
      criterion: 'Navigation landmark (WCAG 1.3.1)',
      implementation: 'A nav element named by label wraps the control row; page buttons sit inside an ordered list.',
    },
    {
      criterion: 'Current page (WCAG 4.1.2)',
      implementation: 'The current page button carries aria-current="page"; every control has an explicit aria-label.',
    },
    {
      criterion: 'Keyboard (WCAG 2.1.1)',
      implementation:
        'All controls are native buttons, a select and a number input. The page box commits on Enter and on blur and clamps to the valid range.',
    },
    {
      criterion: 'Target size (WCAG 2.5.8)',
      implementation: 'Dots draw a 10px visual dot inside a 24px button, so the hit area meets the 24px minimum.',
    },
    {
      criterion: 'Contrast (WCAG 1.4.3, 1.4.11)',
      implementation: 'Ink on field for controls, on-accent on accent for the current page, line-control for boundaries.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-pagination / .kynthos-pagination-item / -ellipsis / -dot',
      description: 'Stable class names; data-variant, data-size and data-disabled on the root, data-selected on the current page.',
    },
  ],
  related: ['button', 'tabs', 'breadcrumbs'],
};

export default doc;
