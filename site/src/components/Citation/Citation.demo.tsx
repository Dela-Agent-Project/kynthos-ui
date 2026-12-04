import type { DemoEntry } from '@/docs/types';
import { Citation } from '@kynthos/ui';

function LabelDemo() {
  const source = { title: 'Kynthos documentation', url: 'https://ui.changyo.me' };
  return (
    <p className="k:text-sm k:leading-6 k:text-ink">
      Compound components keep the dependency direction visible
      <Citation number={1} source={source} /> because only approved compositions import base components.
    </p>
  );
}

function NumberDemo() {
  return (
    <p className="k:text-sm k:leading-6 k:text-ink">
      Roving tabindex is the recommended pattern for grouped controls
      <Citation number={2} source={{ title: 'WAI-ARIA APG', url: 'https://www.w3.org/WAI/ARIA/apg/' }} variant="number" />,
      and single-axis centering follows the flex axes
      <Citation number={3} source={{ title: 'CSS Flexbox', url: 'https://developer.mozilla.org/docs/Web/CSS/flex' }} variant="number" />.
    </p>
  );
}

function UnsafeDemo() {
  return (
    <p className="k:text-sm k:leading-6 k:text-ink">
      This source cannot be opened
      <Citation number={4} source={{ title: 'Unknown protocol', url: 'javascript:alert(1)' }} /> but its title stays
      readable.
    </p>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'label',
    title: 'Source chip',
    description: 'The label variant names the source next to the attributed sentence.',
    render: LabelDemo,
  },
  {
    id: 'number',
    title: 'Numbered markers',
    description: 'Superscript numbers stay compact in dense prose; the link name is the source title.',
    render: NumberDemo,
  },
  {
    id: 'unsafe',
    title: 'Rejected destination',
    description: 'A javascript: URL is never turned into a link; the citation degrades to plain text.',
    render: UnsafeDemo,
  },
];
