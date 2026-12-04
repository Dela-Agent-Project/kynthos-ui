import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'visually-hidden',
  name: 'VisuallyHidden',
  title: 'Visually hidden',
  summary:
    'Content that stays in the accessibility tree but is removed from the visual layout. Use it for accessible names on icon-only controls and for polite live-region announcements. It is not a way to hide content from everyone.',
  category: 'layout',
  status: 'new',
  batch: 8,
  props: [
    {
      name: 'children',
      type: 'ReactNode',
      defaultValue: '—',
      description: 'Text or elements exposed to assistive technology. Only meaningful text should go here.',
    },
    {
      name: 'as',
      type: 'ElementType',
      defaultValue: "'span'",
      description:
        'Element to render. Use a block element such as div for aria-live regions; keep span for inline names.',
    },
    {
      name: 'className',
      type: 'string',
      defaultValue: '—',
      description: 'Merged last with cn. Do not use it to make the content visible; that defeats the component.',
    },
    {
      name: '...rest',
      type: 'HTMLAttributes<HTMLElement>',
      defaultValue: '—',
      description: 'Native attributes pass through, including aria-live, aria-atomic and id.',
    },
  ],
  states: [
    {
      state: 'default',
      behavior: 'Visually clipped to a one-pixel box but present in the accessibility tree and in layout flow as a zero-size element.',
    },
    { state: 'hover', behavior: 'Not applicable: the content has no visible box to hover.' },
    { state: 'active', behavior: 'Not applicable: it is not interactive.' },
    { state: 'focus-visible', behavior: 'Not applicable: it must not contain focusable content.' },
    { state: 'disabled', behavior: 'Not applicable: hidden text has no disabled state.' },
    { state: 'loading', behavior: 'Not applicable: use aria-busy on the live region instead.' },
    { state: 'readonly', behavior: 'Not applicable: no input behavior.' },
    { state: 'error', behavior: 'Not applicable: error text is usually visible; hidden error context can live here.' },
    {
      state: 'empty',
      behavior: 'Rendering nothing is a no-op; remove the element instead of keeping an empty live region.',
    },
  ],
  a11y: [
    {
      criterion: 'Name, role, value (WCAG 4.1.2)',
      implementation:
        'An icon-only button can carry its name in a VisuallyHidden span, so the accessible name exists without visible text.',
    },
    {
      criterion: 'Status messages (WCAG 4.1.3)',
      implementation:
        'A block VisuallyHidden with aria-live="polite" announces updates such as result counts without moving focus.',
    },
    {
      criterion: 'Not hiding from everyone (WCAG 1.3.1)',
      implementation:
        'The content remains in the accessibility tree. To remove content for all users, do not render it or use hidden.',
    },
    {
      criterion: 'No interactive content',
      implementation:
        'The element is clipped to a one-pixel box, so interactive children would be unreachable by pointer; keep it text-only.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-visually-hidden',
      description: 'Stable class for the clipping recipe; themes do not change it.',
    },
    {
      hook: 'k:sr-only',
      description: 'The class is the Tailwind sr-only recipe with the library prefix; no tokens are involved.',
    },
  ],
  related: ['button', 'icon'],
};

export default doc;
