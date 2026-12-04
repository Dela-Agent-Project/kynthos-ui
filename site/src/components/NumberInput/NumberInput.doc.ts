import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'number-input',
  name: 'NumberInput',
  title: 'Number input',
  summary:
    'A labeled numeric field with min/max clamping, step controls, units and a commit-on-Enter-or-blur draft. Typing is never intercepted; when the text is not a number, the field keeps the text and reports its own entry error.',
  category: 'forms',
  status: 'new',
  batch: 10,
  props: [
    {
      name: 'label',
      type: 'ReactNode',
      defaultValue: '—',
      description:
        'Required label text. It is always rendered and associated with the input; isLabelHidden only hides it visually.',
    },
    {
      name: 'value',
      type: 'number | null',
      defaultValue: '—',
      description: 'Controlled value. null renders as an empty field.',
    },
    {
      name: 'onChange',
      type: '(value: number | null) => void',
      defaultValue: '—',
      description:
        'Called with the committed number on Enter or blur, and with null when hasClear is on and the user clears the field or empties it. Invalid text is never reported.',
    },
    {
      name: 'min / max',
      type: 'number | null',
      defaultValue: 'null',
      description:
        'Bounds for commits and steps. An entry outside the range is clamped instead of rejected; min above max is reported as an entry error.',
    },
    {
      name: 'step',
      type: 'number | null',
      defaultValue: '1',
      description:
        'Step increment for arrow keys, PageUp/PageDown (ten steps), the wheel and the stepper buttons. Non-positive or non-finite values fall back to 1.',
    },
    {
      name: 'isIntegerOnly',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Rejects fractions at commit with "Enter a whole number.", rounds bounds and steps, and switches inputMode to numeric.',
    },
    {
      name: 'hasNumberSteppers',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Shows increment and decrement buttons at the end of the field on fine pointers. They are hidden on coarse pointers; the keyboard steps anyway. The buttons stay out of the tab order so the field keeps one tab stop.',
    },
    {
      name: 'hasClear',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Shows a clear (×) button while a value is set and the field is editable. Clearing reports null and returns focus to the input.',
    },
    {
      name: 'units',
      type: 'string | null',
      defaultValue: 'null',
      description:
        'Suffix text such as "%" or "GB". It is decorative (aria-hidden); put the unit in the label when it carries meaning.',
    },
    {
      name: 'formatValue',
      type: '(value: number) => string',
      defaultValue: '—',
      description:
        'Formats the committed value while the field is not focused. Focus shows the plain number so it stays editable.',
    },
    {
      name: 'isWheelEnabled',
      type: 'boolean',
      defaultValue: 'true',
      description:
        'Lets the wheel step the value while the input is focused. Set false in scrollable surfaces where the wheel must scroll the page.',
    },
    {
      name: 'status',
      type: "{ type: 'error' | 'warning' | 'success'; message?: ReactNode }",
      defaultValue: '—',
      description:
        'Caller validation status. An error also sets aria-invalid. A message-less error still colors the border; a message error outranks the field entry error.',
    },
    {
      name: 'description',
      type: 'ReactNode',
      defaultValue: '—',
      description: 'Helper text between the label and the field; joins aria-describedby.',
    },
    {
      name: 'isRequired / isOptional',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Required adds aria-required and an asterisk (never the native required attribute, so the component does not trigger browser validation). Optional shows an "Optional" tag; required wins when both are set.',
    },
    {
      name: 'isDisabled / isReadOnly',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Disabled dims the field and blocks editing; read-only keeps full contrast, keeps the value submittable and blocks all stepping. Disabled wins when both are set.',
    },
    {
      name: 'disabledMessage',
      type: 'string',
      defaultValue: '—',
      description:
        'Reason for the disabled state, exposed as the control title. Unlike astryx, the field does not stay focusable through aria-disabled.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      defaultValue: "'md'",
      description: 'Control height 28/32/40px, the same steps as Input and Button.',
    },
    {
      name: 'width',
      type: 'number | string',
      defaultValue: '—',
      description:
        'Width of the whole field (label, control and message). Numbers are pixels; strings are used as-is.',
    },
    {
      name: 'htmlName / autoComplete / id',
      type: 'string',
      defaultValue: '—',
      description: 'Native form and autofill attributes. id defaults to a generated value.',
    },
    {
      name: 'onEnter / onFocus / onBlur',
      type: 'event handlers',
      defaultValue: '—',
      description: 'Fired after the built-in commit logic, so the value is already reported.',
    },
  ],
  states: [
    {
      state: 'default',
      behavior: 'Field background, line-control border, uppercase-free numeric text with tabular numerals.',
    },
    { state: 'hover', behavior: 'Border strengthens to ink-3; an invalid field strengthens to danger-ink.' },
    {
      state: 'active',
      behavior: 'No pressed skin; buttons and keys act immediately and commit through onChange.',
    },
    {
      state: 'focus-visible',
      behavior: 'The control box shows a 2px accent ring with a 2px offset via focus-within; the inner input draws no separate ring.',
    },
    { state: 'disabled', behavior: 'Inset background, weaker line border and cursor not-allowed; the value stays readable instead of being dimmed by opacity. disabledMessage becomes the title.' },
    {
      state: 'loading',
      behavior: 'Not applicable; numeric commits are synchronous. Use a Button isLoading for async work.',
    },
    {
      state: 'readonly',
      behavior: 'Inset background, full-contrast value, no editing and no stepping; the field keeps its native readOnly attribute.',
    },
    {
      state: 'error',
      behavior:
        'Entry errors (unreadable text, fractions in integer-only fields, min > max) keep the draft and show an alert. Caller status errors reuse the same border and aria-invalid.',
    },
    {
      state: 'empty',
      behavior: 'value null renders an empty field with the placeholder; hasClear reports null when the user empties it.',
    },
    {
      state: 'reduced motion',
      behavior: 'Color transitions collapse through the base layer prefers-reduced-motion rule.',
    },
  ],
  a11y: [
    {
      criterion: 'Label (WCAG 1.3.1, 4.1.2)',
      implementation:
        'The label is a real <label htmlFor>; the input also receives aria-labelledby so the association survives custom layouts.',
    },
    {
      criterion: 'Required state (WCAG 3.3.2)',
      implementation:
        'aria-required is set from isRequired; no native required attribute is added, so the component never triggers browser validation bubbles.',
    },
    {
      criterion: 'Error identification (WCAG 3.3.1)',
      implementation:
        'Entry errors and status errors set aria-invalid and are rendered in an element referenced by aria-describedby. Errors use role="alert"; warnings and successes use role="status".',
    },
    {
      criterion: 'Keyboard (WCAG 2.1.1)',
      implementation:
        'ArrowUp/ArrowDown step, PageUp/PageDown step ten times, Enter commits, Escape restores the committed value, Home/End are left to text editing.',
    },
    {
      criterion: 'Contrast (WCAG 1.4.3, 1.4.11)',
      implementation:
        'Text uses ink tokens; the border uses line-control at 3:1 or more against page and field; error borders use danger-ink.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-number-input / .kynthos-number-input-control / .kynthos-number-input-input',
      description: 'Stable class names; data-size, data-invalid, data-disabled and data-readonly reflect the visual props.',
    },
    {
      hook: 'focus ring',
      description: 'Focus uses accent; no raw color values are written in the component.',
    },
  ],
  related: ['input', 'field', 'number-stepper'],
};

export default doc;
