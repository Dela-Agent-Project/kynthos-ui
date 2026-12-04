import type { DemoEntry } from '@/docs/types';
import { Link } from '@kynthos/ui';

function BasicDemo() {
  return (
    <p className="k:text-sm k:leading-6 k:text-ink">
      Course materials live in the{' '}
      <Link href="/components/link">syllabus link</Link>, and the reading list follows the same
      anchor styling.
    </p>
  );
}

function UnderlineDemo() {
  return (
    <div className="k:flex k:flex-col k:gap-2">
      <Link href="/components/link" hasUnderline>
        Always underlined
      </Link>
      <Link href="/components/link">Underline on hover</Link>
      <Link href="/components/link" color="secondary">
        Secondary color
      </Link>
    </div>
  );
}

function ExternalDemo() {
  return (
    <p className="k:text-sm k:text-ink">
      Read the{' '}
      <Link href="https://example.com" isExternalLink>
        external handbook
      </Link>{' '}
      in a new tab; the hidden phrase tells screen readers about the new window.
    </p>
  );
}

function DisabledDemo() {
  return (
    <p className="k:text-sm k:text-ink">
      Registration has closed:{' '}
      <Link href="/components/link" isDisabled>
        register for the exam
      </Link>
    </p>
  );
}

function TypographyDemo() {
  return (
    <div className="k:flex k:flex-col k:gap-2">
      <Link href="/components/link" type="large">
        Large course link
      </Link>
      <Link href="/components/link" type="label" weight="semibold">
        Label link
      </Link>
      <Link href="/components/link" type="code">
        code/link.ts
      </Link>
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'basic',
    title: 'In a sentence',
    description: 'Accent by default; the underline appears on hover so the sentence stays calm at rest.',
    render: BasicDemo,
  },
  {
    id: 'underline',
    title: 'Underline and color',
    description: 'hasUnderline keeps the affordance visible; color="secondary" suits supporting links.',
    render: UnderlineDemo,
  },
  {
    id: 'external',
    title: 'External link',
    description: 'target and rel are set for you, and the new-tab phrase is announced, not just shown as an icon.',
    render: ExternalDemo,
  },
  {
    id: 'disabled',
    title: 'Disabled',
    description: 'The href and click handler are removed; aria-disabled and reduced opacity state why.',
    render: DisabledDemo,
  },
  {
    id: 'typography',
    title: 'Typographic roles',
    description: 'type carries size and weight; size and weight override a single link when needed.',
    render: TypographyDemo,
  },
];
