import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'side-nav',
  name: 'SideNav',
  title: 'Side navigation',
  summary:
    'A vertical navigation landmark with five zones: header, top content, a scrollable list of sections and items, footer content and a footer icon bar. It collapses to an icon-only rail while keeping every label reachable to screen readers.',
  category: 'layout',
  status: 'new',
  batch: 15,
  props: [
    {
      name: 'header',
      type: 'ReactNode',
      defaultValue: '—',
      description: 'Brand area at the top, normally a SideNavHeading. It stays put while the list scrolls.',
    },
    {
      name: 'topContent',
      type: 'ReactNode',
      defaultValue: '—',
      description: 'Content between the header and the list, for example a create button.',
    },
    {
      name: 'children',
      type: 'ReactNode',
      defaultValue: '—',
      description: 'Sections and items. This is the only region that scrolls.',
    },
    {
      name: 'footer / footerIcons',
      type: 'ReactNode',
      defaultValue: '—',
      description:
        'Footer content above an icon row. The built-in collapse button shares the icon row.',
    },
    {
      name: 'collapsible',
      type: 'boolean | { defaultIsCollapsed?, isCollapsed?, onCollapsedChange?, hasButton?, buttonLabel? }',
      defaultValue: 'false',
      description:
        'true enables an uncontrolled rail with the built-in button. The object form controls the state and can hide the button or name it.',
    },
    {
      name: 'label',
      type: 'string',
      defaultValue: "'Side navigation'",
      description: 'Accessible name of the nav landmark.',
    },
    {
      name: 'width',
      type: 'number | string',
      defaultValue: '16rem expanded / 3.5rem collapsed',
      description: 'Root width override. Collapsing still swaps to the 3.5rem rail unless width is set.',
    },
    {
      name: 'SideNavHeading · heading / subheading / superheading',
      type: 'string / string / string',
      defaultValue: '—',
      description:
        'Product title with optional lines above and below. Each line accepts an href; headerEndContent holds a badge or status.',
    },
    {
      name: 'SideNavSection · title / subtitle / endContent / isHeaderHidden',
      type: 'string / string / ReactNode / boolean',
      defaultValue: "— / — / — / false",
      description:
        'A labelled group. isHeaderHidden keeps the heading for screen readers while hiding it visually.',
    },
    {
      name: 'SideNavItem · label / icon / selectedIcon / isSelected',
      type: 'string / ReactNode / ReactNode / boolean',
      defaultValue: "— / — / — / false",
      description:
        'One destination. isSelected writes aria-current="page"; selectedIcon is the filled variant shown while selected.',
    },
    {
      name: 'SideNavItem · href / onClick / endContent / actions',
      type: 'string / handler / ReactNode / ReactNode',
      defaultValue: '—',
      description:
        'href renders an anchor, otherwise a button. endContent is passive (counts); actions holds interactive row controls and hides in the rail.',
    },
    {
      name: 'SideNavItem · children / collapsible',
      type: 'ReactNode / boolean | { defaultIsCollapsed?, isCollapsed?, onCollapsedChange? }',
      defaultValue: '— / false',
      description:
        'Nested items. collapsible adds the disclosure toggle: the button carries aria-expanded/aria-controls and the group is hidden while closed.',
    },
    {
      name: 'SideNavItem · size / isDisabled',
      type: "'sm' | 'md' | 'lg' / boolean",
      defaultValue: "'md' / false",
      description: 'Row height 28/32/40px. Disabled rows lose href, set aria-disabled and drop out of the tab order.',
    },
    {
      name: 'SideNavCollapseButton · collapsible / label / size',
      type: 'config / string / size',
      defaultValue: '— / — / md',
      description:
        'Renders inside a SideNav from context, or outside when handed the same controlled config. A label switches it from icon-only to a text button.',
    },
  ],
  states: [
    { state: 'default', behavior: 'Surface rail with a border; sections group destinations; the first destination may be selected.' },
    { state: 'hover', behavior: 'Rows take the shared hover fill and move from ink-2 to ink; the selected row keeps its stronger fill.' },
    { state: 'selected', behavior: 'aria-current="page" plus the selected fill and accent icon; position is not carried by color alone.' },
    { state: 'focus-visible', behavior: 'Rows, disclosure toggles and the collapse button share the 2px accent focus ring with a 2px offset.' },
    { state: 'disabled', behavior: 'Muted text, no hover fill, no navigation and aria-disabled; the row stays visible for orientation.' },
    { state: 'collapsed', behavior: 'The rail narrows to 3.5rem, labels and row actions are visually hidden but keep their accessible names.' },
    { state: 'expanded item', behavior: 'The disclosure chevron rotates and the nested group is present; collapsing adds hidden so it leaves the accessibility tree.' },
    { state: 'narrow', behavior: 'The rail keeps its fixed width; the page decides whether to place it in a drawer on small screens.' },
    { state: 'reduced motion', behavior: 'Color and chevron transitions are removed; state changes are instant.' },
  ],
  a11y: [
    {
      criterion: 'Navigation landmark (WCAG 1.3.1)',
      implementation:
        'The root is <nav aria-label>. Multiple navs on a page stay distinguishable by their labels.',
    },
    {
      criterion: 'Current page (WCAG 2.4.8)',
      implementation:
        'isSelected writes aria-current="page" on the link or button, so the current destination is announced rather than inferred from color.',
    },
    {
      criterion: 'Disclosure pattern (WCAG 4.1.2)',
      implementation:
        'A parent item has a separate toggle with aria-expanded and aria-controls. The nested group is hidden while collapsed, so its links leave both the tab order and the accessibility tree.',
    },
    {
      criterion: 'Disabled items (WCAG 4.1.2)',
      implementation:
        'Disabled rows keep their label for orientation, set aria-disabled, drop href and ignore activation.',
    },
    {
      criterion: 'Collapsed rail (WCAG 1.3.1)',
      implementation:
        'Labels and end content are visually hidden with sr-only instead of removed, so the icon-only rail still announces every destination.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-side-nav / [data-collapsed]',
      description: 'Root surface, border and rail width; data-collapsed exposes the narrow state.',
    },
    {
      hook: '.kynthos-side-nav-item / [data-selected] / [data-disabled]',
      description: 'Row fill, text and icon color for default, selected and disabled states.',
    },
    {
      hook: '.kynthos-side-nav-section / .kynthos-side-nav-heading',
      description: 'Section labels and brand block typography.',
    },
  ],
  related: ['top-nav', 'tabs', 'dropdown-menu'],
};

export default doc;
