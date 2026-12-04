import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'card',
  name: 'Card',
  title: 'Card',
  summary:
    'A container for grouping content. outline / surface / inset cover bordered, raised-surface and inset treatments; width, padding step and elevation add depth; isInteractive and isSelected turn a card into a clickable or selectable surface without splitting it into separate components; asChild merges the look onto an article, section or link.',
  category: 'layout',
  status: 'new',
  batch: 1,
  props: [
    {
      name: 'variant',
      type: "'outline' | 'surface' | 'inset'",
      defaultValue: "'outline'",
      description:
        'Shape. outline = border-line + overflow-hidden; surface = border + bg-surface + p-4; inset = bg-inset + px-4 py-3. Padding is applied separately from the variant so the padding prop can replace it cleanly.',
    },
    {
      name: 'padding',
      type: '0 | 1 | 2 | … | 10',
      defaultValue: 'variant default',
      description:
        'Padding step. When provided it replaces the variant’s default padding entirely; when omitted, surface keeps p-4 and inset keeps px-4 py-3.',
    },
    {
      name: 'width / height / maxWidth / minHeight',
      type: 'number | string',
      defaultValue: '—',
      description:
        'Sizing. Numbers are written as pixels, strings pass through (e.g. "40rem", "100%"), and style overrides them. Inline styles are used because arbitrary Tailwind values are banned by the style lint.',
    },
    {
      name: 'elevation',
      type: "'none' | 'low' | 'med' | 'high'",
      defaultValue: "'none'",
      description:
        'Shadow depth mapped to existing tokens: low = shadow-btn, med = shadow-card, high = shadow-raised. Does not change the border or background.',
    },
    {
      name: 'isInteractive',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Adds hover shadow and a shadow transition plus data-interactive. With href or onClick it makes the whole surface actionable; without them it is an affordance for a card whose own child is the control.',
    },
    {
      name: 'isSelected',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Draws a 2px accent ring and sets data-selected. A link overlay reports aria-current="true" and a button overlay reports aria-pressed; a plain div cannot carry aria-selected, so pair it with a Checkbox/Radio inside or a listbox parent for selection semantics.',
    },
    {
      name: 'href / target / rel',
      type: 'string',
      defaultValue: '—',
      description:
        'Renders a transparent link overlay covering the card. target="_blank" automatically adds noopener noreferrer. Disabled links drop href, keep role="link" and tabIndex=0, and set aria-disabled.',
    },
    {
      name: 'onClick',
      type: '(event: MouseEvent) => void',
      defaultValue: '—',
      description:
        'Renders a transparent button overlay (type="button"). Clicking anywhere on the card surface activates it; the event is never attached to the root div as a replaceable click target.',
    },
    {
      name: 'label',
      type: 'string',
      defaultValue: '—',
      description:
        'Accessible name for the overlay. Required whenever href or onClick is set; the visible card content does not automatically name the overlay.',
    },
    {
      name: 'isDisabled',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Overlay keeps its Tab stop and announces aria-disabled, but prevents navigation and callbacks. With asChild the child gets aria-disabled, is removed from the Tab order, becomes inert and has activation blocked in the capture phase.',
    },
    {
      name: 'contentClassName',
      type: 'string',
      defaultValue: '—',
      description:
        'Class for the content wrapper that appears when an overlay exists. The wrapper is pointer-events-none so clicks reach the overlay; put pointer-events-auto here or on nested controls to make them clickable.',
    },
    {
      name: 'asChild',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Merges classes and data-* onto a child such as article, section or an anchor via Radix Slot. No overlay is rendered: the child owns interaction semantics, and href/onClick are forwarded to it. When isDisabled is set with asChild, the child also gets aria-disabled, tabIndex -1 and inert.',
    },
    {
      name: 'children',
      type: 'ReactNode',
      defaultValue: '—',
      description: 'Card content. There are no header/footer subcomponents; the caller composes title, body and actions.',
    },
    {
      name: 'className',
      type: 'string',
      defaultValue: '—',
      description: 'Appended to the root class list with cn; use it for layout, not to reset token colors.',
    },
    {
      name: '...rest',
      type: "React.ComponentProps<'div'>",
      defaultValue: '—',
      description: 'Other native div attributes pass through, e.g. id, aria-*, data-testid; onClick is owned by the overlay props.',
    },
  ],
  states: [
    {
      state: 'default',
      behavior:
        'outline draws a 1px border-line and clips overflow; surface adds bg-surface and p-4 inside the border; inset uses bg-inset + px-4 py-3. All three share rounded-card.',
    },
    {
      state: 'interactive',
      behavior:
        'Hover raises the shadow to shadow-raised and the shadow transition runs; data-interactive marks the state for themes. The root itself is not focusable — the overlay link/button receives focus.',
    },
    {
      state: 'hover / active',
      behavior:
        'The overlay is transparent; pointer feedback comes from the elevation change. There is no pressed scale on the card.',
    },
    {
      state: 'focus-visible',
      behavior:
        'The overlay draws a 2px accent outline inset by 2px so the ring stays inside overflow-hidden corners. Keyboard focus follows the overlay, not the content wrapper.',
    },
    {
      state: 'selected',
      behavior:
        'A 2px accent ring surrounds the card and data-selected is set. The ring composes with elevation; a link overlay exposes aria-current and a button overlay exposes aria-pressed.',
    },
    {
      state: 'disabled',
      behavior:
        'Overlay stays in the Tab order, announces aria-disabled and blocks navigation and callbacks. With asChild the child is inert, leaves the Tab order and cannot activate through clicks or keys; the card keeps its normal colors.',
    },
    {
      state: 'loading',
      behavior: 'Not applicable: loading placeholders belong to Skeleton and do not change card structure.',
    },
    {
      state: 'readonly',
      behavior: 'Not applicable: the card itself has no input behavior.',
    },
    {
      state: 'error',
      behavior:
        'Not applicable: error content belongs to Alert or ErrorText; the card needs no special error styling.',
    },
    {
      state: 'empty',
      behavior:
        'children may be empty: the container keeps its border and padding; the caller decides whether to show an empty state (EmptyState).',
    },
    {
      state: 'prefers-reduced-motion',
      behavior: 'The shadow transition is short and non-essential; no extra animation is added.',
    },
    {
      state: 'Keyboard',
      behavior:
        'A plain container is not focusable. With a link/button overlay, Tab reaches the overlay and Enter/Space activates it via native semantics; with asChild, the child controls keyboard behavior.',
    },
  ],
  a11y: [
    {
      criterion: 'Semantic container (WCAG 1.3.1)',
      implementation:
        'Renders a div by default and does not fake a role; when article/section/li semantics are needed, asChild renders the real element and content still supplies the heading.',
    },
    {
      criterion: 'Interaction ownership (WCAG 2.1.1 / 4.1.2)',
      implementation:
        'Clickable cards use a transparent native link or button overlay instead of a div with onClick. The overlay has a required accessible name, keeps native roles and keyboard behavior, and can be disabled without leaving the Tab order.',
    },
    {
      criterion: 'Nested controls (WCAG 2.1.1)',
      implementation:
        'The content wrapper is pointer-events-none so the surface click works through text; nested interactive elements need pointer-events-auto so they rise above the overlay and stay operable.',
    },
    {
      criterion: 'Selection state (WCAG 4.1.2)',
      implementation:
        'isSelected writes data-selected for theming and maps to aria-current (link) or aria-pressed (button) on the overlay. A non-interactive card cannot expose aria-selected; selection must come from a real Checkbox, Radio or listbox option.',
    },
    {
      criterion: 'No extra nesting (WCAG 1.3.1)',
      implementation: 'asChild merges className and events through Radix Slot without inserting a wrapper.',
    },
    {
      criterion: 'Contrast (WCAG 1.4.3)',
      implementation:
        'border-line is decorative separation only; body text uses text-ink / text-ink-2, elevation is token-controlled, and text contrast stays at or above 4.5:1.',
    },
    {
      criterion: 'Visible focus (WCAG 2.4.7)',
      implementation:
        'The overlay uses the shared accent focus outline, drawn inset so overflow-hidden does not clip it. asChild children keep their own focus-visible rule.',
    },
  ],
  theming: [
    { hook: '.kynthos-card', description: 'Stable root class; themes can change radius, border, or elevation.' },
    { hook: 'data-variant', description: 'Reflects variant: outline / surface / inset.' },
    { hook: 'data-elevation', description: 'Reflects elevation: none / low / med / high.' },
    { hook: 'data-interactive / data-selected', description: 'Affordance and selection hooks; combine with the stable class for card-specific overrides.' },
    { hook: '[data-slot="card-interactive"]', description: 'Transparent link/button overlay; adjust the focus treatment here.' },
  ],
  related: ['item', 'badge', 'button', 'carousel'],
};

export default doc;
