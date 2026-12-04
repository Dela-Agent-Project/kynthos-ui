import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'timer',
  name: 'Timer',
  title: 'Timer',
  summary:
    'A live elapsed duration for work in progress. It updates its own <time> text without re-rendering React, so a long-running task does not re-render its subtree every second.',
  category: 'display',
  status: 'new',
  batch: 22,
  props: [
    {
      name: 'startTime',
      type: 'number',
      defaultValue: '—',
      description: 'Unix milliseconds when the work began; omit to start counting at mount.',
    },
    {
      name: 'format',
      type: "'elapsed' | 'clock'",
      defaultValue: "'elapsed'",
      description:
        'elapsed reads "5 seconds", "2 minutes 5 seconds", or "1 hour 5 minutes"; clock reads m:ss or h:mm:ss.',
    },
    { name: 'type', type: "'body' | 'large' | 'label' | 'supporting' | 'code' | 'display-1…3' | 'inherit'", defaultValue: "'supporting'", description: 'Typography role.' },
    { name: 'size', type: "'4xs' … '4xl'", defaultValue: '—', description: 'Explicit font-size override.' },
    { name: 'color', type: "'primary' | 'secondary' | 'disabled' | 'placeholder' | 'accent' | 'inherit'", defaultValue: "'secondary'", description: 'Text color.' },
    { name: 'weight', type: "'normal' | 'medium' | 'semibold' | 'bold'", defaultValue: '—', description: 'Font-weight override.' },
  ],
  states: [
    { state: 'default', behavior: 'Renders "0 seconds" (or 0:00) and starts updating from mount or startTime.' },
    { state: 'hover', behavior: 'Not applicable: the timer is read-only.' },
    { state: 'active', behavior: 'Not applicable.' },
    { state: 'focus-visible', behavior: 'Not applicable: no tab stop.' },
    { state: 'disabled', behavior: 'Not applicable: unmount the timer to stop it.' },
    { state: 'loading', behavior: 'The timer itself represents an in-flight operation; keep it enabled while work runs.' },
    { state: 'readonly', behavior: 'Always read-only.' },
    { state: 'error', behavior: 'Not applicable.' },
    { state: 'empty', behavior: 'At zero elapsed it still renders "0 seconds"; there is no empty visual.' },
  ],
  a11y: [
    {
      criterion: 'Semantic time (HTML)',
      implementation: 'Renders a <time> element whose datetime holds an ISO 8601 duration such as PT5S.',
    },
    {
      criterion: 'Tabular figures',
      implementation: 'tabular-nums keeps the width stable while digits change.',
    },
    {
      criterion: 'No disruptive announcements (WCAG 4.1.3)',
      implementation:
        'The changing text is not a live region, so screen readers do not announce every second; pair it with your own status message if needed.',
    },
    { criterion: 'Reduced motion', implementation: 'No animation is added.' },
  ],
  theming: [
    { hook: '.kynthos-timer / [data-format] / [data-type] / [data-color]', description: 'Stable class and reflected props.' },
    { hook: '--kynthos-ink family', description: 'Text colors resolve to semantic ink tokens.' },
  ],
  related: ['timestamp', 'spinner', 'progress-bar'],
};

export default doc;
