import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'code',
  name: 'Code',
  title: 'Code',
  summary:
    'Inline code for short technical references in prose: a monospace face on a muted background with a small radius. Renders a semantic <code> that keeps left-to-right direction inside right-to-left text.',
  category: 'display',
  status: 'new',
  batch: 22,
  props: [
    { name: 'children', type: 'ReactNode', description: 'The inline code content.' },
    {
      name: 'color',
      type: "'primary' | 'secondary' | 'inherit'",
      defaultValue: "'primary'",
      description: 'Text color: primary ink, secondary ink, or the surrounding text color.',
    },
    {
      name: 'size',
      type: "'inherit'",
      defaultValue: '—',
      description: 'Set to inherit to take the surrounding font size and line height.',
    },
    {
      name: '...rest',
      type: "React.ComponentProps<'code'>",
      defaultValue: '—',
      description: 'Native code attributes pass through; dir defaults to ltr and can be overridden.',
    },
  ],
  states: [
    { state: 'default', behavior: 'Monospace text with the inset background token and a small radius.' },
    { state: 'hover', behavior: 'Not applicable: inline code is not interactive.' },
    { state: 'active', behavior: 'Not applicable.' },
    { state: 'focus-visible', behavior: 'Not applicable: no tab stop.' },
    { state: 'disabled', behavior: 'Not applicable.' },
    { state: 'loading', behavior: 'Not applicable.' },
    { state: 'readonly', behavior: 'Not applicable.' },
    { state: 'error', behavior: 'Not applicable.' },
    { state: 'empty', behavior: 'With empty content the background still paints a small pill; give it content.' },
  ],
  a11y: [
    {
      criterion: 'Semantic code (HTML)',
      implementation: 'Renders a real <code> element, so assistive technology can apply code semantics.',
    },
    {
      criterion: 'Bidirectional text',
      implementation:
        'dir="ltr" keeps code order inside right-to-left prose; a caller can still override it explicitly.',
    },
    {
      criterion: 'Line breaking',
      implementation: 'break-words prevents a long token from overflowing its container.',
    },
    { criterion: 'Keyboard', implementation: 'No tab stop and no key handling; inline code is read, not operated.' },
  ],
  theming: [
    { hook: '.kynthos-code / [data-color] / [data-size]', description: 'Stable class and reflected props.' },
    {
      hook: '--kynthos-inset / --kynthos-ink / --kynthos-ink-2 / --font-mono',
      description: 'Background, text, and monospace face all resolve to tokens.',
    },
  ],
  related: ['code-block', 'kbd', 'markdown'],
};

export default doc;
