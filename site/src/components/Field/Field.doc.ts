import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'field',
  name: 'Field',
  title: 'Field',
  summary:
    "Wraps a single form control with a label, hint, and error text, using useId to connect htmlFor, aria-labelledby, aria-describedby, aria-invalid, and aria-required to the child. Disabled and read-only remain the child's job.",
  category: 'forms',
  status: 'stable',
  batch: 1,
  props: [
    { name: 'label', type: 'ReactNode', defaultValue: '—', description: 'Label text, required and always rendered. The <label> htmlFor points at the control id, so clicking the label focuses the control.' },
    { name: 'children', type: 'ReactElement', defaultValue: '—', description: 'One form control element (Input, native input, select, or a custom control). Field injects id, aria-labelledby, aria-describedby, aria-invalid, and aria-required via cloneElement; custom controls must forward these props to the real form element. Select and RadioGroup do this: Select passes them to its combobox trigger, and RadioGroup spreads them onto its role=radiogroup div, so the Field label names the group through aria-labelledby even though a div cannot be the target of htmlFor. Do not also pass a visible label to Checkbox or Switch inside Field: the aria-labelledby from Field wins, so the inner native label would stop naming the control.' },
    { name: 'hint', type: 'ReactNode', defaultValue: '—', description: "Supporting text below the control, text-ink-3 and text-xs; its id enters the control's aria-describedby." },
    { name: 'error', type: 'ReactNode', defaultValue: '—', description: 'Validation error text, text-danger-ink and text-xs, announced immediately by role=alert; the control also receives aria-invalid=true.' },
    { name: 'required', type: 'boolean', defaultValue: 'false', description: 'Required. Adds aria-required=true and a visible asterisk; it does not set native required—whether submission is blocked is the form’s job.' },
    { name: 'optional', type: 'ReactNode', defaultValue: '—', description: 'Optional marker text (for example, “Optional”), rendered only when not required; it is visible copy only and does not change aria-required.' },
    { name: 'className', type: 'string', defaultValue: '—', description: 'Appended to the root class list with cn, after component styles; controls width and outer spacing.' },
    { name: 'Other div attributes', type: 'ComponentProps<"div">', defaultValue: '—', description: 'Native div attributes (id, data-*, style) pass to the root; children is excluded.' },
  ],
  states: [
    { state: 'default', behavior: 'A label row (label plus required/optional marker), the control, then hint and error; vertical spacing uses gap-1.5.' },
    { state: 'hover', behavior: 'Not applicable: Field has no hover feedback; the control owns hover and border changes.' },
    { state: 'active', behavior: 'Not applicable: Field carries no click action.' },
    { state: 'focus-visible', behavior: 'Not applicable: focus lands on the control, and Field neither intercepts nor redraws the ring; the control shows its own focus-visible style.' },
    { state: 'disabled', behavior: 'Not applicable: Field does not accept disabled and does not dim the label; the child expresses it with native disabled, avoiding two visuals for one state.' },
    { state: 'loading', behavior: 'Not applicable: Field has no loading state; an outer composition provides loading feedback.' },
    { state: 'readonly', behavior: 'Not applicable: the child expresses readOnly; Field does not change label or hint styles.' },
    { state: 'error', behavior: 'With error, Field renders role=alert text and gives the control aria-invalid=true; hint and error ids both enter aria-describedby.' },
    { state: 'empty', behavior: 'Not applicable: Field is a layout and association layer with no empty state.' },
    { state: 'prefers-reduced-motion', behavior: 'Not applicable: Field has no transitions or animation; error text appears immediately.' },
    { state: 'Keyboard', behavior: 'Tab enters the control; clicking the label focuses it; hint and error are read via aria-describedby on focus, and errors are announced by role=alert.' },
  ],
  a11y: [
    { criterion: 'Label association (WCAG 1.3.1)', implementation: "The label has its own id and htmlFor points at the control id: reuse the child's id when present, otherwise generate one with useId and inject the same id via cloneElement. The same label id is injected as the child's aria-labelledby, so controls that cannot be labelled by htmlFor (a radiogroup div) still receive the visible label as their accessible name. A child-provided aria-labelledby wins." },
    { criterion: 'Description association (WCAG 1.3.1)', implementation: "hint and error each get a useId, merged into the control's aria-describedby; an existing aria-describedby is preserved, not overwritten." },
    { criterion: 'Error announcement (WCAG 3.3.1)', implementation: 'Error text lives in a role=alert element and is announced when it appears; the control also gets aria-invalid=true.' },
    { criterion: 'Required semantics (WCAG 3.3.2)', implementation: 'required adds aria-required=true and a visible asterisk; the asterisk is aria-hidden so it does not pollute the name. DatePicker is a native button and does not accept aria-required, so a required DatePicker communicates the requirement only through the visible label/marker and any hint or error text; do not rely on the asterisk for screen-reader users.' },
    { criterion: 'Clickable label (WCAG 2.5.3)', implementation: 'Uses a native label with htmlFor; clicking the text focuses the control.' },
    { criterion: 'Contrast (WCAG 1.4.3)', implementation: 'Label uses ink, hint uses ink-3, error uses danger-ink; all corrected to 4.5:1 at the token layer.' },
    { criterion: 'Keyboard operable (WCAG 2.1.1)', implementation: 'Field inserts no focusable elements; Tab order contains only the control.' },
  ],
  theming: [
    { hook: '.kynthos-field', description: 'Stable root class; themes can adjust spacing and layout together.' },
    { hook: 'data-required', description: 'Present with value true when required; use it to adjust markers or label styling.' },
    { hook: 'data-invalid', description: 'Present with value true when error is set; use it for overall error styling.' },
    { hook: 'data-slot="field"', description: 'Structural slot marker for themes and tests.' },
  ],
  related: ['Input'],
};

export default doc;
