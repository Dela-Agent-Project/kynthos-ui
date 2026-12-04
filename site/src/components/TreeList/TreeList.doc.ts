import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'tree-list',
  name: 'TreeList',
  title: 'Tree list',
  summary:
    'A hierarchical list following the WAI-ARIA tree view pattern: role="tree" and role="treeitem", aria-level, aria-expanded, roving tabindex and arrow-key navigation. Items take icons, descriptions, trailing content, links and initial expansion state.',
  category: 'display',
  status: 'new',
  batch: 15,
  props: [
    {
      name: 'items',
      type: 'TreeListItemData[]',
      defaultValue: '—',
      description:
        'Recursive data. Each item has id, label, optional description, startContent, endContent, children, href/target, isDisabled, isSelected and isExpanded.',
    },
    {
      name: 'density',
      type: "'compact' | 'balanced' | 'spacious'",
      defaultValue: "'balanced'",
      description: 'Row height 28/32/40px and text size.',
    },
    {
      name: 'variant',
      type: "'lineGuides' | 'noGuides'",
      defaultValue: "'lineGuides'",
      description:
        'lineGuides draws a connector line per nesting level; noGuides keeps the indentation without lines.',
    },
    {
      name: 'header',
      type: 'ReactNode',
      defaultValue: '—',
      description:
        'Visible title above the tree; it names the tree through aria-labelledby. Without it, pass label.',
    },
    {
      name: 'label',
      type: 'string',
      defaultValue: '—',
      description: 'Accessible name used when no header is provided.',
    },
    {
      name: 'onSelect',
      type: '(item: TreeListItemData) => void',
      defaultValue: '—',
      description:
        'Called when a row is activated by click, Enter or Space. Parent rows toggle expansion first and then report.',
    },
    {
      name: 'items[].onClick',
      type: '(event) => void',
      defaultValue: '—',
      description: 'Per-row activation callback, called with the mouse or keyboard event that activated it.',
    },
    {
      name: 'items[].href / target',
      type: 'string / string',
      defaultValue: '—',
      description:
        'Renders a hidden anchor in the row and triggers it on activation, so navigation works from click and keyboard without a second tab stop.',
    },
    {
      name: 'items[].isExpanded',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Initial expansion for a parent row. Expansion afterwards is managed internally.',
    },
  ],
  states: [
    { state: 'default', behavior: 'One row per node, indented by nesting level; parents with children show a chevron.' },
    { state: 'hover', behavior: 'Rows take the shared hover fill; the chevron and trailing content stay put.' },
    { state: 'selected', behavior: 'aria-selected="true" plus the selected fill and medium weight.' },
    { state: 'focus-visible', behavior: 'The roving treeitem draws the 2px accent ring; only one row sits in the Tab order at a time.' },
    { state: 'expanded', behavior: 'aria-expanded="true", the chevron points down and the child group is present.' },
    { state: 'collapsed', behavior: 'aria-expanded="false", the chevron points right and the child group is hidden, leaving the accessibility tree.' },
    { state: 'disabled', behavior: 'aria-disabled, muted, still reachable by arrow keys for orientation but never activates.' },
    { state: 'leaf rows', behavior: 'When any item is expandable, leaf rows reserve the chevron column so labels line up.' },
    { state: 'reduced motion', behavior: 'Chevron rotation and color transitions are removed.' },
  ],
  a11y: [
    {
      criterion: 'Tree view pattern (WCAG 4.1.2)',
      implementation:
        'role="tree" with a name from header or label; every row is role="treeitem" with aria-level and parents expose aria-expanded.',
    },
    {
      criterion: 'Keyboard model (WCAG 2.1.1)',
      implementation:
        'ArrowDown/ArrowUp move through visible rows, Home/End jump to the ends, ArrowRight expands or enters children, ArrowLeft collapses or returns to the parent, Enter/Space activates.',
    },
    {
      criterion: 'Roving tabindex (WCAG 2.4.3)',
      implementation:
        'Exactly one visible row has tabIndex 0; the rest are -1 and focus is moved programmatically, so Tab enters and leaves the tree once.',
    },
    {
      criterion: 'Selected and disabled rows (WCAG 4.1.2)',
      implementation:
        'isSelected writes aria-selected. Disabled rows set aria-disabled and ignore activation while staying reachable by arrow keys.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-tree-list / [data-density] / [data-variant]',
      description: 'Row metrics and guide treatment.',
    },
    {
      hook: '.kynthos-tree-list-row / [data-selected] / [data-disabled]',
      description: 'Row fill, text and disabled treatment.',
    },
    {
      hook: '.kynthos-tree-list-chevron / [data-state]',
      description: 'Expansion indicator; data-state is "expanded" or "collapsed".',
    },
  ],
  related: ['side-nav', 'pagination', 'breadcrumbs'],
};

export default doc;
