import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'switch',
  name: 'Switch',
  title: 'Switch',
  summary:
    'A labelled boolean setting that takes effect immediately. Radix keeps the root a native button with role="switch"; a sibling native label points at it with htmlFor, so clicking the text toggles it, and the thumb slide and color change come from the same aria-checked state exposed to assistive technology.',
  category: 'forms',
  status: 'new',
  batch: 3,
  props: [
    {
      name: 'label',
      type: 'ReactNode',
      defaultValue: '—',
      description:
        'Visible label. When present, the text is a sibling native label linked to the switch button by for/id, so a click on the text toggles the switch and the accessible name comes from this text. The label does not wrap the control, which keeps the Radix hidden form input out of the label. Omit it only when you supply aria-label.',
    },
    {
      name: 'aria-label',
      type: 'string',
      defaultValue: '—',
      description:
        'Accessible name for a switch without a visible label. The type requires it whenever label is absent; there is no runtime fallback.',
    },
    {
      name: 'description',
      type: 'string',
      defaultValue: '—',
      description:
        'Supporting sentence under the row. It is linked through aria-describedby, so screen readers announce it as a description, never as part of the name.',
    },
    {
      name: 'size',
      type: "'sm' | 'md'",
      defaultValue: "'md'",
      description:
        'Track step, using the same vocabulary as Button and Input: sm is 28×16 px with a 12 px thumb, md is 36×20 px with a 16 px thumb. The thumb travel equals track width minus padding and thumb width in both steps.',
    },
    {
      name: 'checked',
      type: 'boolean',
      defaultValue: '—',
      description:
        'Controlled on/off value. When provided, the caller owns the state and must update it from onCheckedChange.',
    },
    {
      name: 'defaultChecked',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Initial value for uncontrolled use.',
    },
    {
      name: 'onCheckedChange',
      type: '(checked: boolean) => void',
      defaultValue: '—',
      description:
        'Reports every user toggle for both controlled and uncontrolled use. Radix calls it once per activation; no second inverted handler runs.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Native disabled on the button: removed from the Tab order, no click, no label click, and dimmed to half opacity with a not-allowed cursor.',
    },
    {
      name: 'required',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Exposes aria-required to assistive technology. An off switch is still an answer, so no native required attribute or blocked submission is added.',
    },
    {
      name: 'name',
      type: 'string',
      defaultValue: '—',
      description:
        'Form field name. Inside a form Radix mirrors the state into a hidden checkbox input, so the form submits value when the switch is on and nothing when it is off.',
    },
    {
      name: 'value',
      type: 'string | number',
      defaultValue: "'on'",
      description: 'Value submitted under name while the switch is on.',
    },
    {
      name: 'className',
      type: 'string',
      defaultValue: '—',
      description:
        'Extra classes for the field wrapper (label, control, and description together). The track keeps its own stable class kynthos-switch; restyle it through that hook instead.',
    },
  ],
  states: [
    {
      state: 'default',
      behavior:
        'Off: the track uses --kynthos-line-control, the control-boundary color designed for at least 3:1 against the page, and the thumb sits at the inline start on --kynthos-surface. On: the track uses --kynthos-accent and the thumb sits at the inline end on --kynthos-on-accent. Both ends keep the same inset because the padding, thumb size, and travel are derived from the track size.',
    },
    {
      state: 'hover',
      behavior:
        'Off darkens the track from --kynthos-line-control to --kynthos-ink-3; on steps from --kynthos-accent to --kynthos-accent-hover. Disabled switches do not react to hover.',
    },
    {
      state: 'active',
      behavior:
        'While pressed the track scales to 95 percent, the same press feedback as Button. The value flips when the click lands, and the thumb then slides on the transition tokens; there is no separate pressed overlay color.',
    },
    {
      state: 'focus-visible',
      behavior:
        'A 2 px --kynthos-accent outline with a 2 px offset is drawn on the track for keyboard focus. Pointer presses do not show it.',
    },
    {
      state: 'disabled',
      behavior:
        'Native disabled: opacity-50, cursor-not-allowed, removed from the Tab order; clicking the control or its label does nothing. Use disabledMessage-style explanation in surrounding text if the reason matters, because a disabled button cannot be focused for a tooltip.',
    },
    {
      state: 'loading',
      behavior:
        'Not applicable: the switch owns no async work. For a save in flight, disable it or keep the value controlled and show progress beside the row; do not fake a spinner inside the thumb.',
    },
    {
      state: 'empty',
      behavior: 'Not applicable: off is the empty state, and the switch has no placeholder structure.',
    },
    {
      state: 'readonly',
      behavior:
        'Not applicable: a switch always toggles. To present a fixed setting, disable it or render plain text instead of a control that looks editable.',
    },
    {
      state: 'error',
      behavior:
        'Not styled here: validation copy belongs to Field or an inline error element. aria-invalid and aria-describedby pass through to the root if a form layer needs to mark it, but the switch never draws an error state on its own.',
    },
    {
      state: 'prefers-reduced-motion',
      behavior:
        'The global reduced-motion rule collapses transitions to near zero, so the thumb jumps to its end position and the track color changes without sliding.',
    },
    {
      state: 'Keyboard',
      behavior:
        'Tab reaches an enabled switch; Space toggles it (Enter also activates the native button). No custom key handler is added, so behavior matches the platform button.',
    },
  ],
  a11y: [
    {
      criterion: 'Role (WAI-ARIA switch)',
      implementation:
        'Radix renders a native <button> with role="switch"; the control keeps native button semantics instead of being rebuilt from divs.',
    },
    {
      criterion: 'State (WCAG 4.1.2)',
      implementation:
        'aria-checked is "true" or "false" and is the single source for the visuals: the track uses aria-checked and the thumb uses group-aria-checked, so the painted state cannot drift from the announced state.',
    },
    {
      criterion: 'Keyboard operable (WCAG 2.1.1)',
      implementation:
        'Space toggles the focused switch and Enter activates the native button. No keydown interception, so browser and assistive-technology behavior stays intact.',
    },
    {
      criterion: 'Name and label association (WCAG 1.3.1, 2.5.3)',
      implementation:
        'The visible label is a sibling of the control and is linked with for/id. Clicking the text toggles the switch. Without a visible label the type requires aria-label, so an unnamed switch cannot be written by accident.',
    },
    {
      criterion: 'Description is not the name',
      implementation:
        'description is exposed only through aria-describedby; the accessible name remains the visible label (or aria-label). A caller aria-describedby is merged, not replaced.',
    },
    {
      criterion: 'Trigger semantics unchanged',
      implementation:
        'The component does not invert onClick, add key handlers, or swap the element for a custom role. Radix’s onClick flips the state once; a label click is forwarded by the browser to the same button.',
    },
    {
      criterion: 'Disabled semantics',
      implementation:
        'Uses native disabled, so the control leaves the Tab order and cannot be activated by pointer, label, or keyboard. No aria-disabled imitation is used.',
    },
    {
      criterion: 'Visible focus (WCAG 2.4.7)',
      implementation:
        'focus-visible draws a 2 px --kynthos-accent outline with a 2 px offset on the track.',
    },
    {
      criterion: 'Contrast (WCAG 1.4.11)',
      implementation:
        'The off track uses --kynthos-line-control, the token reserved for control boundaries at 3:1 or better against the page, so the track itself stays visible. The thumb uses --kynthos-surface off and --kynthos-on-accent on; both token pairs stay distinct from their track in both themes. The on track steps to --kynthos-accent and the focus ring uses --kynthos-accent.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-switch',
      description:
        'Stable class on the track (the Radix root button). Themes can resize or recolor the track here.',
    },
    {
      hook: '.kynthos-switch-thumb',
      description:
        'Stable class on the thumb span. Size and travel live in the size variant classes, not in inline styles.',
    },
    {
      hook: '.kynthos-switch-field',
      description:
        'Wrapper holding the label row and description; use it to adjust the gap between them.',
    },
    {
      hook: 'data-size',
      description:
        'Reflects sm or md on the field wrapper, the track, and the thumb, e.g. [data-size="sm"].',
    },
    {
      hook: '[aria-checked="true"] / group-aria-checked',
      description:
        'Checked styling hangs off Radix’s aria-checked attribute instead of Radix’s state data attribute, because arbitrary-value variants are banned by the style lint. A theme targets the track with [aria-checked="true"] and the thumb through a .group ancestor rule.',
    },
    {
      hook: 'data-disabled',
      description:
        'Present on the field wrapper when disabled is true, and set by Radix on the track and thumb.',
    },
  ],
  related: ['Field', 'Button'],
};

export default doc;
