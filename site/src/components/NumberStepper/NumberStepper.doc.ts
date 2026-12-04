import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'number-stepper',
  name: 'NumberStepper',
  title: 'Number stepper',
  summary:
    'A controlled integer stepper: decrease button, editable spinbutton, increase button. Value changes are reported clamped and rounded; typing is committed on blur or Enter and discarded on Escape. Bounds and step are integers, and v1 has no press-and-hold repeat.',
  category: 'forms',
  status: 'new',
  batch: 6,
  props: [
    {
      name: 'value',
      type: 'number',
      defaultValue: '—',
      description:
        'Controlled current value. Non-finite values fall back to min, decimals are rounded, and the result is clamped to min..max before it is displayed or exposed through aria-valuenow.',
    },
    {
      name: 'onValueChange',
      type: '(value: number) => void',
      defaultValue: '—',
      description:
        'Called with the next valid integer when a button, keyboard command, or committed draft changes the value. It is not called when the value would not change, so clamping at a bound stays silent.',
    },
    {
      name: 'min',
      type: 'number',
      defaultValue: '0',
      description: 'Lower bound, rounded to an integer. At min the decrease button is disabled.',
    },
    {
      name: 'max',
      type: 'number',
      defaultValue: '100',
      description:
        'Upper bound, rounded to an integer. A max below min is raised to min, so the range is never inverted. At max the increase button is disabled.',
    },
    {
      name: 'step',
      type: 'number',
      defaultValue: '1',
      description:
        'Step per button press or arrow key. Must be a positive integer; zero, negative, decimal, or non-finite values fall back to 1 instead of producing fractional values. PageUp and PageDown move ten steps.',
    },
    {
      name: 'label',
      type: 'string',
      defaultValue: '—',
      description:
        'Required accessible name. It names the group, the spinbutton, and both buttons (“Decrease {label}” and “Increase {label}”), so one short noun such as “Seats” is enough; it is not rendered visibly.',
    },
    {
      name: 'unit',
      type: 'string',
      defaultValue: '—',
      description:
        'Visual suffix beside the number in text-xs text-ink-3, for example min. It is aria-hidden because aria-valuetext already reads “30 min”; without a unit, aria-valuetext is omitted and aria-valuenow carries the number.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Disables all three controls natively: buttons and input leave the Tab order, and the number and unit dim while the field keeps its shape. Reason text belongs outside the control.',
    },
    {
      name: 'className',
      type: 'string',
      defaultValue: '—',
      description:
        'Appended to the root class list with cn. Use it for layout; the field surface, border, radius, and height come from tokens.',
    },
    {
      name: '...rest',
      type: "Omit<React.ComponentProps<'div'>, 'onChange' | 'children'>",
      defaultValue: '—',
      description:
        'Other native div attributes pass to the root, for example id, data-*, and aria-describedby. role and aria-label are owned by the component; the group is always named by label.',
    },
  ],
  states: [
    {
      state: 'default',
      behavior:
        'One h-control-md field (32px): rounded-control, bg-field, shadow-hairline, p-0.5. The ghost icon-sm buttons sit at both ends, the number is centered in w-12 with tabular-nums, and the optional unit follows in text-ink-3.',
    },
    {
      state: 'hover',
      behavior:
        'The field outline strengthens from shadow-hairline to shadow-hairline-strong while enabled; the buttons use Button’s ghost hover (bg-hover, text-ink). A disabled stepper does not react (not-data-disabled gate).',
    },
    {
      state: 'active',
      behavior:
        'Buttons use Button’s pressed feedback (scale 95%); the field itself has no pressed style.',
    },
    {
      state: 'focus-visible',
      behavior:
        'The spinbutton shows a 2px accent outline with no offset, hugging the numeric cell so the ring does not touch the buttons. Buttons show their own 2px accent outline.',
    },
    {
      state: 'disabled',
      behavior:
        'Native disabled on both buttons and the input: removed from the Tab order, no pointer or keyboard changes, cursor-not-allowed. The root reflects data-disabled and the numeric area drops to 50% opacity.',
    },
    {
      state: 'loading',
      behavior:
        'Not applicable: a stepper has no async work. Disable it while a surrounding form saves, and show the busy state on the submitting control.',
    },
    {
      state: 'readonly',
      behavior:
        'Not applicable: there is no read-only prop. A value that must be shown but never edited belongs in text, not a disabled control; disabled is for temporarily unavailable input. Keeping value fixed without a disabled prop still lets the user type, because the draft commits through onValueChange.',
    },
    {
      state: 'error',
      behavior:
        'The component enforces its own range: every commit is clamped, so out-of-range input never becomes a value and there is no invalid visual state to paint. If a business rule rejects a value, show it with ErrorText or Field outside the stepper; there is no aria-invalid treatment inside.',
    },
    {
      state: 'empty',
      behavior:
        'The input can be empty only as a draft. Leaving it empty and pressing Enter or blurring restores the current value instead of committing zero, so the empty draft never becomes the value.',
    },
    {
      state: 'prefers-reduced-motion',
      behavior:
        'The field’s shadow transition and Button transitions are dropped by the global reduced-motion layer; the transition-none hook keeps the field change instant. No value or layout depends on motion.',
    },
    {
      state: 'Keyboard',
      behavior:
        'Tab order is decrease, input, increase. ArrowUp/ArrowDown move one step, PageUp/PageDown ten steps, Home/End jump to min/max, and all of them call preventDefault so the page does not scroll. Enter commits the draft, Escape discards it, and blur commits it. Each button press steps once: v1 has no press-and-hold repeat, so large jumps use Page keys or typed input.',
    },
  ],
  a11y: [
    {
      criterion: 'Accessible name (WCAG 4.1.2)',
      implementation:
        'The required label names the group (aria-label), the spinbutton (aria-label), and both buttons (“Decrease {label}” / “Increase {label}”). The label is not printed, so surrounding copy should say what the number is for.',
    },
    {
      criterion: 'Spinbutton semantics (WCAG 4.1.2)',
      implementation:
        'The input carries role="spinbutton" with aria-valuemin, aria-valuemax, and aria-valuenow, always integers within the range. With a unit it also exposes aria-valuetext such as “30 min”; the visible unit is aria-hidden to avoid reading it twice.',
    },
    {
      criterion: 'Keyboard operable (WCAG 2.1.1)',
      implementation:
        'Buttons are native buttons. The input handles ArrowUp/ArrowDown (one step), PageUp/PageDown (ten steps), Home/End (bounds), Enter (commit), and Escape (discard), and prevents the default scroll for the bound and page keys. Tests cover each command and the preventDefault result.',
    },
    {
      criterion: 'Value integrity (WCAG 3.3.1)',
      implementation:
        'Typed text is parsed on commit only: empty or non-numeric drafts restore the current value, decimals round, and out-of-range values clamp. An invalid value can therefore never reach onValueChange or aria-valuenow.',
    },
    {
      criterion: 'Disabled semantics (WCAG 4.1.2)',
      implementation:
        'All three controls use native disabled, so they are out of the Tab order and silent to pointer and keyboard. The root also carries data-disabled for theme hooks.',
    },
    {
      criterion: 'Visible focus (WCAG 2.4.7)',
      implementation:
        'The spinbutton and buttons draw a 2px accent outline on focus-visible; the input ring has no offset so it stays inside the 32px field.',
    },
    {
      criterion: 'Contrast (WCAG 1.4.3)',
      implementation:
        'The number uses text-ink on bg-field; the unit uses text-ink-3, which is the token layer’s 4.5:1 tertiary text role. Disabled content dims and is exempt from the contrast minimum.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-stepper',
      description:
        'Stable root class; themes can change the field surface, border, radius, or height in one place.',
    },
    {
      hook: 'data-disabled',
      description: 'Present when the whole control is disabled, e.g. [data-disabled].',
    },
    {
      hook: 'data-slot="number-stepper" / "number-stepper-input" / "number-stepper-unit"',
      description:
        'Structural markers for the field, the spinbutton, and the unit text. The two buttons are Button parts and carry data-slot="button".',
    },
  ],
  related: ['Button', 'Field'],
};

export default doc;
