import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'status-dot',
  name: 'StatusDot',
  title: 'Status dot',
  summary:
    'A standalone status dot for tables, queues and presence: five semantic variants, a required accessible name, an optional pulse that respects reduced motion, an optional tooltip and a custom glyph.',
  category: 'feedback',
  status: 'new',
  batch: 17,
  props: [
    {
      name: 'variant',
      type: "'success' | 'warning' | 'error' | 'accent' | 'neutral'",
      defaultValue: '—',
      description: 'Required semantic color. The dot uses the matching ink token for at least 3:1 against the page.',
    },
    {
      name: 'label',
      type: 'string',
      defaultValue: '—',
      description:
        'Required accessible name. A dot is never color-only: the label carries the state for screen readers.',
    },
    {
      name: 'isPulsing',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Adds a ping layer for live states; prefers-reduced-motion removes the animation.',
    },
    {
      name: 'tooltip',
      type: 'string',
      defaultValue: '—',
      description: 'Optional hover/focus tooltip with extra detail. The label remains the accessible name.',
    },
    {
      name: 'icon',
      type: 'ReactNode',
      defaultValue: '—',
      description: 'Replaces the filled glyph while keeping the variant color and ring.',
    },
  ],
  states: [
    { state: 'success', behavior: 'Filled success ink dot, 8px.' },
    { state: 'warning', behavior: 'Filled warning ink dot; always paired with a text label or tooltip.' },
    { state: 'error', behavior: 'Filled danger ink dot for failed states.' },
    { state: 'accent', behavior: 'Accent ink for in-progress or informational states.' },
    { state: 'neutral', behavior: 'Muted ink for offline or unknown states.' },
    { state: 'pulsing', behavior: 'A ping layer expands behind the dot; the core stays fully opaque.' },
    { state: 'reduced motion', behavior: 'The ping layer stops; the static dot still conveys the state.' },
  ],
  a11y: [
    {
      criterion: 'Not color alone (WCAG 1.4.1)',
      implementation: 'The root is role="img" with a required label, so the state is announced even when color is unavailable.',
    },
    {
      criterion: 'Non-text contrast (WCAG 1.4.11)',
      implementation: 'Dots use the semantic ink tokens measured at 3:1 or more against surface backgrounds.',
    },
    {
      criterion: 'Keyboard access to the tooltip (WCAG 2.1.1)',
      implementation:
        'Only a dot with a tooltip becomes focusable (tabIndex 0), so keyboard users can open its detail; decorative dots stay out of the Tab order.',
    },
    {
      criterion: 'Motion (WCAG 2.3.3)',
      implementation: 'isPulsing is a small, non-essential animation and is removed under prefers-reduced-motion.',
    },
  ],
  theming: [
    { hook: '.kynthos-status-dot / [data-variant]', description: 'Dot color per semantic variant.' },
    { hook: '[data-slot="status-dot-pulse"]', description: 'Pulse layer opacity and animation.' },
  ],
  related: ['badge', 'alert', 'avatar'],
};

export default doc;
