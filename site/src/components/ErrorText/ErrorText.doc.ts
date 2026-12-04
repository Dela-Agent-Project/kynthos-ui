import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'error-text',
  name: 'ErrorText',
  title: 'Error text',
  summary:
    "Visible validation error text that announces itself immediately with role=alert. It owns only the message and its announcement: the offending control's aria-invalid and aria-describedby are the caller's job (or Field's), and the message id is what those attributes point at. Do not use it for hints or helper copy.",
  category: 'feedback',
  status: 'new',
  batch: 4,
  props: [
    {
      name: 'children',
      type: 'ReactNode',
      defaultValue: '—',
      description:
        'The visible error message. Keep it short and specific about how to fix the input. Render ErrorText only when there is a message: an empty role=alert region announces nothing useful.',
    },
    {
      name: 'size',
      type: "'xs' | 'sm'",
      defaultValue: "'xs'",
      description:
        "Type scale. xs (12px) matches Field's error line and helper text; sm (14px) suits a standalone or longer message that needs more reading weight.",
    },
    {
      name: 'id',
      type: 'string',
      defaultValue: '—',
      description:
        "Optional but recommended when the message belongs to a control: put this id in the control's aria-describedby so the message is read on focus as well as announced. ErrorText does not set that attribute itself.",
    },
    {
      name: 'className',
      type: 'string',
      defaultValue: '—',
      description:
        'Appended to the root class list with cn, after component styles; use it for outer spacing such as mt-1. Do not override the danger color, since color here carries meaning.',
    },
    {
      name: '...rest',
      type: "React.ComponentProps<'p'>",
      defaultValue: '—',
      description:
        'Other native p attributes pass to the root, e.g. id, data-*, title, aria-label. role and data-slot are fixed: role is always alert and cannot be overridden.',
    },
  ],
  states: [
    {
      state: 'default',
      behavior:
        'A <p> in danger-ink at text-xs (12px), with wrap-anywhere so long unbroken strings such as URLs, tokens, or student IDs break instead of overflowing the layout.',
    },
    {
      state: 'hover',
      behavior: 'Not applicable: ErrorText is not interactive and gives no pointer feedback.',
    },
    {
      state: 'active',
      behavior: 'Not applicable: it cannot be pressed and has no click action.',
    },
    {
      state: 'focus-visible',
      behavior:
        'Not applicable: not focusable; it never enters the Tab order, and the focus ring stays on the offending control.',
    },
    {
      state: 'disabled',
      behavior:
        'Not applicable: an error message has no disabled concept. If the control becomes disabled, stop rendering the error instead of dimming it.',
    },
    {
      state: 'loading',
      behavior:
        'Not applicable: ErrorText does not own async work; the control or submit button reports busy.',
    },
    {
      state: 'readonly',
      behavior:
        'Not applicable: a read-only control usually has no validation error; if it does, ErrorText renders unchanged.',
    },
    {
      state: 'error',
      behavior:
        'This is the error state itself: role=alert is an assertive live region, so inserting the node after a failed validation announces the message without moving focus. The control must separately receive aria-invalid=true and an aria-describedby pointing at this id.',
    },
    {
      state: 'empty',
      behavior:
        'Avoid: a role=alert node with no text still announces a blank alert. Render ErrorText only while a message exists and unmount it when the error clears.',
    },
    {
      state: 'prefers-reduced-motion',
      behavior: 'Not applicable: no transition or animation; the text appears immediately.',
    },
    {
      state: 'Keyboard',
      behavior:
        'Not applicable: no focusable parts and no key handling. Focus stays on the control so the user can correct it right away.',
    },
  ],
  a11y: [
    {
      criterion: 'Error announcement (WCAG 4.1.3 / 3.3.1)',
      implementation:
        "role=alert implies aria-live=assertive and aria-atomic=true: when the node is inserted after validation fails, screen readers announce it without a focus change. If the error text is already present on the page's first render, some browsers may or may not announce it; that is expected and accepted, because the message is still discoverable through aria-describedby.",
    },
    {
      criterion: 'Programmatic association (WCAG 1.3.1)',
      implementation:
        "ErrorText renders only the text node. The caller gives it an id, puts that id in the control's aria-describedby, and sets aria-invalid=true on the control. Field does both automatically for a single control; in manual layouts, wire them by hand. Visible placement under a field is not association.",
    },
    {
      criterion: 'Not conveyed by color alone (WCAG 1.4.1)',
      implementation:
        'The message text states what is wrong and how to fix it; danger-ink is a secondary cue, so the error is still understandable in grayscale or to color-blind users.',
    },
    {
      criterion: 'Contrast (WCAG 1.4.3)',
      implementation:
        'text-danger-ink against the page or surface background is ≥4.5:1 at the token layer in both light and dark themes and across brands.',
    },
    {
      criterion: 'Focus stability (WCAG 2.1.1 / 3.2.3)',
      implementation:
        'ErrorText is not focusable and never steals focus when it appears; the user stays in the control that needs correcting.',
    },
    {
      criterion: 'Text resizing (WCAG 1.4.4)',
      implementation:
        'Font sizes use rem steps (text-xs / text-sm), so browser zoom or larger default text grows the message instead of clipping it.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-error-text',
      description:
        'Stable root class; themes can change type, spacing, or wrapping as a whole.',
    },
    {
      hook: 'data-size',
      description: 'Reflects size: xs or sm, for targeting each type step.',
    },
    {
      hook: 'data-slot="error-text"',
      description: 'Structural slot marker for themes and tests.',
    },
  ],
  related: ['Field', 'Input'],
};

export default doc;
