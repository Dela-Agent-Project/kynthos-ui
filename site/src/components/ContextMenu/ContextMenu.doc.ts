import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'context-menu',
  name: 'ContextMenu',
  title: 'Context menu',
  summary:
    'A menu for a region, opened at the pointer with a right-click or long press, or from the keyboard with Shift+F10 / the Menu key at the region’s bottom-left. Rows reuse the same menuitem contract as DropdownMenu.',
  category: 'overlays',
  status: 'new',
  batch: 2,
  props: [
    {
      name: 'ContextMenu',
      type: 'React.ComponentProps<typeof ContextMenuPrimitive.Root>',
      defaultValue: '—',
      description:
        'Root and open state. open + onOpenChange make it controlled; modal (default true) keeps focus inside the menu and blocks pointer events outside it; dir follows the page direction. Leave open uncontrolled unless a flow must drive the menu.',
    },
    {
      name: 'ContextMenuTrigger',
      type: 'asChild?: boolean, disabled?: boolean, onKeyDown?: KeyboardEventHandler',
      defaultValue: 'asChild false, disabled false',
      description:
        'Renders a span around the region by default. It suppresses the native context menu and opens this one at the pointer; when disabled it does neither. It adds no role, tabIndex or aria-haspopup. With focus inside the region, Shift+F10 or the Menu key opens at the region’s bottom-left.',
    },
    {
      name: 'ContextMenuContent',
      type: 'React.ComponentProps<typeof ContextMenuPrimitive.Content>',
      defaultValue: 'collisionPadding 8',
      description:
        'Rendered in a portal at z-overlay. Radix anchors the panel’s top-left at the pointer, so sideOffset is not part of its API; collisionPadding 8 keeps the panel inside the viewport and flips it at the edges. Pass aria-label here to name the menu.',
    },
    {
      name: 'ContextMenuItem',
      type: 'React.ComponentProps<typeof ContextMenuPrimitive.Item>',
      defaultValue: '—',
      description:
        'One action row with role="menuitem". Use onSelect for the action; do not nest buttons or links inside a row.',
    },
    {
      name: 'disabled (Item)',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Unavailable row. It exposes aria-disabled and data-disabled, is skipped by arrow keys, Home/End and typeahead, and neither selects nor closes the menu.',
    },
    {
      name: 'onSelect (Item)',
      type: '(event: Event) => void',
      defaultValue: '—',
      description:
        'Runs on click, Enter or Space. Radix closes the menu afterwards; call event.preventDefault() inside it to keep the menu open for follow-up input.',
    },
    {
      name: 'textValue (Item)',
      type: 'string',
      defaultValue: 'row text content',
      description: 'Text used by typeahead when the visible label contains an icon or extra text.',
    },
    {
      name: 'ContextMenuSeparator',
      type: 'React.ComponentProps<typeof ContextMenuPrimitive.Separator>',
      defaultValue: '—',
      description: 'Decorative divider with role="separator"; never focusable and not a menuitem.',
    },
    {
      name: 'ContextMenuLabel',
      type: 'React.ComponentProps<typeof ContextMenuPrimitive.Label>',
      defaultValue: '—',
      description:
        'A small, non-focusable heading for a group of rows. Not a menuitem; keep it short and never use it as an action.',
    },
    {
      name: 'children',
      type: 'ReactNode',
      defaultValue: '—',
      description:
        'Compose Trigger, Content and items. The region content is caller-owned; Label and Separator are optional.',
    },
    {
      name: 'className',
      type: 'string',
      defaultValue: '—',
      description:
        'Merged with cn on each part. Use it for width or layout; do not replace the token colors, radius, or shadow.',
    },
    {
      name: '...rest',
      type: 'primitive props',
      defaultValue: '—',
      description:
        'Each part forwards remaining props to its Radix primitive, including ref, id, aria-* and data-* attributes and event handlers.',
    },
  ],
  states: [
    {
      state: 'default',
      behavior:
        'The panel uses bg-surface, border-line, rounded-card, p-1, shadow-overlay and z-overlay with a 10rem minimum width. A right-click or a 700ms touch/pen press opens it at the pointer and suppresses the native browser menu; a disabled trigger leaves the native menu alone.',
    },
    {
      state: 'hover',
      behavior:
        'A highlighted row — whether the pointer is over it or keyboard focus is on it — takes bg-hover plus the 2px accent ring described under focus-visible. Pointer and keyboard share one highlight so the two modes never drift apart.',
    },
    {
      state: 'active',
      behavior:
        'Pressing a row keeps the same bg-hover highlight; there is no separate pressed fill. The action runs on release and the menu closes unless onSelect prevents the default.',
    },
    {
      state: 'focus-visible',
      behavior:
        'Every highlighted row draws a 2px accent outline with a 2px offset, driven by Radix data-highlighted; the same rule covers pointer hover and keyboard focus. Radix removes the container outline, so there is no second container ring.',
    },
    {
      state: 'disabled',
      behavior:
        'A disabled row gets data-disabled (opacity-50, pointer-events-none) and aria-disabled; it is skipped by arrow keys, Home/End and typeahead, and pressing it neither runs onSelect nor closes the menu.',
    },
    {
      state: 'loading',
      behavior:
        'Not applicable to the menu: selecting closes it. Async work belongs to the action’s own surface or a status region outside the menu.',
    },
    {
      state: 'readonly',
      behavior: 'Not applicable: a menu has no read-only mode. Use disabled rows for temporarily unavailable actions.',
    },
    {
      state: 'error',
      behavior:
        'Not applicable: report a failed command in the page. A menu that cannot be shown because the region is unavailable stays closed.',
    },
    {
      state: 'empty',
      behavior:
        'A menu with no items still renders the panel (min-w-40, p-1) as an empty box. That is a caller error: do not attach a context menu with nothing to choose.',
    },
    {
      state: 'prefers-reduced-motion',
      behavior:
        'No animation is added: the panel appears and disappears without a transition, so there is nothing to reduce. Radix only repositions it, with the same result under reduced motion.',
    },
    {
      state: 'Keyboard',
      behavior:
        'With focus inside the trigger area, Shift+F10 or the Menu key opens the menu at the region’s bottom-left. ArrowDown/ArrowUp move through enabled rows and stop at the ends; Home/End jump to the first/last enabled row; printable characters run typeahead over textValue; Enter or Space selects. Esc closes. Tab is consumed while the menu is open (Radix keeps focus inside), so Esc is the documented exit.',
    },
  ],
  a11y: [
    {
      criterion: 'Menu semantics (WCAG 4.1.2)',
      implementation:
        'Content is role="menu"; rows are role="menuitem"; Separator is role="separator". The trigger region keeps its own semantics and gets no aria-haspopup, because a context menu is not a menu button.',
    },
    {
      criterion: 'Accessible name (WCAG 4.1.2)',
      implementation:
        'There is no trigger label reference to reuse, so give Content an aria-label such as “Card actions”. Without it the menu has no accessible name.',
    },
    {
      criterion: 'Invocation (WCAG 2.1.1)',
      implementation:
        'Right-click and long press open at the pointer; Shift+F10 and the Menu key open at the region’s bottom-left when focus is inside the region. The region itself adds no tab stop, so add tabIndex or a focusable child when keyboard entry must be reachable.',
    },
    {
      criterion: 'Keyboard navigation (WCAG 2.1.1)',
      implementation:
        'ArrowDown/ArrowUp move through enabled rows and stop at the ends; Home/End go to the first/last enabled row; printable characters use typeahead; Enter/Space activate the highlighted row.',
    },
    {
      criterion: 'Focus visibility (WCAG 2.4.7)',
      implementation:
        'Every highlighted row draws a 2px accent ring with a 2px offset and the bg-hover background; pointer hover and keyboard focus share the same token-based treatment, so neither mode is weaker.',
    },
    {
      criterion: 'Escape and focus return (WCAG 2.1.2)',
      implementation:
        'Esc closes the menu through Radix and restores focus to the element focused before it opened; an outside click leaves focus where the user put it. Tab is consumed inside the open menu, and Esc is the exit.',
    },
    {
      criterion: 'Disabled rows (WCAG 4.1.2)',
      implementation:
        'Disabled rows expose aria-disabled="true" and data-disabled, are removed from the roving-focus model, and cannot select or navigate.',
    },
    {
      criterion: 'Pointer position and viewport (WCAG 1.4.10)',
      implementation:
        'The panel opens at the cursor with collisionPadding 8, so it flips or shifts to stay inside the viewport instead of overflowing at the edges.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-context-menu',
      description: 'Stable class on the Content surface; target the panel as a whole.',
    },
    {
      hook: '[data-slot="context-menu-content"]',
      description: 'Content hook; combine with .kynthos-context-menu or use alone.',
    },
    {
      hook: '[data-slot="context-menu-item"]',
      description: 'Row hook; items also expose data-highlighted and data-disabled from Radix.',
    },
    {
      hook: '[data-highlighted]',
      description: 'Present while a row is highlighted by pointer or keyboard; themes can change the bg-hover treatment.',
    },
    {
      hook: '[data-slot="context-menu-label"]',
      description: 'Group heading hook.',
    },
    {
      hook: '[data-slot="context-menu-separator"]',
      description: 'Divider hook; the line color is bg-line.',
    },
  ],
  related: ['DropdownMenu', 'Card'],
};

export default doc;
