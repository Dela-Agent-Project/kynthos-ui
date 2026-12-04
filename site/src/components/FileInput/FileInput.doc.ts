import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'file-input',
  name: 'FileInput',
  title: 'File input',
  summary:
    'A controlled file picker with single or multiple selection, an optional dropzone, and built-in type, size and count validation. The trigger is a real button; the native input is hidden and never enters the tab order.',
  category: 'forms',
  status: 'new',
  batch: 10,
  props: [
    {
      name: 'label',
      type: 'ReactNode',
      defaultValue: '—',
      description:
        'Required label text and the accessible name of the trigger. isLabelHidden hides it visually only.',
    },
    {
      name: 'value',
      type: 'File | File[] | null',
      defaultValue: '—',
      description:
        'Controlled selection. Use File | null for a single file and File[] | null with isMultiple.',
    },
    {
      name: 'onChange',
      type: '(files: File | File[] | null) => void',
      defaultValue: '—',
      description:
        'Called after a selection passes validation, and with null when the user removes the selection.',
    },
    {
      name: 'accept',
      type: 'string',
      defaultValue: '—',
      description:
        'HTML accept syntax, e.g. "image/*" or ".pdf,.doc". The native picker filters by it, and the component re-checks dropped files because a drop bypasses the picker.',
    },
    {
      name: 'isMultiple',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Allows several files; value and onChange then use File[].',
    },
    {
      name: 'maxSize',
      type: 'number',
      defaultValue: '—',
      description:
        'Per-file size limit in bytes. Oversized files are rejected with an error and are not reported through onChange.',
    },
    {
      name: 'maxFiles',
      type: 'number',
      defaultValue: '—',
      description:
        'Selection cap in multiple mode. Extra files are dropped, the first maxFiles are reported, and the field explains the limit.',
    },
    {
      name: 'mode',
      type: "'input' | 'dropzone'",
      defaultValue: "'input'",
      description:
        'input is a compact field-height row; dropzone is a taller click target that also accepts dragged files.',
    },
    {
      name: 'placeholder',
      type: 'string',
      defaultValue: "'Choose file' / 'Choose files'",
      description: 'Text shown while nothing is selected.',
    },
    {
      name: 'status',
      type: "{ type: 'error' | 'warning' | 'success'; message?: ReactNode }",
      defaultValue: '—',
      description:
        'Caller validation status. error also sets aria-invalid on the trigger. An internal validation error outranks warning and success messages.',
    },
    {
      name: 'description',
      type: 'ReactNode',
      defaultValue: '—',
      description: 'Helper text under the label; joins aria-describedby.',
    },
    {
      name: 'isRequired / isOptional',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Required adds "Required" to the trigger description and an asterisk; optional shows an "Optional" tag. No native required attribute is used, and aria-required is omitted because the trigger is a button.',
    },
    {
      name: 'isDisabled',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Disables the trigger; opening the picker is blocked. disabledMessage becomes the control title.',
    },
    {
      name: 'isLoading',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Shows a spinner and sets aria-busy. The trigger stays focusable and clickable is blocked while loading.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      defaultValue: "'md'",
      description: 'Minimum control height 28/32/40px, shared with Input and NumberInput.',
    },
    {
      name: 'width',
      type: 'number | string',
      defaultValue: '—',
      description: 'Width of the whole field; numbers are pixels, strings are used as-is.',
    },
    {
      name: 'id',
      type: 'string',
      defaultValue: 'generated',
      description: 'Native input id. The trigger is labelled through aria-labelledby, not htmlFor.',
    },
  ],
  states: [
    {
      state: 'default',
      behavior: 'Field-background control with line-control border, an upload icon and placeholder text.',
    },
    {
      state: 'hover',
      behavior: 'Border strengthens to ink-3 on fine pointers; the dropzone also highlights while a file is dragged over it.',
    },
    { state: 'active', behavior: 'The trigger opens the native picker on click; no separate pressed skin.' },
    {
      state: 'focus-visible',
      behavior: 'The trigger shows a 2px accent ring with a 2px offset inside the control box.',
    },
    {
      state: 'disabled',
      behavior:
        'Inset background and weaker border with cursor not-allowed; text keeps its contrast instead of being dimmed. disabledMessage is exposed as a title, and the native input is disabled too.',
    },
    {
      state: 'loading',
      behavior: 'Spinner replaces the upload icon, aria-busy is set, and clicks are ignored while focus is kept.',
    },
    {
      state: 'readonly',
      behavior: 'Not applicable: a file picker has no read-only mode.',
    },
    {
      state: 'error',
      behavior:
        'Accept, size and count failures keep the valid files, reject the rest and show an alert. Caller status errors use the same border and aria-invalid.',
    },
    {
      state: 'empty',
      behavior: 'No selection shows the placeholder; the clear button is absent until a file exists.',
    },
    {
      state: 'dragging',
      behavior: 'Dropzone only: data-dragging swaps the border to accent and the background to accent-tint.',
    },
  ],
  a11y: [
    {
      criterion: 'Accessible control (WCAG 4.1.2)',
      implementation:
        'The visible trigger is a native button named by the label. The native file input is display:none with aria-hidden and tabIndex -1: it exists only so the browser can open the system picker and receive drops, and it never becomes a tab stop or a duplicate accessible control.',
    },
    {
      criterion: 'Required and invalid (WCAG 3.3.1, 3.3.2)',
      implementation:
        'aria-invalid is mirrored on the trigger and "Required" joins its description; messages are referenced by aria-describedby. aria-required itself is omitted because the trigger is a button.',
    },
    {
      criterion: 'Status messages (WCAG 4.1.3)',
      implementation:
        'Validation messages use role="alert"; warnings and successes use role="status".',
    },
    {
      criterion: 'Keyboard (WCAG 2.1.1)',
      implementation:
        'Tab reaches the trigger; Enter or Space opens the system picker; the clear button is its own focus stop.',
    },
    {
      criterion: 'Target size (WCAG 2.5.8)',
      implementation:
        'The trigger fills the control height (28px at sm, 32px at md, 40px at lg) and the dropzone is considerably larger.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-file-input / .kynthos-file-input-control / .kynthos-file-input-trigger',
      description:
        'Stable class names with data-mode, data-size, data-invalid, data-disabled and data-dragging reflecting the visual state.',
    },
    {
      hook: 'dropzone',
      description: 'Dragging uses accent and accent-tint; no raw colors are written in the component.',
    },
  ],
  related: ['input', 'field', 'number-input'],
};

export default doc;
