import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'dropdown-menu',
  name: 'DropdownMenu',
  title: 'Dropdown menu',
  summary:
    'A list of actions attached to a button. Rows are menuitems with one shared highlight for pointer and keyboard, disabled rows stay inert, and Esc closes the menu and returns focus to the trigger.',
  category: 'overlays',
  status: 'new',
  batch: 2,
  props: [
    {
      name: 'DropdownMenu',
      type: 'React.ComponentProps<typeof DropdownMenuPrimitive.Root>',
      defaultValue: '—',
      description:
        'Root and open state. open + onOpenChange make it controlled; defaultOpen sets the initial uncontrolled value; modal (default true) keeps focus inside the menu and blocks pointer events outside it; dir follows the page direction.',
    },
    {
      name: 'DropdownMenuTrigger',
      type: 'asChild?: boolean, disabled?: boolean',
      defaultValue: 'asChild false, disabled false',
      description:
        'Renders a native button by default and carries aria-haspopup="menu", aria-expanded and aria-controls automatically. Use asChild with Button; the menu is labelled by the trigger id, so the trigger needs an accessible name.',
    },
    {
      name: 'DropdownMenuContent',
      type: 'React.ComponentProps<typeof DropdownMenuPrimitive.Content>',
      defaultValue: 'sideOffset 6, collisionPadding 8',
      description:
        'Rendered in a portal at z-overlay. sideOffset is the gap to the trigger; collisionPadding keeps the panel off the viewport edges and flips it when needed. Other Radix Content props pass through (align, side, onEscapeKeyDown, onCloseAutoFocus). Radix names the menu from the trigger; a caller aria-labelledby overrides that name.',
    },
    {
      name: 'DropdownMenuItem',
      type: 'React.ComponentProps<typeof DropdownMenuPrimitive.Item>',
      defaultValue: '—',
      description:
        'One action row with role="menuitem". Render icons or text inside it; do not nest buttons or links in a row. Use onSelect to run the action rather than onClick.',
    },
    {
      name: 'disabled (Item)',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Unavailable row. It keeps its place, exposes aria-disabled and data-disabled, is skipped by arrow keys, Home/End and typeahead, and neither selects nor closes the menu.',
    },
    {
      name: 'onSelect (Item)',
      type: '(event: Event) => void',
      defaultValue: '—',
      description:
        'Runs on click, Enter or Space. Radix closes the menu after the callback; call event.preventDefault() inside it to keep the menu open for follow-up input.',
    },
    {
      name: 'textValue (Item)',
      type: 'string',
      defaultValue: 'row text content',
      description:
        'Text used by typeahead. Set it when the visible label starts with an icon or contains extra text, so typing the first letters still matches.',
    },
    {
      name: 'DropdownMenuSeparator',
      type: 'React.ComponentProps<typeof DropdownMenuPrimitive.Separator>',
      defaultValue: '—',
      description:
        'Decorative divider with role="separator". It is never focusable and is not counted as a menuitem.',
    },
    {
      name: 'DropdownMenuGroup',
      type: 'Group',
      defaultValue: '—',
      description:
        'Groups rows and, with a label prop, renders the label itself and points the group aria-labelledby at it.',
    },
    {
      name: 'DropdownMenuCheckboxItem',
      type: 'CheckboxItem',
      defaultValue: '—',
      description:
        'A row with aria-checked (role="menuitemcheckbox") and a decorative check indicator. Supports checked / onCheckedChange, disabled and onSelect like a native item.',
    },
    {
      name: 'DropdownMenuRadioGroup / DropdownMenuRadioItem',
      type: 'RadioGroup / RadioItem',
      defaultValue: '—',
      description:
        'Single-choice rows with role="menuitemradio" and aria-checked; group takes value and onValueChange.',
    },
    {
      name: 'DropdownMenuSub / SubTrigger / SubContent',
      type: 'Sub',
      defaultValue: '—',
      description:
        'A submenu. SubTrigger draws a trailing chevron; ArrowRight opens, ArrowLeft closes, Escape unwinds one level, and the submenu content uses the same surface tokens. SubContent also shifts horizontally after Radix places it, so a submenu that flips to the left at a narrow viewport still keeps an 8px margin instead of being clipped off-screen.',
    },
    {
      name: 'variant (Item)',
      type: "'default' | 'danger'",
      defaultValue: "'default'",
      description:
        'danger switches the row to danger-ink text and a danger-tint highlight for irreversible actions; it also writes data-variant="danger".',
    },
    {
      name: 'DropdownMenuLabel',
      type: 'React.ComponentProps<typeof DropdownMenuPrimitive.Label>',
      defaultValue: '—',
      description:
        'A small, non-focusable heading for a group of rows. It is not a menuitem; keep it to a word or two and never use it as a selectable action.',
    },
    {
      name: 'children',
      type: 'ReactNode',
      defaultValue: '—',
      description:
        'Compose Trigger, Content and items. Label and Separator are optional; a Content without items renders an empty panel, so do not open a menu with nothing to choose.',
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
        'The trigger is a Button (or the caller’s control); the panel uses bg-surface, border-line, rounded-card, p-1, shadow-overlay and z-overlay, with a 10rem minimum width. Rows are 14px ink text with chip radii and py-1.5.',
    },
    {
      state: 'hover',
      behavior:
        'A highlighted row — whether the pointer is over it or keyboard focus is on it — takes bg-hover plus the 2px accent ring described under focus-visible. Pointer and keyboard share one highlight so the two modes never drift apart.',
    },
    {
      state: 'active',
      behavior:
        'Pressing a row keeps the same bg-hover highlight; there is no separate pressed fill. The action runs on release, and the menu closes unless onSelect prevents the default.',
    },
    {
      state: 'focus-visible',
      behavior:
        'Every highlighted row draws a 2px accent outline with a 2px offset, driven by Radix data-highlighted; the same rule covers pointer hover and keyboard focus. The menu container is outline-none from Radix, so there is no second container ring.',
    },
    {
      state: 'disabled',
      behavior:
        'A disabled row gets data-disabled (opacity-50, pointer-events-none) and aria-disabled; it is skipped by arrow keys, Home/End and typeahead, and pressing it neither runs onSelect nor closes the menu.',
    },
    {
      state: 'loading',
      behavior:
        'Not applicable to the menu itself: selecting closes it. Async work belongs to the action’s own surface (for example a Button with isLoading) or to a status region outside the menu.',
    },
    {
      state: 'readonly',
      behavior: 'Not applicable: a menu has no read-only mode. Use disabled rows for actions that are temporarily unavailable.',
    },
    {
      state: 'error',
      behavior:
        'Not applicable: validation copy belongs to Field or an alert outside the menu. If a command fails after the menu closes, report it in the page, not inside a reopened row.',
    },
    {
      state: 'empty',
      behavior:
        'A menu with no items still renders the panel (min-w-40, p-1) as an empty box. That is a caller error; render the trigger only when there is at least one action.',
    },
    {
      state: 'prefers-reduced-motion',
      behavior:
        'No animation is added: the panel appears and disappears without a transition, so there is nothing to reduce. Radix only repositions it, with the same result under reduced motion.',
    },
    {
      state: 'Keyboard',
      behavior:
        'Enter, Space or ArrowDown on the trigger opens the menu with the first enabled row focused. ArrowDown/ArrowUp move through enabled rows and stop at the ends; Home/End jump to the first/last enabled row; printable characters run typeahead over textValue. Enter or Space selects. Esc closes and returns focus to the trigger. Tab is consumed while the menu is open (Radix keeps focus inside), so Esc is the documented exit.',
    },
  ],
  a11y: [
    {
      criterion: 'Menu semantics (WCAG 4.1.2)',
      implementation:
        'Content is role="menu" with aria-labelledby pointing at the trigger id; rows are role="menuitem"; Label is a plain div and Separator is role="separator". There is no nested interactive content inside a row.',
    },
    {
      criterion: 'Trigger relationship (WCAG 4.1.2)',
      implementation:
        'The trigger always carries aria-haspopup="menu" and a live aria-expanded; aria-controls names the menu only while it is open. Radix owns this wiring, including asChild.',
    },
    {
      criterion: 'Keyboard navigation (WCAG 2.1.1)',
      implementation:
        'ArrowDown/ArrowUp move through enabled rows and stop at the ends; Home/End go to the first/last enabled row; printable characters use typeahead; Enter/Space activate the highlighted row.',
    },
    {
      criterion: 'Escape and focus return (WCAG 2.1.2)',
      implementation:
        'Esc closes the menu through Radix and returns focus to the trigger; an outside click that lands on a focusable control keeps focus there. Tab is consumed inside the open menu, and Esc is the exit.',
    },
    {
      criterion: 'Disabled rows (WCAG 4.1.2)',
      implementation:
        'Disabled rows expose aria-disabled="true" and data-disabled, are removed from the roving-focus model, and cannot select or navigate. They remain visible so the action set stays predictable.',
    },
    {
      criterion: 'Accessible name (WCAG 4.1.2)',
      implementation:
        'The menu is named by the trigger through aria-labelledby, so an icon-only trigger must carry aria-label. Override aria-labelledby on Content only when the trigger cannot name the menu.',
    },
    {
      criterion: 'Focus visibility (WCAG 2.4.7)',
      implementation:
        'Every highlighted row draws a 2px accent ring with a 2px offset and the bg-hover background; pointer hover and keyboard focus share the same token-based treatment, so neither mode is weaker.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-dropdown-menu',
      description: 'Stable class on the Content surface; target the panel as a whole.',
    },
    {
      hook: '[data-slot="dropdown-menu-content"]',
      description: 'Content hook; combine with .kynthos-dropdown-menu or use alone.',
    },
    {
      hook: '[data-slot="dropdown-menu-item"]',
      description: 'Row hook; items also expose data-highlighted and data-disabled from Radix.',
    },
    {
      hook: '[data-highlighted]',
      description: 'Present while a row is highlighted by pointer or keyboard; themes can change the bg-hover treatment.',
    },
    {
      hook: '[data-slot="dropdown-menu-label"]',
      description: 'Group heading hook.',
    },
    {
      hook: '[data-slot="dropdown-menu-separator"]',
      description: 'Divider hook; the line color is bg-line.',
    },
  ],
  related: ['ContextMenu', 'Button'],
};

export default doc;
