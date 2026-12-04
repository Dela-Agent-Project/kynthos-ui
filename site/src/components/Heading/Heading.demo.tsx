import type { DemoEntry } from '@/docs/types';
import { Heading } from '@kynthos/ui';

function LevelsDemo() {
  return (
    <div className="k:flex k:flex-col k:gap-3">
      <Heading level={1}>Heading level 1</Heading>
      <Heading level={2}>Heading level 2</Heading>
      <Heading level={3}>Heading level 3</Heading>
      <Heading level={4}>Heading level 4</Heading>
      <Heading level={5}>Heading level 5</Heading>
      <Heading level={6}>Heading level 6</Heading>
    </div>
  );
}

function DisplayDemo() {
  return (
    <div className="k:flex k:flex-col k:gap-4">
      <Heading level={1} type="display-1">
        Hero heading
      </Heading>
      <Heading level={2} type="display-2">
        Section hero
      </Heading>
      <Heading level={3} type="display-3">
        Card hero
      </Heading>
    </div>
  );
}

function AccessibilityDemo() {
  return (
    <div className="k:flex k:flex-col k:gap-2">
      <Heading level={2}>Page section</Heading>
      <div className="k:rounded-control k:border k:border-line k:p-3">
        <Heading level={2} accessibilityLevel={3}>
          Card title rendered as h2
        </Heading>
        <p className="k:text-sm k:text-ink-2">
          The tag stays h2 for styling reuse, but aria-level tells assistive technology it is a
          level-3 heading under the page section.
        </p>
      </div>
    </div>
  );
}

function TruncationDemo() {
  return (
    <div className="k:w-64">
      <Heading level={2} maxLines={1}>
        A long card heading that has to clip inside a narrow column
      </Heading>
      <span className="k:text-xs k:text-ink-3">Hover to read the full heading in the native title.</span>
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'levels',
    title: 'Levels 1–6',
    description: 'level chooses both the tag and the default size; pick it for the outline, not for the look.',
    render: LevelsDemo,
  },
  {
    id: 'display',
    title: 'Display treatment',
    description: 'type changes the visual scale while the tag still comes from level; each display step is larger than the same-numbered level.',
    render: DisplayDemo,
  },
  {
    id: 'accessibility-level',
    title: 'Accessibility level',
    description: 'accessibilityLevel writes aria-level when a reused component must sit deeper in the outline.',
    render: AccessibilityDemo,
  },
  {
    id: 'truncation',
    title: 'Truncation',
    description: 'maxLines clamps the heading and exposes the full string only when it actually overflows.',
    render: TruncationDemo,
  },
];
