import { Heading, Section, Text } from '@kynthos/ui';
import type { DemoEntry } from '@/docs/types';

function VariantsDemo() {
  return (
    <div className="k:w-full k:overflow-hidden k:rounded-card k:border k:border-line">
      <Section padding={5} variant="section">
        <Heading level={4}>Surface</Heading>
        <Text className="k:mt-1" type="supporting">
          The default band for page content that sits directly on the page background.
        </Text>
      </Section>
      <Section dividers={['top']} padding={5} variant="transparent">
        <Heading level={4}>Transparent</Heading>
        <Text className="k:mt-1" type="supporting">
          No background. Use it when a parent already paints the surface.
        </Text>
      </Section>
      <Section dividers={['top']} padding={5} variant="muted">
        <Heading level={4}>Muted</Heading>
        <Text className="k:mt-1" type="supporting">
          An inset band for filters, summaries, or secondary metadata.
        </Text>
      </Section>
    </div>
  );
}

function PaddingDemo() {
  return (
    <div className="k:w-full k:overflow-hidden k:rounded-card k:border k:border-line">
      <Section
        dividers={['bottom']}
        padding={2}
        paddingBlock={5}
        paddingInlineStart={8}
        variant="section"
      >
        <Heading level={4}>Asymmetric padding</Heading>
        <Text className="k:mt-1" type="supporting">
          paddingBlock sets vertical rhythm; paddingInlineStart adds a deeper leading inset while
          the trailing edge stays at 2.
        </Text>
      </Section>
      <Section dividers={['bottom']} padding={4} paddingInline={2} variant="muted">
        <div className="k:flex k:flex-wrap k:items-center k:gap-2">
          <span className="k:rounded-chip k:bg-surface k:px-2 k:py-1 k:text-xs k:text-ink-2">CS 210</span>
          <span className="k:rounded-chip k:bg-surface k:px-2 k:py-1 k:text-xs k:text-ink-2">MA 152</span>
          <span className="k:rounded-chip k:bg-surface k:px-2 k:py-1 k:text-xs k:text-ink-2">EN 101</span>
        </div>
      </Section>
      <Section padding={4} variant="section">
        <Text type="supporting">
          Only the winning padding class per edge is emitted, so precedence does not depend on
          stylesheet order.
        </Text>
      </Section>
    </div>
  );
}

const demos: DemoEntry[] = [
  {
    id: 'section-variants',
    title: 'Background variants',
    description:
      'Surface, transparent, and muted bands. Dividers are opt-in per edge so adjacent sections can share a single hairline.',
    render: VariantsDemo,
  },
  {
    id: 'section-padding',
    title: 'Logical padding',
    description:
      'paddingBlock and paddingInlineStart override the base padding on selected edges, useful for prose and filter bands.',
    render: PaddingDemo,
  },
];

export { demos };
