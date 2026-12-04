import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'slider',
  name: 'Slider',
  title: 'Slider',
  summary:
    'A single-value slider built on the Radix Slider primitive for picking one number from a bounded range. One thumb is a role="slider" control: drag it with a pointer, or focus it and step with the keyboard. The API takes plain numbers instead of Radix value arrays; range (two-thumb) and vertical sliders are intentionally out of scope, so the component keeps one naming and keyboard model.',
  category: 'forms',
  status: 'new',
  batch: 5,
  props: [
    {
      name: 'value',
      type: 'number',
      defaultValue: '—',
      description:
        'Controlled current value. The value is clamped into min..max before rendering, and a non-finite value falls back to min, so aria-valuenow always stays inside aria-valuemin/aria-valuemax. Leave it undefined to use defaultValue instead.',
    },
    {
      name: 'defaultValue',
      type: 'number',
      defaultValue: 'min',
      description:
        'Initial value for uncontrolled use. Ignored while value is set. Also clamped into min..max.',
    },
    {
      name: 'onValueChange',
      type: '(value: number) => void',
      defaultValue: '—',
      description:
        'Fires continuously while dragging and on every keyboard step. The number is already clamped to min..max and snapped to the step grid, so it is safe to store directly. In controlled mode the thumb only moves when the passed value changes.',
    },
    {
      name: 'onValueCommit',
      type: '(value: number) => void',
      defaultValue: '—',
      description:
        'Fires once when an interaction ends: on pointer release after a drag or a press on the track, and after each completed keyboard step. Use it for work that should not run on every intermediate value, such as saving a setting.',
    },
    {
      name: 'min',
      type: 'number',
      defaultValue: '0',
      description: 'Lowest selectable value. Home moves the thumb here.',
    },
    {
      name: 'max',
      type: 'number',
      defaultValue: '100',
      description: 'Highest selectable value. End moves the thumb here, and PageUp/PageDown clamp against it.',
    },
    {
      name: 'step',
      type: 'number',
      defaultValue: '1',
      description:
        'Increment for pointer movement and the arrow keys. PageUp/PageDown and Shift+Arrow move ten steps. The step grid is anchored at min, so an off-grid max is still reachable with End but not with a step key. Must be greater than zero.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Disables the slider with Radix’s native data-disabled state: the thumb leaves the Tab order, pointer and keyboard input are ignored, and the whole control is dimmed with a not-allowed cursor. The current value stays visible and readable.',
    },
    {
      name: 'name',
      type: 'string',
      defaultValue: '—',
      description:
        'Form field name. Inside a form, Radix renders a hidden input carrying the current value under this name; without a name the slider submits nothing. The input is absent outside a form.',
    },
    {
      name: 'dir',
      type: "'ltr' | 'rtl'",
      defaultValue: '—',
      description:
        'Text direction for the horizontal track. Under rtl the filled segment grows from the right and the horizontal arrow keys follow the painted direction: ArrowLeft increases and ArrowRight decreases.',
    },
    {
      name: 'aria-label / aria-labelledby',
      type: 'string',
      defaultValue: '—',
      description:
        'Accessible name for the thumb, which is the focusable role="slider" element. Always provide one: pass aria-label for standalone use, or let Field’s visible label reach the thumb through the aria-labelledby that Field injects. The thumb is a native button, so Field’s label htmlFor also focuses it on click; the name itself still comes from aria-label / aria-labelledby.',
    },
    {
      name: 'aria-describedby',
      type: 'string',
      defaultValue: '—',
      description:
        'IDs of describing text, kept out of the accessible name. Field merges its hint and error text into this prop and injects it; the component forwards the merged value to the thumb.',
    },
    {
      name: 'aria-valuetext',
      type: 'string',
      defaultValue: '—',
      description:
        'Spoken value used instead of the plain number, for units or formatting (for example “1 hour 30 minutes”). The numeric aria-valuenow is still exposed.',
    },
    {
      name: 'aria-invalid',
      type: 'boolean | "false" | "true" | "grammar" | "spelling"',
      defaultValue: '—',
      description:
        'Marks the value as invalid. The attribute is exposed on the thumb, and the root also carries it so the fill turns danger and the thumb turns danger-ink. Color is never the only signal: pair it with visible error text, usually Field’s error.',
    },
    {
      name: 'aria-required / aria-errormessage',
      type: 'boolean | string',
      defaultValue: '—',
      description:
        'Forwarded to the thumb, the actual role="slider" element; the root does not keep them. A Field that marks the slider required or points at an error message therefore puts that semantics on the focusable control. The numeric value itself still has no invalid state; use aria-invalid for error styling and visible text for the message.',
    },
    {
      name: 'className',
      type: 'string',
      defaultValue: '—',
      description:
        'Appended to the root with cn after the component classes. Use it for width and layout; the root is already w-full, so a max-w utility is the usual constraint.',
    },
    {
      name: 'Other native and ARIA props',
      type: 'ComponentProps',
      defaultValue: '—',
      description:
        'The remaining Radix Root (span) props pass through unchanged, including ref, id, form, inverted, and data-* attributes. Event handlers attached to the root still see events bubbling from the thumb.',
    },
  ],
  states: [
    {
      state: 'default',
      behavior:
        'A 4px line rail with a 1px line-control outline runs the full width, so the empty track stays visible even when the value is at min. The filled segment uses accent and ends under the thumb center; the value is also set by the inline position Radix writes. The thumb is a 24px circle: a 20px accent-ink disc inside a 2px surface border, so it stays visually separate from the accent fill while remaining a full 24px pointer target.',
    },
    {
      state: 'hover',
      behavior:
        'The thumb scales to 1.05 on hover while enabled, giving feedback without changing its color roles. A disabled thumb does not respond.',
    },
    {
      state: 'active',
      behavior:
        'The pressed or dragged thumb scales to 0.95. Radix keeps the drag owned by one pointer, so moving off the track or releasing outside still finishes the interaction and fires onValueCommit.',
    },
    {
      state: 'focus-visible',
      behavior:
        'Keyboard focus draws a 2px accent outline with a 2px offset around the full 24px thumb. Pointer presses focus the thumb without drawing the ring, because the ring is bound to :focus-visible.',
    },
    {
      state: 'disabled',
      behavior:
        'Radix writes data-disabled on the root, track, and thumb. The root drops to 50% opacity and shows a not-allowed cursor; the thumb loses its tabIndex, so Tab skips it and arrow keys do nothing. The value stays visible.',
    },
    {
      state: 'loading',
      behavior:
        'Not applicable: a slider does not own async work. While a value is being saved, keep the slider enabled and mark the surrounding form or region with aria-busy, or disable it only if changing it would be unsafe.',
    },
    {
      state: 'readonly',
      behavior:
        'Not applicable: WAI-ARIA has no read-only slider. To present a value that cannot change, disable the slider; the value stays readable and the control still shows its state.',
    },
    {
      state: 'error',
      behavior:
        'With aria-invalid on the slider (Field injects it when its error is set), the filled segment changes to danger and the thumb disc to danger-ink; the surface border stays as the shape separator. Visible error text is still required, usually Field’s error below the control.',
    },
    {
      state: 'empty',
      behavior:
        'Not applicable: a single-value slider always has a value. Without value or defaultValue it starts at min.',
    },
    {
      state: 'prefers-reduced-motion',
      behavior:
        'The hover and active scale transitions are removed with motion-reduce:transition-none, and the global base layer drops the remaining transition to 0.01ms, so value changes are instant.',
    },
    {
      state: 'Keyboard',
      behavior:
        'Tab reaches the thumb once. ArrowRight and ArrowUp increase by step; ArrowLeft and ArrowDown decrease (under dir="rtl" the horizontal arrows follow the painted direction, so ArrowLeft increases). PageUp and PageDown move ten steps, and Shift+Arrow does the same. Home moves to min and End to max. Every result is clamped to min..max. A disabled slider is not a Tab stop and ignores all of these keys.',
    },
  ],
  a11y: [
    {
      criterion: 'Role and value semantics (WCAG 1.3.1, 4.1.2)',
      implementation:
        'The thumb renders role="slider" with aria-valuemin, aria-valuemax, aria-valuenow, and aria-orientation="horizontal". Radix keeps aria-valuenow in sync with the clamped value; aria-valuetext can replace the spoken number when a formatter or unit is needed.',
    },
    {
      criterion: 'Accessible name',
      implementation:
        'The thumb is named by aria-label or aria-labelledby. Standalone sliders must pass one of them; inside Field, the field label id arrives as aria-labelledby through Field’s cloneElement injection, so the visible label names the thumb without a second prop. The thumb is a native button (rendered with asChild), which makes Field’s htmlFor label click focus the slider; the root span stays non-focusable and is not part of the accessible name computation.',
    },
    {
      criterion: 'Keyboard operable (WCAG 2.1.1)',
      implementation:
        'Arrows step by step, PageUp/PageDown and Shift+Arrow step by ten steps, Home/End jump to the bounds, and every movement is clamped. The thumb is the only Tab stop; there is no focus trap and no other interactive part.',
    },
    {
      criterion: 'Visible focus (WCAG 2.4.7)',
      implementation:
        'focus-visible draws a 2px accent-ink outline with a 2px offset around the 24px thumb. It is never suppressed, and it is visible in all three brands in both light and dark themes.',
    },
    {
      criterion: 'Target size (WCAG 2.5.8)',
      implementation:
        'The thumb box is 24 by 24 px, exactly the 24px minimum, with no extra invisible layer: Radix treats only a press on the thumb itself as a thumb drag, so a transparent child would be misread as a track press. The whole track also accepts a press that moves the value to the pressed position.',
    },
    {
      criterion: 'Non-text contrast (WCAG 1.4.11)',
      implementation:
        'Measured in Chromium with the resolved token colors. Filled segment against the line rail: dela 4.04:1 light / 6.53:1 dark, delight 3.76 / 6.26, graphite 12.67 / 10.77. Thumb disc (accent-ink) against the rail: 4.74 / 6.85, 4.84 / 6.74, 12.67 / 10.77. The surface border against the accent fill: 4.73 / 7.66, 4.52 / 7.62, 15.52 / 12.83. Error colors hold the same floor: danger fill against the rail 4.38 / 6.11, 4.17 / 6.06, 4.19 / 6.09, and danger-ink thumb 5.16 / 6.53, 4.91 / 6.47, 4.94 / 6.51. The 1px line-control outline reaches at least 3.43:1 against page and 3.63:1 against surface in every brand and theme, so an empty rail stays visible at zero fill. All are above 3:1, so the rail, the fill, the thumb, the separating border, and the error state stay distinguishable in every brand and theme.',
    },
    {
      criterion: 'Disabled semantics',
      implementation:
        'data-disabled on the root, track, and thumb conveys the state, the thumb keeps no tabIndex, and aria-disabled="true" is set on the thumb for assistive technology that browses outside the Tab order. The value remains readable.',
    },
    {
      criterion: 'Error semantics (WCAG 3.3.1)',
      implementation:
        'aria-invalid is forwarded to the thumb and kept on the root for the group-aria-invalid fill and thumb colors. Visible error text from Field or the caller must accompany it; the color change is a reinforcement, not the message.',
    },
    {
      criterion: 'Form association',
      implementation:
        'With name set inside a form, Radix renders a hidden input carrying the current value so native form submission includes it. Note: that hidden input is not disabled when the slider is disabled, so a disabled slider can still submit its value; when that matters, omit name or block submission at the form level.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-slider',
      description:
        'Stable root class. The root is the 24px-tall flex row that owns width, direction, and the disabled opacity.',
    },
    {
      hook: '.kynthos-slider-track',
      description:
        'Stable class on the rail. Restyle thickness or color here; keep the fill and thumb at least 3:1 against the chosen rail color.',
    },
    {
      hook: '.kynthos-slider-range',
      description:
        'Stable class on the filled segment. It carries the accent fill and the error override; themes can recolor it without touching the thumb.',
    },
    {
      hook: '.kynthos-slider-thumb',
      description:
        'Stable class on the role="slider" span. It owns size, the surface border, the accent-ink disc, hover/active scale, and the focus outline.',
    },
    {
      hook: '[data-disabled]',
      description:
        'Radix writes this on the root, track, and thumb. The component uses it for opacity, cursor, and to suppress hover feedback; themes can key any additional disabled treatment off it.',
    },
    {
      hook: '[aria-invalid="true"]',
      description:
        'The root keeps aria-invalid for group-aria-invalid selectors, and the thumb exposes it directly. Both can be targeted to restyle the error state.',
    },
    {
      hook: 'data-slot="slider" / "slider-track" / "slider-range" / "slider-thumb"',
      description:
        'Structural slot markers for themes and tests. Use them when a class hook is too broad.',
    },
    {
      hook: '[data-orientation="horizontal"]',
      description:
        'Set by Radix on the root, track, and thumb. Only horizontal is implemented, but the attribute is available for themes that want explicit orientation selectors.',
    },
  ],
  related: ['Field', 'ProgressBar', 'Input'],
};

export default doc;
