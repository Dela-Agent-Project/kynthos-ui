import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'select',
  name: 'Select',
  title: 'Select',
  summary:
    'A combobox for choosing one value from a list. The trigger matches Input outline at sm/md/lg heights, the list is a portalled listbox with one shared highlight for pointer and keyboard, and the selected row carries a Check mark.',
  category: 'forms',
  status: 'new',
  batch: 3,
  props: [
    {
      name: 'Select',
      type: 'React.ComponentProps<typeof SelectPrimitive.Root>',
      defaultValue: '—',
      description:
        'Root and selection state. value + onValueChange make it controlled; defaultValue sets the initial uncontrolled value; open + onOpenChange control the list; disabled, required and name follow the native form contract. Radix naming is kept as-is. When Field wraps Select, the id and aria-* injected on the root are forwarded to SelectTrigger instead of disappearing on a wrapper that renders no DOM.',
    },
    {
      name: 'SelectTrigger',
      type: 'size, icon, hasClear, clearLabel, plus native button props',
      defaultValue: 'size "md"; hasClear false',
      description:
        'The combobox button. size is sm, md or lg (28/32/40px, the same steps as Input and Button). icon replaces the default ChevronDown; it is wrapped in SelectIcon, which is aria-hidden. hasClear adds a clear button inside the trigger while a value exists; clearing reports an empty string through onValueChange and returns focus to the trigger. clearLabel names that button (default "Clear selection"). Give the trigger an accessible name with aria-label or aria-labelledby.',
    },
    {
      name: 'SelectSearch',
      type: '{ value, onValueChange, inputLabel?, placeholder?, ...input props }',
      defaultValue: 'inputLabel "Search options"; placeholder "Search..."',
      description:
        'A search field for the panel header. Radix Select has no built-in filtering, so the caller filters the items from the query and renders SelectEmpty when nothing matches. Printable keys and Space stop propagation so Radix typeahead cannot steal them; arrows, Enter and Escape still reach the list.',
    },
    {
      name: 'SelectEmpty',
      type: 'React.ComponentProps<"div">',
      defaultValue: "children 'No options'",
      description:
        'Presentational empty row for the panel, marked role="presentation" so it is not treated as an option. Wrap it in an aria-live region if the empty result must be announced.',
    },
    {
      name: 'SelectValue',
      type: '{ placeholder?: ReactNode }',
      defaultValue: '—',
      description:
        'Shows the current value inside the trigger. Radix portals the selected item text into this span, so the value truncates instead of widening the trigger. placeholder renders when nothing is selected and must not be used as the field label.',
    },
    {
      name: 'SelectIcon',
      type: 'React.ComponentProps<typeof SelectPrimitive.Icon>',
      defaultValue: '—',
      description:
        'Decorative layout and color wrapper for the trigger indicator. Radix marks it aria-hidden, so it never enters the accessible name. SelectTrigger already renders it around the default chevron.',
    },
    {
      name: 'SelectContent',
      type: 'React.ComponentProps<typeof SelectPrimitive.Content>',
      defaultValue: 'position "popper", sideOffset 6, collisionPadding 8',
      description:
        'The portalled listbox panel at z-overlay. position="popper" anchors it below the trigger; the default Radix item-aligned mode overlays the selected row instead. sideOffset is the gap to the trigger; collisionPadding keeps the panel off the viewport edges and flips it when needed.',
    },
    {
      name: 'SelectItem',
      type: '{ value: string, disabled?: boolean, textValue?: string }',
      defaultValue: '—',
      description:
        'One option with role="option". value is required and is what onValueChange receives. disabled keeps the row visible but inert. textValue overrides the text used by typeahead when the visible label starts with an icon or extra text.',
    },
    {
      name: 'SelectGroup',
      type: 'React.ComponentProps<typeof SelectPrimitive.Group>',
      defaultValue: '—',
      description:
        'Groups related options under one label. The group is labelled by the SelectLabel inside it through aria-labelledby, so screen readers announce the group as options move.',
    },
    {
      name: 'SelectLabel',
      type: 'React.ComponentProps<typeof SelectPrimitive.Label>',
      defaultValue: '—',
      description:
        'Small heading for a group, in ink-3. It is not an option: it is never focused, never selected, and is skipped by the keyboard.',
    },
    {
      name: 'SelectSeparator',
      type: 'React.ComponentProps<typeof SelectPrimitive.Separator>',
      defaultValue: '—',
      description:
        'Purely decorative divider. Radix renders it as an aria-hidden div with no role, so assistive technology skips it; it only separates option groups visually. Use it between groups that share no label; inside a group, the visible label already separates them. If a screen-reader-visible boundary is required, give the groups labels instead of relying on this line.',
    },
    {
      name: 'children / composition',
      type: 'ReactNode',
      defaultValue: '—',
      description:
        'Compose Trigger, Value and Content. Items live inside Content; Group, Label and Separator are optional. A Content without items opens an empty panel, which is a caller error.',
    },
    {
      name: 'className',
      type: 'string',
      defaultValue: '—',
      description:
        'Merged with cn on each part, after component styles, so utility classes can be overridden. Use it for width and layout; do not replace the token colors, radius or shadow.',
    },
    {
      name: '...rest',
      type: 'primitive props',
      defaultValue: '—',
      description:
        'Every part forwards remaining props to its Radix primitive, including ref, data-* attributes and event handlers. Select Root is the exception: it intercepts id and aria-* and passes them to SelectTrigger, because Root renders no DOM of its own; SelectItem consumes the current value to write aria-selected.',
    },
  ],
  states: [
    {
      state: 'default',
      behavior:
        'The trigger mirrors Input outline at md: bg-field, a line-control border, rounded-control, h-control-md and ink text; the placeholder uses ink-3. The panel uses bg-surface, border-line, rounded-card, p-1, min-w-40, shadow-overlay and z-overlay, and scrolls inside 24rem when the list is long.',
    },
    {
      state: 'hover',
      behavior:
        'Hovering the trigger strengthens its border from line-control to ink-3. Hovering an option gives it the shared highlight: bg-hover plus the 2px accent ring described under focus-visible. Pointer and keyboard use one highlight, so the two modes never drift apart.',
    },
    {
      state: 'active',
      behavior:
        'Pressing the trigger opens the list on pointer down; pressing an option selects it on release, so dragging off cancels. There is no separate pressed fill, and no pressed scale is added to the trigger.',
    },
    {
      state: 'focus-visible',
      behavior:
        'The trigger takes a 2px accent outline with a 2px offset. A highlighted option draws the same 2px accent outline with a 2px offset over bg-hover, driven by Radix data-highlighted, so the active row is visible without relying on the fill alone.',
    },
    {
      state: 'disabled',
      behavior:
        'A disabled trigger is a native disabled button: opacity-50, cursor-not-allowed, out of the Tab order, and it does not open. A disabled option keeps its place, exposes aria-disabled and data-disabled, is skipped by arrows, Home/End and typeahead, and cannot change the value.',
    },
    {
      state: 'loading',
      behavior:
        'Not applicable: Radix Select has no loading state and the list is either open or closed. While options load, show a disabled trigger plus a status line outside it, then enable the trigger; do not open an empty list as a stand-in for loading.',
    },
    {
      state: 'readonly',
      behavior:
        'Not applicable: Radix Select has no read-only mode. For a value that must not change, render static text instead; use disabled only when the control must stay visible as a form field.',
    },
    {
      state: 'error',
      behavior:
        'Put aria-invalid on SelectTrigger. The border becomes danger-ink and gains shadow-invalid, hover keeps the error border, and adding aria-describedby points the trigger at the error text. Color alone never signals the error.',
    },
    {
      state: 'empty',
      behavior:
        'A Content with no items renders an empty panel and an empty listbox. That is a caller error: when the options may legitimately be empty, keep the trigger disabled with an explanation, or render a disabled item that says so.',
    },
    {
      state: 'prefers-reduced-motion',
      behavior:
        'The chevron rotation and the color transitions collapse to 0.01ms through the base layer, so opening and closing are instant with no component-level fallback to maintain.',
    },
    {
      state: 'Keyboard',
      behavior:
        'Enter, Space, ArrowUp or ArrowDown on the trigger opens the list and focuses the selected option, or the first enabled option when nothing is selected. ArrowDown/ArrowUp move through enabled options and stop at the ends; Home/End jump to the first/last enabled option. Typeahead matches item text from the start: on the closed trigger it selects the first match, and in the open list it moves focus to the next match, wrapping around; disabled options are skipped. Enter or Space selects the focused option. Esc closes and returns focus to the trigger. Tab is prevented inside the open list, so Esc is the documented exit.',
    },
  ],
  a11y: [
    {
      criterion: 'Combobox and listbox semantics (WCAG 4.1.2)',
      implementation:
        'The trigger is role="combobox" with aria-expanded, aria-autocomplete="none" and aria-controls naming the popup while it is open. The popup is role="listbox" and each row is role="option". Every option exposes aria-selected as true or false: SelectItem overrides the default Radix behavior (aria-selected only while the selected row has focus) with a comparison against the current value, so assistive technology still reads the chosen row after focus moves. The persistent Check icon, not color alone, also marks it visually. Radix owns the id wiring between trigger and popup.',
    },
    {
      criterion: 'Accessible name (WCAG 4.1.2)',
      implementation:
        'The trigger has no implicit label: the visible value is content, not a name. Supply aria-label or aria-labelledby on SelectTrigger; the placeholder does not replace either. Group labels name their group through aria-labelledby.',
    },
    {
      criterion: 'Typeahead (WCAG 2.1.1)',
      implementation:
        'Printable characters match option text by prefix, searching forward from the current value and wrapping around. On the closed trigger the match becomes the selected value; in the open list focus moves to it. Disabled options are excluded and set textValue when the visible label has extra content.',
    },
    {
      criterion: 'Escape and focus return (WCAG 2.1.2)',
      implementation:
        'Esc closes the list through Radix and returns focus to the trigger when focus was inside the popup. A pointer press outside dismisses the list, and focus stays where the press landed. Tab is prevented inside the open list.',
    },
    {
      criterion: 'Error semantics (WCAG 3.3.1)',
      implementation:
        'aria-invalid is passed through to the trigger button and drives the danger-ink border plus shadow-invalid. Pair it with visible error text referenced by aria-describedby; the border is never the only signal.',
    },
    {
      criterion: 'Disabled options (WCAG 4.1.2)',
      implementation:
        'Disabled options expose aria-disabled="true" and data-disabled, keep their place, are skipped by arrows, Home/End and typeahead, and cannot select or close the list. A disabled root removes the trigger from the Tab order entirely.',
    },
    {
      criterion: 'Empty list (WCAG 4.1.2)',
      implementation:
        'An empty Content exposes an empty listbox, which tells assistive technology nothing. That is a caller error: keep the trigger disabled with an explanation or render one disabled option that explains why there is nothing to choose.',
    },
    {
      criterion: 'Focus visibility (WCAG 2.4.7)',
      implementation:
        'The trigger and the highlighted option both draw a 2px accent outline with a 2px offset; the option also takes bg-hover, so the active row is visible beyond the fill alone.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-select-trigger',
      description: 'Stable class on the trigger button; target the whole control surface.',
    },
    {
      hook: 'data-size',
      description: 'Reflects sm, md or lg for per-size height, padding and type adjustments.',
    },
    {
      hook: '.kynthos-select-content',
      description: 'Stable class on the portalled panel; pair with z-overlay and shadow-overlay.',
    },
    {
      hook: '[data-slot="select-item"]',
      description: 'Option row hook; rows also expose data-highlighted, data-disabled and data-state.',
    },
    {
      hook: '[data-highlighted]',
      description: 'Present while a row is highlighted by pointer or keyboard; themes can retune the bg-hover and accent ring treatment.',
    },
    {
      hook: '[aria-invalid="true"]',
      description: 'Error hook on the trigger, driven by the native aria attribute rather than a variant prop.',
    },
    {
      hook: '[data-slot="select-icon"]',
      description: 'Trigger indicator slot; its color is ink-3 and the chevron rotates while aria-expanded is true.',
    },
    {
      hook: '[data-slot="select-label"] / [data-slot="select-separator"]',
      description: 'Group heading and divider hooks; the divider line is bg-line.',
    },
  ],
  related: ['Input', 'Field', 'DropdownMenu'],
};

export default doc;
