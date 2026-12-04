import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'table',
  name: 'Table',
  title: 'Table',
  summary:
    'A native table for structured data. The 1.0 subset covers the core table, row selection, sortable headers and pagination; two modes are supported: pass data plus column definitions, or compose the header, body and footer yourself. Filtering, tree rows, column resizing and virtualization are deliberately out of scope.',
  category: 'display',
  status: 'new',
  batch: 18,
  props: [
    {
      name: 'data',
      type: 'T[]',
      defaultValue: '—',
      description:
        'Rows for the data mode. Omit it and pass children instead to compose the table manually. The generic T extends Record<string, unknown> so the default column keys are type-checked.',
    },
    {
      name: 'columns',
      type: 'TableColumn<T>[]',
      defaultValue: 'keys of the first row',
      description:
        'Column definitions: key (field name), header, width, align, renderCell and sortable. When omitted, each key of the first row becomes a column with the key as its header.',
    },
    {
      name: 'idKey',
      type: "keyof T | ((item: T) => string | number)",
      defaultValue: 'row index',
      description:
        'Stable row identity for selection and React keys. A field name or a function; without it the index is used, which breaks selection when rows are reordered.',
    },
    {
      name: 'selection',
      type: 'TableSelection<T>',
      defaultValue: '—',
      description:
        'Controlled row selection: selectedKeys, onSelectionChange, optional getRowLabel and isRowSelectable. Renders a select-all checkbox with mixed state, a checkbox per selectable row, and aria-selected on selected rows. The table never mutates selectedKeys itself.',
    },
    {
      name: 'sort',
      type: "{ sortKey: string; direction: 'asc' | 'desc' } | null",
      defaultValue: '—',
      description:
        'Controlled sort state. A sortable header writes aria-sort only for the active column; unsorted columns have no aria-sort.',
    },
    {
      name: 'onSortChange',
      type: '(sort: TableSort | null) => void',
      defaultValue: '—',
      description:
        'Required for sorting to be interactive. Clicking a sortable header cycles asc → desc → none and reports the next state; the table never sorts data itself.',
    },
    {
      name: 'pagination',
      type: 'TablePagination',
      defaultValue: '—',
      description:
        'Controlled pagination rendered below the table with the shared Pagination component: page, totalPages or totalItems, pageSize, onPageChange and an optional nav label.',
    },
    {
      name: 'density',
      type: "'compact' | 'balanced' | 'spacious'",
      defaultValue: "'balanced'",
      description: 'Cell padding and font size. compact is 2/1 + text-xs, balanced 3/2 + text-sm, spacious 4/3 + text-sm.',
    },
    {
      name: 'dividers',
      type: "'rows' | 'columns' | 'grid' | 'none'",
      defaultValue: "'rows'",
      description: 'Which cell edges draw border-line: horizontal rows, vertical columns, both, or none.',
    },
    {
      name: 'isStriped',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Tints odd body rows with bg-inset to help horizontal tracking. In manual mode, pass isStriped to each TableRow.',
    },
    {
      name: 'hasHover',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Adds a bg-hover row treatment for pointer devices. Visual affordance only; the table still has no row click handler.',
    },
    {
      name: 'verticalAlign',
      type: "'middle' | 'top' | 'bottom'",
      defaultValue: "'middle'",
      description: 'Vertical alignment for header and body cells.',
    },
    {
      name: 'textOverflow',
      type: "'wrap' | 'truncate'",
      defaultValue: "'wrap'",
      description:
        'truncate adds max-w-0 + truncate to body cells so long values ellipsize inside their column. Columns with a fixed pixel() width keep that width and only get the ellipsis treatment; the full value should still be available in a tooltip or detail view.',
    },
    {
      name: 'label',
      type: 'string',
      defaultValue: '—',
      description:
        'Accessible name for the table. When the wrapper becomes a scrollable region because of horizontal overflow, the same name labels that region.',
    },
    {
      name: 'emptyState',
      type: 'ReactNode',
      defaultValue: '<EmptyState title="No data" />',
      description: 'Content for zero rows, spanning all columns. Prefer a specific message over the default.',
    },
    {
      name: 'rowIndexStart / rowCount',
      type: 'number',
      defaultValue: '1 / —',
      description:
        'aria-rowindex for the first body row and aria-rowcount for the total row count, for paged or virtualized sources. rowCount is only written when provided.',
    },
    {
      name: 'children',
      type: 'ReactNode',
      defaultValue: '—',
      description:
        'Manual mode: TableHeader / TableBody / TableFooter containing TableRow, TableHeaderCell and TableCell. Rows must live inside a section; a table with direct tr children gets an implicit tbody from the browser.',
    },
    {
      name: 'TableHeaderCell / TableCell · align',
      type: "'start' | 'center' | 'end'",
      defaultValue: "'start'",
      description: 'Text alignment for the cell. Header cells set scope="col" by default.',
    },
    {
      name: 'proportional() / pixel()',
      type: 'width helpers',
      defaultValue: 'proportional(1)',
      description:
        'proportional(n) shares the space left after fixed columns, with a 6rem readability floor; pixel(n) sets an exact pixel width. Widths are applied through colgroup. When any pixel() width is present the table switches to table-layout: fixed, so explicit widths survive narrow containers and the outer scroll region carries the overflow instead of compressing columns.',
    },
  ],
  states: [
    { state: 'default', behavior: 'Balanced density, row dividers, no striping or hover; header cells use bg-inset and text-ink-2.' },
    { state: 'empty', behavior: 'A single full-width cell renders the empty state, kept inside the table so the header and column widths stay stable.' },
    { state: 'selected row', behavior: 'Row checkbox is checked and the row carries aria-selected="true"; the select-all box is mixed when only some rows are selected.' },
    { state: 'sorted', behavior: 'The active column header carries aria-sort="ascending" or "descending" and swaps its icon; clicking again clears the sort.' },
    { state: 'horizontal overflow', behavior: 'The scroll wrapper becomes a named region with tabIndex=0; without overflow it stays out of the Tab order. Pixel columns keep their width and the region scrolls instead of squeezing columns below their declared size.' },
    { state: 'disabled row', behavior: 'Rows excluded by isRowSelectable render no checkbox and are ignored by select-all; the table itself has no disabled state.' },
    { state: 'paged', behavior: 'Pagination sits below the table and reports page changes upward; the data slice is the caller’s responsibility.' },
    { state: 'prefers-reduced-motion', behavior: 'No table animation; only the shared focus and hover color transitions are inherited.' },
  ],
  a11y: [
    {
      criterion: 'Native table semantics (WCAG 1.3.1)',
      implementation:
        'Renders a real <table> with <th scope="col"> headers and <td> cells, so screen readers can navigate by row and column without ARIA grid emulation.',
    },
    {
      criterion: 'Sortable header (WCAG 4.1.2)',
      implementation:
        'The header label is a real button; the current direction is exposed through aria-sort on the th. The button itself is not given aria-sort, which is only valid on the column header.',
    },
    {
      criterion: 'Selection (WCAG 4.1.2)',
      implementation:
        'Checkboxes use Radix Checkbox semantics with visible or aria-label names (“Select all rows”, “Select row N” or getRowLabel). Selected rows expose aria-selected; select-all reports mixed with aria-checked="mixed".',
    },
    {
      criterion: 'Keyboard reachability (WCAG 2.1.1)',
      implementation:
        'Sort buttons and checkboxes are native tab stops. When the table overflows horizontally, the scroll container joins the Tab order so keyboard users can scroll it; otherwise it stays out.',
    },
    {
      criterion: 'Row actions (WCAG 2.1.1)',
      implementation:
        'There is no onRowClick: put a link or button in a cell so every action has a real role, keyboard behavior and accessible name.',
    },
    {
      criterion: 'Contrast (WCAG 1.4.3)',
      implementation:
        'Header text uses text-ink-2 and body text uses text-ink on surface/inset backgrounds; dividers are decorative border-line only.',
    },
  ],
  theming: [
    { hook: '.kynthos-table / .kynthos-table-scroll', description: 'Root table and overflow wrapper; border radius and border color live here.' },
    { hook: '[data-density] / [data-slot="table-cell"]', description: 'Per-cell padding and typography through the density map.' },
    { hook: 'th[aria-sort]', description: 'Active sort column; swap the icon or background without touching behavior.' },
    { hook: '[data-slot="table-row"][aria-selected="true"]', description: 'Selected row styling hook.' },
  ],
  related: ['pagination', 'checkbox', 'empty-state', 'item'],
};

export default doc;
