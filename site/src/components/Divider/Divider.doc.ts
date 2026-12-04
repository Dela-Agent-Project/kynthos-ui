import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'divider',
  name: 'Divider',
  title: 'Divider',
  summary:
    'A separator that divides sections. Horizontal or vertical, subtle or strong, with an optional label between two rule segments. It is a semantic separator, not a border on another component.',
  category: 'layout',
  status: 'new',
  batch: 8,
  props: [
    {
      name: 'orientation',
      type: "'horizontal' | 'vertical'",
      defaultValue: "'horizontal'",
      description: 'Axis of the rule. Vertical dividers stretch to the height of their flex row.',
    },
    {
      name: 'variant',
      type: "'subtle' | 'strong'",
      defaultValue: "'subtle'",
      description:
        'subtle uses the line token for related content; strong uses line-strong for a high-contrast boundary.',
    },
    {
      name: 'label',
      type: 'ReactNode',
      defaultValue: '—',
      description:
        'Optional text between two rule segments. The rules are aria-hidden; the container keeps role="separator".',
    },
    {
      name: 'className',
      type: 'string',
      defaultValue: '—',
      description: 'Merged last with cn. Use it for margins, not to replace the line color.',
    },
    {
      name: '...rest',
      type: "React.ComponentProps<'div'>",
      defaultValue: '—',
      description: 'Native div attributes pass through, e.g. id, data-testid, aria-label.',
    },
  ],
  states: [
    {
      state: 'default',
      behavior: 'A one-pixel rule in the line token (or line-strong), with role="separator" and aria-orientation.',
    },
    { state: 'hover', behavior: 'Not applicable: the divider is not interactive.' },
    { state: 'active', behavior: 'Not applicable: it cannot be pressed.' },
    { state: 'focus-visible', behavior: 'Not applicable: it adds no tab stop.' },
    { state: 'disabled', behavior: 'Not applicable: separators have no disabled concept.' },
    { state: 'loading', behavior: 'Not applicable: no async state.' },
    { state: 'readonly', behavior: 'Not applicable: no input behavior.' },
    { state: 'error', behavior: 'Not applicable: no validation state.' },
    { state: 'empty', behavior: 'Without a label only the rule renders; with an empty label the rules still meet in the middle.' },
  ],
  a11y: [
    {
      criterion: 'Separator semantics (ARIA)',
      implementation:
        'The root has role="separator" and aria-orientation matching the visual axis, so assistive technology can announce the boundary.',
    },
    {
      criterion: 'Decorative segments (WCAG 1.1.1)',
      implementation:
        'The two rule spans are aria-hidden; only the label text is exposed, once.',
    },
    {
      criterion: 'Contrast (WCAG 1.4.11)',
      implementation:
        'Both variants use line tokens; the strong variant is for boundaries that must remain visible against adjacent surfaces.',
    },
    {
      criterion: 'Keyboard (WCAG 2.1.1)',
      implementation: 'No tab stop and no key handling; the divider is structural only.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-divider / [data-orientation] / [data-variant]',
      description: 'Stable class and reflected visual props for theme overrides.',
    },
    {
      hook: '--kynthos-line / --kynthos-line-strong',
      description: 'The two weights resolve to line tokens; there are no raw border colors.',
    },
  ],
  related: ['stack', 'grid'],
};

export default doc;
