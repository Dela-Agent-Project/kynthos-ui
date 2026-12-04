import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'segmented-control',
  name: 'SegmentedControl',
  title: 'Segmented control',
  summary:
    'A single-selection control that shows every option at once. It looks like a tab bar but works like a radio group: the value changes in place and exactly one segment stays selected. Built on Radix ToggleGroup (type="single"), so the group is one Tab stop with arrow, Home, and End navigation that selects the segment it lands on.',
  category: 'controls',
  status: 'new',
  batch: 5,
  props: [
    {
      name: 'options',
      type: 'readonly SegmentedControlOption[]',
      defaultValue: '—',
      description:
        'Required. The segments, 2–5 for comfortable use, each with a unique value. A segment has a visible label, or an aria-label when no text is shown (icon-only). An optional icon renders before the label, and an optional disabled disables that one segment. Segment values must be unique.',
    },
    {
      name: 'value',
      type: 'string',
      defaultValue: '—',
      description:
        'Controlled selected value. Omit it to use defaultValue and let the component keep the value. A value no option carries, or an empty string, selects nothing: no segment is checked until the user picks one.',
    },
    {
      name: 'defaultValue',
      type: 'string',
      defaultValue: "''",
      description:
        'Initial value for uncontrolled use. Ignored while value is set. Without either prop nothing is checked; Tab enters the group on the first enabled segment without changing the value.',
    },
    {
      name: 'onValueChange',
      type: '(value: string) => void',
      defaultValue: '—',
      description:
        'Fires when the selection changes: a click, an arrow key, or Home/End landing on a different segment. Clicking the already-selected segment does not fire, because a radio group cannot be empty once chosen. In controlled mode the caller decides whether the value actually changes.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      defaultValue: "'md'",
      description:
        'Segment height and text size, using the same vocabulary as Button and Input. The track is 28/32/40px tall with 2px padding, so the segments are 24/28/36px; icons scale with the size. Reflected as data-size on the root and every segment.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Disables the whole group. Every segment uses the native disabled attribute, so the control leaves the Tab order and the selected value stays visible but cannot change. An individual option can also be disabled through options[].disabled.',
    },
    {
      name: 'loop',
      type: 'boolean',
      defaultValue: 'true',
      description:
        'When true, ArrowLeft/ArrowRight on the last enabled segment wrap to the first (and the other way around). With false the arrow keys stop at the ends. Home and End always jump to the ends.',
    },
    {
      name: 'disabledMessage',
      type: 'string',
      defaultValue: '—',
      description:
        'Explains why the whole group is disabled. Shown as the native title tooltip and exposed as the radiogroup’s accessible description. Only used together with disabled; per-segment disabling has no reason text.',
    },
    {
      name: 'aria-label / aria-labelledby',
      type: 'string',
      defaultValue: '—',
      description:
        'Accessible name for the radiogroup. Always provide one; a nearby text label is not associated automatically. Inside Field the visible Field label is injected as aria-labelledby, so the group is named without extra wiring.',
    },
    {
      name: 'className',
      type: 'string',
      defaultValue: '—',
      description:
        'Appended after the component classes with cn. The root hugs its content by default; add w-full to stretch the track, and the equal-width segments fill it. Long labels truncate with an ellipsis instead of overflowing.',
    },
    {
      name: 'Option: value',
      type: 'string',
      defaultValue: '—',
      description:
        'Required and unique within the group. Reported through onValueChange and used to compare the selection.',
    },
    {
      name: 'Option: label / aria-label',
      type: 'ReactNode / string',
      defaultValue: '—',
      description:
        'A visible label names the segment through its text content. When a segment shows only an icon, aria-label is required at the type level; without either the segment would have no accessible name.',
    },
    {
      name: 'Option: icon',
      type: 'LucideIcon',
      defaultValue: '—',
      description:
        'Optional icon rendered before the label. It is aria-hidden, so it never joins the accessible name, and its size follows the size prop (12/14/16px).',
    },
    {
      name: 'Option: disabled',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Disables one segment with the native disabled attribute. The segment is dimmed, skipped by the arrow keys, and cannot be clicked, while the rest of the group stays selectable.',
    },
    {
      name: 'Other native and ARIA props',
      type: 'ComponentProps',
      defaultValue: '—',
      description:
        'The remaining props of the Radix ToggleGroup root (a div) pass through unchanged, including ref, id, dir, data-*, and event handlers. Field wraps SegmentedControl by injecting id, aria-labelledby, aria-describedby, aria-invalid, and aria-required onto that root.',
    },
  ],
  states: [
    {
      state: 'default',
      behavior:
        'A rounded inset track with 2px padding and 2px gaps holds equal-width segments. An unselected segment is transparent with ink-2 text. The selected segment gets an accent-tint fill, accent-ink text, and a 1px accent border; the border keeps the selection visible even where the tint is close to the track color (light theme).',
    },
    {
      state: 'hover',
      behavior:
        'An enabled unselected segment paints the hover token behind it and deepens its text from ink-2 to ink. The selected segment stays on accent-tint. Disabled segments do not respond to hover.',
    },
    {
      state: 'active',
      behavior:
        'No separate pressed paint. The selection lands on the click and the tint, accent border, and text color change together, which is the feedback. The pointer target is the whole segment, not just the label.',
    },
    {
      state: 'focus-visible',
      behavior:
        'Keyboard focus draws a 2px accent outline with a 2px offset around the focused segment. Arrow movement lands focus visibly on the segment it selects. Only one segment is in the Tab order at a time.',
    },
    {
      state: 'disabled',
      behavior:
        'A disabled group gives every segment the native disabled attribute: opacity 50, cursor not-allowed, out of the Tab order, and skipped by every key. The selected segment keeps its checked state and stays readable. A single disabled option is dimmed and skipped while its neighbours still work. With disabledMessage the group also carries a title tooltip and an accessible description.',
    },
    {
      state: 'loading',
      behavior:
        'Not applicable: the control owns no async work. While new data is loading, keep the control interactive or disable it with a reason; use aria-busy on the surrounding region if the whole panel is busy.',
    },
    {
      state: 'readonly',
      behavior:
        'Not applicable: a radio group has no read-only mode. To show a fixed choice without allowing changes, disable the group; the checked value stays visible.',
    },
    {
      state: 'error',
      behavior:
        'Field injects aria-invalid onto the root. Every segment border then uses danger-ink, including the selected one, so the error does not disappear as the selection moves. Color is never the only signal: Field’s visible error text is tied into aria-describedby.',
    },
    {
      state: 'empty',
      behavior:
        'With no value or defaultValue, or with a value that matches no option, nothing is checked. Tab still enters the group once and lands on the first enabled segment without selecting it; the value stays empty until the user picks a segment.',
    },
    {
      state: 'prefers-reduced-motion',
      behavior:
        'The kynthos base layer drops transition durations to 0.01ms, so hover and selection color changes are instant rather than animated.',
    },
    {
      state: 'Keyboard',
      behavior:
        'The group is one Tab stop: Tab lands on the selected segment, or the first enabled segment when nothing is selected, and never changes the value. ArrowLeft/ArrowRight move focus and select by one enabled segment, skipping disabled ones and wrapping while loop is true; Home/End jump to the first/last enabled segment and select it; ArrowUp/ArrowDown do nothing. Space selects the focused segment. Each segment is a type="button", so Enter cannot submit a surrounding form.',
    },
  ],
  a11y: [
    {
      criterion: 'Group semantics (WCAG 1.3.1, 4.1.2)',
      implementation:
        'The root is a div with role="radiogroup", aria-orientation="horizontal", and data-orientation. It is named by aria-label/aria-labelledby; inside Field the visible label is injected as aria-labelledby, and the hint/error text becomes aria-describedby. aria-required from Field passes through to the group.',
    },
    {
      criterion: 'Radio semantics (WCAG 4.1.2)',
      implementation:
        'Every segment is a button with role="radio" and aria-checked, supplied by Radix ToggleGroup type="single". A click on the selected segment is cancelled before Radix can toggle it off, so the group always has exactly one value once the user has chosen, and the state is exposed correctly to assistive technology.',
    },
    {
      criterion: 'Accessible names',
      implementation:
        'A visible option label names its segment through its text content. An icon-only segment requires aria-label at the type level, so a nameless segment cannot compile. The icon itself is aria-hidden. The group always needs its own aria-label, aria-labelledby, or a Field label.',
    },
    {
      criterion: 'Keyboard operable (WCAG 2.1.1)',
      implementation:
        'One Tab stop for the group. ArrowLeft/ArrowRight move focus and select one enabled segment at a time, Home/End select the ends, and loop wraps or stops as configured. Up/Down are deliberately inert because the control is horizontal. Space selects the focused segment; Enter is harmless because the segments are buttons.',
    },
    {
      criterion: 'Selection follows focus',
      implementation:
        'Radix moves focus; this component marks ArrowLeft/ArrowRight/Home/End keydowns and commits the value when focus lands on a different segment. Tab entry and pointer focus do not set the marker, so moving through the page never rewrites the form value—only navigation inside the group does.',
    },
    {
      criterion: 'Visible focus (WCAG 2.4.7)',
      implementation:
        'focus-visible draws a 2px accent outline with a 2px offset on the segment. The outline is separate from the selected border, so focus and selection stay distinguishable.',
    },
    {
      criterion: 'Target size (WCAG 2.5.8)',
      implementation:
        'Segments are at least 24px wide and 24/28/36px tall for sm/md/lg, and the whole segment is the pointer target, not just the label. The track padding and 2px gaps add extra outside area.',
    },
    {
      criterion: 'Disabled semantics',
      implementation:
        'Disabled segments use the native disabled attribute, so they leave the Tab order and are announced unavailable. A disabled group keeps the checked value visible; a single disabled option is skipped while its neighbours work.',
    },
    {
      criterion: 'Error semantics (WCAG 3.3.1)',
      implementation:
        'aria-invalid on the root turns every segment border danger-ink, including the selected one; the state is exposed to assistive technology, and Field provides the visible error text and description. Color is never the only signal.',
    },
    {
      criterion: 'Contrast (WCAG 1.4.3, 1.4.11)',
      implementation:
        'Selected text is accent-ink on accent-tint, measured at 4.95:1 or better across the dela, delight, and graphite brands in light and dark themes; unselected ink-2 on the inset track is at least 5.36:1. The 1px accent selection border is at least 5.22:1 against the track, and the focus outline uses the same accent family.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-segmented-control',
      description:
        'Stable root class on the radiogroup. Themes can restyle the track, padding, gap, and radius here; layout overrides such as w-full go through className.',
    },
    {
      hook: 'data-size="sm|md|lg" on the root',
      description:
        'Size hook for the track (28/32/40px) and the segment typography. Every segment repeats data-size, so size-specific rules can target either level.',
    },
    {
      hook: '.kynthos-segmented-control-item',
      description:
        'Stable class on every segment; the main hook for segment fills, borders, text, and pressed styling.',
    },
    {
      hook: '[aria-checked="true"] / [data-state="on"]',
      description:
        'Selected-state hooks written by Radix on each segment. The default selected paint is accent-tint plus accent-ink plus a 1px accent border.',
    },
    {
      hook: '[aria-invalid="true"] on the root',
      description:
        'Group error hook injected by Field. Segments consume it through group-aria-invalid/segmented-control, which turns every border danger-ink including the selected one.',
    },
    {
      hook: '.kynthos-segmented-control-label / .kynthos-segmented-control-icon',
      description:
        'Stable classes on the visible label and the optional icon, useful for typography and icon-size overrides.',
    },
    {
      hook: 'data-slot="segmented-control" / "segmented-control-item" / "segmented-control-label" / "segmented-control-icon"',
      description:
        'Structural slot markers for themes and tests. data-value on each segment carries the option value, and data-disabled marks a disabled group.',
    },
  ],
  related: ['radio-group', 'button', 'field'],
};

export default doc;
