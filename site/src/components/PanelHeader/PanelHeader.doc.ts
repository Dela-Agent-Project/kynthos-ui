import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'panel-header',
  name: 'PanelHeader',
  title: 'Panel header',
  summary:
    'A fixed-height <header> row for the top of a panel: a bottom border or a plain variant, a title slot, and space for badges or actions. It is layout only; the heading element and every control inside are supplied by the caller.',
  category: 'layout',
  status: 'new',
  batch: 7,
  props: [
    {
      name: 'variant',
      type: "'bordered' | 'plain'",
      defaultValue: "'bordered'",
      description:
        'bordered draws border-b border-line with px-3 and gap-2, separating the header from panel content. plain uses px-2 and gap-1 with no border, for headers that already sit on a divided surface.',
    },
    {
      name: 'size',
      type: "'md' | 'lg'",
      defaultValue: "'md'",
      description:
        'Height step from the control-size tokens: md = h-control-lg (40px), lg = h-control-xl (48px). The value is written as h-control-lg / h-control-xl rather than a raw pixel class, so a size-token change moves every panel header together.',
    },
    {
      name: 'children',
      type: 'ReactNode',
      defaultValue: '—',
      description:
        'Header content: usually a title and one or more actions. Everything is laid out in one flex row with gap from the variant; the component adds no wrapper around children, so a long title should use min-w-0 and truncate, and trailing actions should use shrink-0.',
    },
    {
      name: 'className',
      type: 'string',
      defaultValue: '—',
      description:
        'Appended to the root class list with cn. Use it for distribution (justify-between), width (w-full), or a surrounding surface; do not replace the token height or border with raw values.',
    },
    {
      name: '...rest',
      type: "React.ComponentProps<'header'>",
      defaultValue: '—',
      description:
        'Other native header attributes pass to the root, e.g. id, aria-*, data-testid. The root stays a plain header: the component adds no role, tabIndex, or click handler.',
    },
  ],
  states: [
    {
      state: 'default',
      behavior:
        'A shrink-0 flex row with items-center at h-control-lg (40px). bordered adds px-3, gap-2, and a 1px border-b in border-line; plain adds px-2, gap-1, and no border. The stable class kynthos-panel-header and data-variant / data-size are always present.',
    },
    {
      state: 'hover',
      behavior:
        'Not applicable: the header itself never reacts to the pointer. A control inside brings its own hover styling.',
    },
    {
      state: 'active',
      behavior:
        'Not applicable: the header cannot be pressed. Pressed feedback belongs to the button inside it.',
    },
    {
      state: 'focus-visible',
      behavior:
        'Not applicable at the root: the header is never focusable. Focus moves directly to controls in the row, which show the shared 2px accent outline with 2px offset.',
    },
    {
      state: 'disabled',
      behavior:
        'Not applicable: a layout row has no disabled state. Disable the individual actions; when the whole panel is unavailable, say why in visible copy rather than dimming the header alone.',
    },
    {
      state: 'loading',
      behavior:
        'Not applicable: the header keeps its height while content loads. Put a Spinner or Skeleton in the slot that will hold the eventual content so the row does not jump.',
    },
    {
      state: 'readonly',
      behavior: 'Not applicable: there is no input or editable content in the header.',
    },
    {
      state: 'error',
      behavior:
        'Not applicable: errors belong in Alert or ErrorText inside the panel. Recoloring the header does not identify what failed.',
    },
    {
      state: 'empty',
      behavior:
        'children may be empty and the header still renders at its full height with the border. That produces an empty banner landmark, so the caller should provide at least a title or an action; use a decorative divider instead when no header content exists.',
    },
    {
      state: 'prefers-reduced-motion',
      behavior:
        'Not applicable: there is no animation or transition. A panel that animates open or closed owns that motion and should respect the reduced-motion rule itself.',
    },
    {
      state: 'Keyboard',
      behavior:
        'Not applicable: the header adds no key handling and no Tab stop. Controls inside keep native keyboard behavior; DOM order should match visual order so Tab moves left to right.',
    },
  ],
  a11y: [
    {
      criterion: 'Header landmark (WCAG 1.3.1 / 2.4.1)',
      implementation:
        'Renders a native <header>. At the top level of the page that maps to the banner landmark; inside article, aside, main, nav, or section it becomes the header for that section, not a second page banner. Use it for one panel region, not as a decorative bar.',
    },
    {
      criterion: 'Heading structure stays with the caller (WCAG 1.3.1 / 2.4.6)',
      implementation:
        'The component never renders a heading and never guesses a level. The caller puts a real h2 or h3 inside the row, matching the page outline, so heading navigation in a screen reader finds the panel title. Styled span text is not a heading.',
    },
    {
      criterion: 'Named actions (WCAG 4.1.2 / 2.4.4)',
      implementation:
        'The header supplies no names for its children. Text buttons keep visible labels; icon-only buttons need aria-label. PanelToggle, designed for this slot, derives “Expand/Collapse {label}” itself.',
    },
    {
      criterion: 'Reading order (WCAG 1.3.2)',
      implementation:
        'Children render in DOM order inside one flex row with no absolute positioning or order utilities. Put the title before the actions in the DOM; visual order should not depend on CSS reordering.',
    },
    {
      criterion: 'Contrast (WCAG 1.4.3 / 1.4.11)',
      implementation:
        'border-line is a decorative separation, not the only cue for the panel boundary. Title text uses ink roles and controls use their own token colors; both are verified at 4.5:1 for text and 3:1 for control boundaries.',
    },
    {
      criterion: 'No hidden focus stop (WCAG 2.4.7)',
      implementation:
        'The header adds no tabIndex, role, or key handling, so keyboard users land only on real controls and those controls show the shared focus outline.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-panel-header',
      description:
        'Stable root class on the header; a theme can change padding, border, or alignment for every panel header at once.',
    },
    {
      hook: 'data-variant',
      description:
        'Reflects bordered or plain, so a theme can restyle the divider or padding without changing the API.',
    },
    {
      hook: 'data-size',
      description:
        'Reflects md or lg; themes can adjust height, padding, or type together for each step.',
    },
    {
      hook: '[data-slot="panel-header"]',
      description:
        'Root data-slot; together with kynthos-panel-header it anchors theme selectors and test queries.',
    },
  ],
  related: ['PanelToggle', 'Button'],
};

export default doc;
