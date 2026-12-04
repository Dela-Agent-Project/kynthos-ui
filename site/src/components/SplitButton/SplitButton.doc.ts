import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'split-button',
  name: 'SplitButton',
  title: 'Split button',
  summary:
    'One primary action paired with a menu of related actions. Both halves share a single variant and size, so fill, border, text, and height stay identical; the root draws one outer ring and a token-based divider separates the halves. The menu is a DropdownMenu, so menu semantics, keyboard navigation, and focus return come from Radix.',
  category: 'controls',
  status: 'new',
  batch: 6,
  props: [
    {
      name: 'label',
      type: 'string',
      defaultValue: '—',
      description:
        'Visible text of the main action. It is also the main button’s accessible name; the component does not add an icon to it.',
    },
    {
      name: 'onAction',
      type: '() => void',
      defaultValue: '—',
      description:
        'Runs when the main action is clicked, or activated with Enter or Space. It receives no event and is not called when the menu opens. Blocked while the main action is disabled.',
    },
    {
      name: 'menuLabel',
      type: 'string',
      defaultValue: '—',
      description:
        'Required accessible name for the icon-only menu trigger, for example "More save options". The trigger shows only a chevron, so without this name the second button would be unintelligible; the menu itself is named from the same trigger.',
    },
    {
      name: 'children',
      type: 'ReactNode',
      defaultValue: '—',
      description:
        'Menu rows, normally DropdownMenuItem. DropdownMenuSeparator and DropdownMenuLabel can be mixed in. The panel is aligned to the end edge of the control and uses the standard DropdownMenuContent styling.',
    },
    {
      name: 'variant',
      type: "'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'",
      defaultValue: "'primary'",
      description:
        'Visual variant, using the same vocabulary as Button. Both halves take it, and it also chooses the divider token: filled variants use the content-on-fill role, surface variants use the control line. link is intentionally excluded because a split control cannot be inline text.',
    },
    {
      name: 'size',
      type: "'2xs' | 'xs' | 'sm' | 'md' | 'lg' | 'xl'",
      defaultValue: "'md'",
      description:
        'Height step, using the same steps as Button. The menu trigger uses the matching square icon-* size, so the two halves are always the same height. Reflected as data-size on the root.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Disables only the main action with the native disabled attribute: it leaves the Tab order and cannot be clicked, while the menu trigger stays usable. To disable the whole control, also set menuDisabled.',
    },
    {
      name: 'menuDisabled',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Disables only the menu trigger with the native disabled attribute: it leaves the Tab order and never opens the menu, while the main action stays usable. Reflects the same state Radix reads from its trigger.',
    },
    {
      name: 'menuDisabledMessage',
      type: 'string',
      defaultValue: '—',
      description:
        'Why the menu trigger is disabled. Passed to Button disabledMessage, so it becomes a title tooltip plus an sr-only description referenced by aria-describedby. Only used together with menuDisabled.',
    },
    {
      name: 'className',
      type: 'string',
      defaultValue: '—',
      description:
        'Appended to the root class list with cn. The root hugs its content by default; use this for layout such as alignment or width in a toolbar.',
    },
    {
      name: '...rest',
      type: "React.ComponentProps<'div'>",
      defaultValue: '—',
      description:
        'Remaining div props go to the root, including ref, id, data-*, aria-*, and event handlers. The component’s own data-variant and data-size are written last, so they cannot be overridden by the caller.',
    },
  ],
  states: [
    {
      state: 'default',
      behavior:
        'An inline-flex root with rounded-control and one shadow-btn outer ring. The main half is a Button with the left radius; the menu half is the matching icon-* Button with the right radius, a 1px left border, and a chevron. Filled variants use border-on-accent / border-on-danger for the divider; secondary uses border-ink-3 because line-control falls to 2.92:1 against the fill surface in the graphite light theme (dela and delight only just clear 3:1 at 3.00 and 3.13); outline and ghost use border-line-control. No CSS gradient, raw color, or arbitrary value is used.',
    },
    {
      state: 'hover',
      behavior:
        'Each half uses its Button hover treatment: primary and danger move to their dedicated hover fill, secondary to the next surface step, outline and ghost to the shared hover surface. Hovering one half does not paint the other, and the outer ring and divider stay put. Disabled halves do not react.',
    },
    {
      state: 'active',
      behavior:
        'The two halves suppress Button’s own scale so the seam cannot split apart. The root scales to 95% as a single control instead, which keeps the outer ring and divider attached while preserving the pressed feedback users know from Button.',
    },
    {
      state: 'focus-visible',
      behavior:
        'Each half keeps Button’s 2px accent outline with a 2px offset. The outline is drawn per segment: on the facing edges it can cross the divider, so the ring reads as two adjacent focus rectangles if you look closely. Tab moves from the main action to the menu trigger, and only the focused half shows the ring.',
    },
    {
      state: 'disabled',
      behavior:
        'disabled and menuDisabled are independent. A disabled half gets native disabled, opacity 50, a not-allowed cursor, and leaves the Tab order; the other half stays fully interactive. With menuDisabledMessage the menu trigger also carries a title and an accessible description. When only the main action is disabled the root ring stays fully opaque, because the control as a whole is still usable.',
    },
    {
      state: 'loading',
      behavior:
        'Not applicable as a prop: the control has no isLoading state. Async work belongs to the action it runs. Keep the control mounted, disable the main action while the work is pending, and announce progress outside the button; do not replace the visible label with a spinner without a role=status message.',
    },
    {
      state: 'readonly',
      behavior:
        'Not applicable: a button has no read-only mode. To show an action that cannot be taken yet, disable the relevant half and explain the reason with menuDisabledMessage for the menu side.',
    },
    {
      state: 'error',
      behavior:
        'Not applicable: validation errors belong to a form control or an alert outside the control. A failed command should be reported in the page after the menu closes, not by repainting the trigger.',
    },
    {
      state: 'empty',
      behavior:
        'The main action must have a label, and a menu with no children renders an empty panel, which is a caller error. Render the menu half only when there is at least one row; this component always renders both halves.',
    },
    {
      state: 'prefers-reduced-motion',
      behavior:
        'The kynthos base layer drops transition durations to 0.01ms, so the 150ms color transition and the 95% scale happen instantly. Nothing else moves; the menu has no open or close animation.',
    },
    {
      state: 'Keyboard',
      behavior:
        'Tab visits the main action, then the menu trigger. Enter or Space runs the main action. On the trigger, Enter, Space, or ArrowDown opens the menu with the first enabled row focused; ArrowDown/ArrowUp move through rows, Home/End jump to the ends, and printable characters run typeahead. Enter or Space selects a row. Esc closes and returns focus to the trigger; Tab is consumed while the menu is open, so Esc is the documented exit.',
    },
  ],
  a11y: [
    {
      criterion: 'Two-button semantics (WCAG 1.3.1, 4.1.2)',
      implementation:
        'The control is two native buttons, not one button with a hidden menu: the main half is named by its visible label and runs one action, while the menu half has aria-label from menuLabel and carries aria-haspopup="menu", aria-expanded, and aria-controls from Radix. Screen readers announce two distinct controls in Tab order.',
    },
    {
      criterion: 'Accessible name for the icon-only half (WCAG 4.1.2)',
      implementation:
        'The menu trigger shows only a chevron, so menuLabel is required and becomes its aria-label. The chevron is aria-hidden and never joins the name. The menu surface is named from the trigger through Radix’s aria-labelledby.',
    },
    {
      criterion: 'Menu semantics (WCAG 4.1.2)',
      implementation:
        'DropdownMenuContent is role="menu" with menuitem rows; separators are decorative. Focus is trapped inside the open menu by Radix, and disabled rows expose aria-disabled and are skipped by every navigation key.',
    },
    {
      criterion: 'Keyboard operable (WCAG 2.1.1)',
      implementation:
        'Both halves are native buttons reached by Tab. Enter/Space runs the action; Enter, Space, or ArrowDown opens the menu; arrows, Home/End, and typeahead move through rows; Enter/Space selects; Esc closes.',
    },
    {
      criterion: 'Focus return (WCAG 2.4.3)',
      implementation:
        'Esc closes the menu and returns focus to the menu trigger through Radix. Selecting an item closes the menu; focus then follows Radix’s menu close behavior rather than being forced back by this component.',
    },
    {
      criterion: 'Disabled semantics (WCAG 4.1.2)',
      implementation:
        'Each half can be disabled independently with native disabled, so it is announced unavailable and removed from the Tab order without disabling the other half. A reason for the menu side is exposed as a title and as an sr-only description through aria-describedby.',
    },
    {
      criterion: 'Visible focus (WCAG 2.4.7)',
      implementation:
        'focus-visible uses Button’s 2px accent outline with a 2px offset on the focused half. The ring is never the only signal of which half is focused, but it is drawn on the interactive element itself rather than on the root.',
    },
    {
      criterion: 'Divider and contrast (WCAG 1.4.11)',
      implementation:
        'The divider uses token roles rather than a raw color: border-on-accent and border-on-danger are the content-on-fill roles, which the token layer defines at 4.5:1 or better; outline and ghost use border-line-control, the control-boundary role. secondary uses border-ink-3 because border-line-control measures 2.92:1 against the fill surface in the graphite light theme, below the 3:1 non-text floor; delight and dela only reach 3.13 and 3.00. border-ink-3 measures 4.33:1 or better against that surface. The visual check measures the divider against each variant’s button background and fails any result below 3:1.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-split-button',
      description:
        'Stable class on the root. Themes can change the outer radius, shadow, or the root scale here; layout overrides go through className.',
    },
    {
      hook: '.kynthos-split-button-action / .kynthos-split-button-menu',
      description:
        'Stable classes on the two real buttons. Use these to restyle a half without touching Button globally.',
    },
    {
      hook: 'data-variant / data-size on the root',
      description:
        'Reflect the shared variant and size, for example [data-variant="danger"] or [data-size="lg"].',
    },
    {
      hook: '[data-slot="split-button"]',
      description:
        'Root structural marker. The action and menu halves also expose [data-slot="split-button-action"] and [data-slot="split-button-menu"] on zero-box wrappers; the buttons themselves keep Button’s own data-slot="button".',
    },
    {
      hook: 'border-l on the menu half',
      description:
        'The divider is a left border on the menu button. Its color comes from the variant, so re-theming a variant means updating that token role, not writing a raw color.',
    },
    {
      hook: 'nested Button hooks',
      description:
        'Each half is still a .kynthos-button with data-variant and data-size, so existing Button theme rules apply. Avoid setting a second shadow on a half; the root owns the outer ring.',
    },
  ],
  related: ['Button', 'DropdownMenu'],
};

export default doc;
