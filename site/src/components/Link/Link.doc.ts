import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'link',
  name: 'Link',
  title: 'Link',
  summary:
    'A text link with token colors, optional underline, external-link handling and a disabled state. LinkProvider lets an app swap in its router link once, so components that render links stay router-agnostic.',
  category: 'controls',
  status: 'new',
  batch: 8,
  props: [
    {
      name: 'href',
      type: 'string',
      defaultValue: '—',
      description: 'Destination. Omitted when isDisabled, so the anchor cannot navigate.',
    },
    {
      name: 'type',
      type: "'body' | 'large' | 'label' | 'supporting' | 'code' | 'display-1' | 'display-2' | 'display-3' | 'inherit'",
      defaultValue: "'body'",
      description: 'Typographic role. Code uses the mono font; display roles use the display scale.',
    },
    {
      name: 'size',
      type: "'4xs' | '3xs' | '2xs' | 'xsm' | 'sm' | 'base' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl'",
      defaultValue: '—',
      description: 'Optional size override; when omitted the type role supplies the size.',
    },
    {
      name: 'weight',
      type: "'normal' | 'medium' | 'semibold' | 'bold'",
      defaultValue: '—',
      description: 'Optional font-weight override.',
    },
    {
      name: 'color',
      type: "'primary' | 'secondary' | 'disabled' | 'placeholder' | 'accent' | 'inherit'",
      defaultValue: "'accent'",
      description:
        'Token color. accent uses accent-ink and steps to ink on hover; inherit keeps the surrounding text color.',
    },
    {
      name: 'hasUnderline',
      type: 'boolean',
      defaultValue: 'false',
      description: 'When true the underline is always on; otherwise it appears on hover.',
    },
    {
      name: 'display',
      type: "'inline' | 'block'",
      defaultValue: "'inline'",
      description: 'Inline link or a full-width block link.',
    },
    {
      name: 'isExternalLink',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Defaults target to _blank and rel to noreferrer noopener, and appends the newTabLabel to the accessible name.',
    },
    {
      name: 'newTabLabel',
      type: 'string',
      defaultValue: "'(opens in new tab)'",
      description: 'Visually hidden text appended for external links so the new window is announced.',
    },
    {
      name: 'isDisabled',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Removes href, target and rel, blocks onClick, sets aria-disabled and role="link", and keeps a tab stop so the state is discoverable.',
    },
    {
      name: 'as',
      type: 'ElementType',
      defaultValue: 'LinkProvider value or a',
      description: 'Overrides the component for one link, e.g. a router link.',
    },
  ],
  states: [
    {
      state: 'default',
      behavior: 'Accent text with a hover underline. Other colors keep the same underline behavior.',
    },
    {
      state: 'hover',
      behavior:
        'Underline appears (or stays when hasUnderline); accent links step from accent-ink to ink for a visible color change. Touch devices do not require hover to expose meaning.',
    },
    { state: 'active', behavior: 'The browser default press feedback on the anchor remains; no extra transform is added.' },
    {
      state: 'focus-visible',
      behavior: 'A 2px accent outline with a 2px offset, shared with buttons and inputs. Pointer focus does not show it.',
    },
    {
      state: 'disabled',
      behavior:
        'No href, aria-disabled="true", role="link", cursor-not-allowed, 60% opacity; onClick never fires. It keeps a tab stop so the state is discoverable.',
    },
    { state: 'loading', behavior: 'Not applicable: navigation is synchronous from the component view; use a busy state on the surrounding content.' },
    { state: 'readonly', behavior: 'Not applicable: links have no readonly mode.' },
    { state: 'error', behavior: 'Not applicable: link errors belong to the destination page, not the anchor.' },
    { state: 'empty', behavior: 'A link with no children has no accessible name; always provide visible text or a VisuallyHidden label.' },
  ],
  a11y: [
    {
      criterion: 'Link purpose (WCAG 2.4.4)',
      implementation:
        'The visible text is the accessible name. External links append a hidden “opens in new tab” phrase instead of relying on an icon.',
    },
    {
      criterion: 'Focus visible (WCAG 2.4.7)',
      implementation: 'A 2px accent outline with a 2px offset on :focus-visible, matching the rest of the system.',
    },
    {
      criterion: 'Contrast (WCAG 1.4.3)',
      implementation:
        'Accent links use accent-ink, which is checked at 4.5:1 on page surfaces in all three brands and both themes.',
    },
    {
      criterion: 'Keyboard (WCAG 2.1.1)',
      implementation:
        'Enter activates an anchor natively; Space scrolls the page rather than activating a link. Disabled links stay focusable (tabIndex 0) with role="link" so the state is not hidden from keyboard users.',
    },
    {
      criterion: 'Router integration',
      implementation:
        'LinkProvider supplies a component that receives href and anchor props, so client-side navigation keeps the same semantics.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-link / [data-type] / [data-color] / [data-display]',
      description: 'Stable class and reflected visual props for theme overrides.',
    },
    {
      hook: '--kynthos-accent-ink / --kynthos-accent',
      description: 'Rest and hover colors come from accent tokens; no raw link blue is emitted.',
    },
  ],
  related: ['button', 'inline-button'],
};

export default doc;
