import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'input',
  name: 'Input',
  title: 'Input',
  summary:
    'Single-line text input. Outline is the default, sharing outline/ghost vocabulary and sm/md/lg height steps with Button; the error state is driven by aria-invalid, while labels and error text belong to Field.',
  category: 'controls',
  status: 'stable',
  batch: 1,
  props: [
    { name: 'variant', type: "'outline' | 'ghost'", defaultValue: "'outline'", description: 'Visual variant. outline is a field surface with a control border; ghost drops the border and reveals a surface on hover. Same vocabulary as Button.' },
    { name: 'size', type: "'sm' | 'md' | 'lg'", defaultValue: "'md'", description: 'Control height step: h-control-sm / md / lg (28/32/40px). lg uses rounded-card; the rest use rounded-control. This prop takes over the native size attribute (character width); use className for character width.' },
    { name: 'type', type: 'string', defaultValue: "'text'", description: 'Native input type, passed through; defaults to text.' },
    { name: 'placeholder', type: 'string', defaultValue: '—', description: 'Empty-state hint in ink-3. It does not replace a label: provide an accessible name with label or Field.' },
    { name: 'value', type: 'string | number', defaultValue: '—', description: 'Controlled value, passed straight to the native input; no extra state wrapper.' },
    { name: 'defaultValue', type: 'string | number', defaultValue: '—', description: 'Uncontrolled initial value, passed straight to the native input.' },
    { name: 'onChange', type: 'ChangeEventHandler<HTMLInputElement>', defaultValue: '—', description: 'Native change handler, passed through.' },
    { name: 'disabled', type: 'boolean', defaultValue: 'false', description: 'Native disabled. opacity-50, cursor-not-allowed, and removed from the Tab order.' },
    { name: 'readOnly', type: 'boolean', defaultValue: 'false', description: 'Native read-only. Keeps full opacity, switches to inset, and the value stays copyable and submittable.' },
    { name: 'aria-invalid', type: 'boolean | "false" | "true" | "grammar" | "spelling"', defaultValue: '—', description: 'Error semantics. When true, the border becomes danger-ink and gains shadow-invalid; color alone is not enough—render error text too (usually via Field).' },
    { name: 'aria-describedby', type: 'string', defaultValue: '—', description: 'IDs that connect hints and errors. Field merges and injects them automatically.' },
    { name: 'name / id / autoComplete / inputMode', type: 'Native input attributes', defaultValue: '—', description: 'All other native input attributes (including ref) pass through unchanged.' },
    { name: 'className', type: 'string', defaultValue: '—', description: 'Appended to the root class list with cn, after component styles, so utility classes can be overridden.' },
  ],
  states: [
    { state: 'default', behavior: 'outline: bg-field with a line-control border; ghost: transparent surface and border. Height follows size; placeholder uses ink-3.' },
    { state: 'hover', behavior: 'outline strengthens the border from line-control to ink-3 (darker in light, lighter in dark); ghost only changes to the hover surface with no border; disabled does not respond to hover.' },
    { state: 'active', behavior: 'Not applicable: the native caret and text selection provide feedback; there is no extra pressed style.' },
    { state: 'focus-visible', behavior: 'Keyboard focus shows a 2px accent outline with a 2px offset; pointer clicks do not. The caret and selection remain available.' },
    { state: 'disabled', behavior: 'Native disabled: opacity-50, cursor-not-allowed, no input, and removed from the Tab order.' },
    { state: 'loading', behavior: 'Not applicable: Input does not own async work; a wrapper (for example, a search field with a clear or status icon) handles it.' },
    { state: 'readonly', behavior: 'Native readOnly: full opacity, inset surface, focusable, selectable, and submittable.' },
    { state: 'error', behavior: 'When aria-invalid=true, the border uses danger-ink with shadow-invalid; hover keeps the error border. Field supplies the error text and adds it to aria-describedby.' },
    { state: 'empty', behavior: 'Not applicable: placeholder covers the empty value; there is no separate empty structure.' },
    { state: 'prefers-reduced-motion', behavior: 'Global fallback: the base layer drops transition duration to 0.01ms, so color changes are instant.' },
    { state: 'Keyboard', behavior: 'Native input: typing and IME input, arrow-key caret movement, Tab, and Enter submission are handled by the browser.' },
  ],
  a11y: [
    { criterion: 'Accessible name', implementation: "The component does not invent a label: supply one via an external label htmlFor, aria-label, or Field's label." },
    { criterion: 'Error semantics (WCAG 3.3.1)', implementation: 'Native aria-invalid is passed through; styles add border and shadow only when aria-invalid=true, never relying on color alone; Field provides error text with role=alert.' },
    { criterion: 'Disabled semantics', implementation: 'Uses the native disabled attribute; the control leaves the Tab order and is not submitted.' },
    { criterion: 'Read-only semantics', implementation: 'Uses native readOnly; the value stays readable, selectable, and submittable.' },
    { criterion: 'Contrast (WCAG 1.4.3)', implementation: 'Body text uses ink and placeholders use ink-3; both were corrected to 4.5:1 at the token layer.' },
    { criterion: 'Visible focus (WCAG 2.4.7)', implementation: 'focus-visible uses a 2px accent outline with a 2px offset, not a color change alone.' },
    { criterion: 'Keyboard operable (WCAG 2.1.1)', implementation: 'A native input; Tab order and text-editing keyboard behavior come from the browser.' },
  ],
  theming: [
    { hook: '.kynthos-input', description: 'Stable root class; themes can target the component as a whole.' },
    { hook: 'data-variant', description: 'Reflects variant, e.g. [data-variant="ghost"].' },
    { hook: 'data-size', description: 'Reflects size for per-size padding and font adjustments.' },
    { hook: '[aria-invalid="true"]', description: 'Error hook driven by the native aria-invalid attribute.' },
    { hook: 'data-slot="input"', description: 'Structural slot marker for themes and tests.' },
  ],
  related: ['Field', 'Button'],
};

export default doc;
