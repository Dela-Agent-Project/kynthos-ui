import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'panel-toggle',
  name: 'PanelToggle',
  title: 'Panel toggle',
  summary:
    'An icon-only ghost button that expands or collapses a named panel. It is controlled: the parent owns collapsed and receives onToggle. The accessible name and tooltip both read “Expand {label}” or “Collapse {label}”, and aria-expanded reports the current state.',
  category: 'controls',
  status: 'new',
  batch: 7,
  props: [
    {
      name: 'collapsed',
      type: 'boolean',
      defaultValue: '—',
      description:
        'Required controlled state. true means the panel is closed: the icon becomes PanelLeftOpen, aria-expanded is false, and the name reads “Expand {label}”. false shows PanelLeftClose with aria-expanded true. The value is also reflected as data-collapsed on the wrapper.',
    },
    {
      name: 'onToggle',
      type: '() => void',
      defaultValue: '—',
      description:
        'Called when the button is activated by pointer, Enter, or Space. It receives no event and it does not change collapsed itself; the parent flips the state. Click is owned by the component, so the native onClick prop is omitted from the type.',
    },
    {
      name: 'label',
      type: 'string',
      defaultValue: '—',
      description:
        'Required panel name, for example “Filters panel”. It is not rendered visually; it completes the accessible name and the title tooltip, producing “Expand Filters panel” or “Collapse Filters panel”. Keep it short and name the region, not the icon.',
    },
    {
      name: 'controlsId',
      type: 'string',
      defaultValue: '—',
      description:
        'id of the region the button controls, written to aria-controls. Point it at an element that stays in the DOM while collapsed (for example with hidden) so the reference never goes stale. When omitted, aria-controls is absent rather than empty.',
    },
    {
      name: 'className',
      type: 'string',
      defaultValue: '—',
      description:
        'Appended to the real button class list with cn. Use it for placement inside a header; the wrapper is always display: contents and cannot be styled.',
    },
    {
      name: '...rest',
      type: "Omit<React.ComponentProps<'button'>, 'onClick'>",
      defaultValue: '—',
      description:
        'Other native button attributes pass through, e.g. disabled, id, form, data-*, and aria-describedby. variant and size are fixed to ghost / icon-sm so the control keeps one shape across panels. The component owns aria-label, aria-expanded, aria-controls, and title, so caller values for those do not win.',
    },
  ],
  states: [
    {
      state: 'default',
      behavior:
        'Expanded: a ghost icon-sm button (28px square) with a PanelLeftClose glyph at size-4, aria-expanded="true", and the name “Collapse {label}”. Collapsed: the glyph becomes PanelLeftOpen, aria-expanded turns false, and the name becomes “Expand {label}”. The wrapper span has data-slot="panel-toggle" and data-collapsed.',
    },
    {
      state: 'hover',
      behavior:
        'Button ghost hover: bg-hover and text-ink, with the pointer cursor. The wrapper is display: contents, so it never intercepts the pointer; the whole 28px square is the hit area.',
    },
    {
      state: 'active',
      behavior:
        'Button pressed feedback: the icon scales to 95%. The wrapper adds no pressed style of its own.',
    },
    {
      state: 'focus-visible',
      behavior:
        'Keyboard focus shows the shared 2px accent outline with 2px offset around the 28px button. Pointer focus does not add a second ring.',
    },
    {
      state: 'disabled',
      behavior:
        'Native disabled: removed from the Tab order, no pointer or keyboard activation, 50% opacity, cursor-not-allowed, and onToggle is never called. The accessible name and title remain, so the control can still be identified; explain why the panel is fixed in nearby text.',
    },
    {
      state: 'loading',
      behavior:
        'Not applicable: toggling is a synchronous parent state change. If the panel content is loading, keep the toggle enabled and announce the busy region with aria-busy and role="status" inside the panel.',
    },
    {
      state: 'readonly',
      behavior:
        'Not applicable: there is no read-only mode. A panel that must always stay open should omit the toggle instead of showing a disabled one with no explanation.',
    },
    {
      state: 'error',
      behavior:
        'Not applicable: the control does not validate anything. Errors in panel content belong to Alert or ErrorText.',
    },
    {
      state: 'empty',
      behavior:
        'label is required and should be non-empty. An empty string still produces “Expand ” / “Collapse ”, which names the button poorly. The component renders no children of its own besides the icon.',
    },
    {
      state: 'prefers-reduced-motion',
      behavior:
        'The icon swap is instant; only Button’s standard color and scale transitions apply, and they follow the global reduced-motion rule. Any panel open/close animation belongs to the parent and must be reduced or removed separately.',
    },
    {
      state: 'Keyboard',
      behavior:
        'One Tab stop. Enter and Space activate the native button and call onToggle. No arrow keys, Escape, or focus trap: the panel is not a popup, and focus stays on the toggle after activation.',
    },
  ],
  a11y: [
    {
      criterion: 'Name for an icon-only button (WCAG 4.1.2 / 2.4.4)',
      implementation:
        'The button has no visible text, so aria-label is required and derived from label: “Expand Filters panel” or “Collapse Filters panel”. title repeats the same words, so the tooltip and the announced name agree; sighted and screen reader users hear one action, not two.',
    },
    {
      criterion: 'Expanded state (WCAG 4.1.2)',
      implementation:
        'aria-expanded is always present and equals !collapsed. Screen readers announce the state change without moving focus, so the user knows the panel opened or closed while staying on the button.',
    },
    {
      criterion: 'Relationship to the panel (WCAG 1.3.1 / 4.1.2)',
      implementation:
        'controlsId goes to aria-controls. Point it at a region that stays mounted while collapsed, for example a div with the hidden attribute; then the reference is always resolvable. Because aria-controls support is uneven, aria-expanded is the primary state signal, not the relationship.',
    },
    {
      criterion: 'Keyboard operation (WCAG 2.1.1)',
      implementation:
        'Renders a native button, so Tab reaches it and Enter or Space activates it through the browser. No custom key handling is added, and onToggle runs exactly once per activation.',
    },
    {
      criterion: 'Visible focus (WCAG 2.4.7)',
      implementation:
        'The button uses the shared :focus-visible rule: a 2px accent outline with 2px offset, visible against page and surface backgrounds in both themes.',
    },
    {
      criterion: 'Contrast (WCAG 1.4.11)',
      implementation:
        'The ghost icon uses text-ink-3 and darkens to text-ink on hover; both are verified at 4.5:1 or higher, above the 3:1 non-text minimum. The button has no border, so the icon itself must carry the contrast.',
    },
    {
      criterion: 'Disabled still identifiable (WCAG 1.4.3 / 4.1.2)',
      implementation:
        'Disabled uses native disabled, so the control leaves the Tab order and cannot be activated, but its name and title remain in the accessibility tree. Dimming alone never hides what the control does; the reason belongs in visible copy.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-panel-toggle',
      description:
        'Stable class on the real button; a theme can change the icon color, hover treatment, or pressed scale for every panel toggle at once.',
    },
    {
      hook: '[data-slot="panel-toggle"]',
      description:
        'The display: contents wrapper that carries the structural marker. It generates no box, so it is safe for layout but cannot take margin or background.',
    },
    {
      hook: '[data-collapsed="true" | "false"]',
      description:
        'Reflects the controlled state on the wrapper, so a theme can target the collapsed control or its neighbours without reading React state.',
    },
    {
      hook: '[data-slot="panel-toggle"] svg',
      description:
        'The current lucide glyph (PanelLeftClose or PanelLeftOpen). It is aria-hidden and sized with size-4; a theme can adjust stroke width or size here.',
    },
  ],
  related: ['PanelHeader', 'Button'],
};

export default doc;
