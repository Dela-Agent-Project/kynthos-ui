import type { DemoEntry } from '@/docs/types';
import { Text } from '@kynthos/ui';

function TypesDemo() {
  return (
    <div className="k:flex k:flex-col k:gap-3">
      <Text type="display-2">Display 2</Text>
      <Text type="large" display="block">
        Large introduction for a section.
      </Text>
      <Text display="block">Body copy is the default role for running text.</Text>
      <Text type="label" display="block">
        Label for a field
      </Text>
      <Text type="supporting" display="block">
        Supporting note in secondary color.
      </Text>
      <Text type="code" display="block">
        npm run check
      </Text>
    </div>
  );
}

function SizesDemo() {
  return (
    <div className="k:flex k:flex-col k:gap-2">
      {(['4xs', '3xs', '2xs', 'xsm', 'sm', 'base', 'lg', 'xl', '2xl', '3xl', '4xl'] as const).map(
        (size) => (
          <Text key={size} size={size} display="block">
            {size} — The quick brown fox
          </Text>
        ),
      )}
    </div>
  );
}

function ColorsDemo() {
  return (
    <div className="k:flex k:flex-col k:gap-2">
      <Text color="primary">Primary text</Text>
      <Text color="secondary">Secondary text</Text>
      <Text color="accent">Accent text</Text>
    </div>
  );
}

function TruncationDemo() {
  return (
    <div className="k:flex k:flex-col k:gap-4">
      <div className="k:w-64">
        <Text maxLines={1} display="block">
          One line only: a long thesis title that cannot possibly fit inside this column.
        </Text>
      </div>
      <div className="k:w-64">
        <Text maxLines={2} display="block">
          Two lines: a longer abstract that needs a clamp after exactly two lines of text so the card
          height stays predictable.
        </Text>
      </div>
      <span className="k:text-xs k:text-ink-3">
        Hover a clipped line to see the full string in the native title.
      </span>
    </div>
  );
}

function WrappingDemo() {
  return (
    <div className="k:flex k:flex-col k:gap-3">
      <div className="k:w-48">
        <Text textWrap="balance" display="block">
          Balanced wrapping keeps short headings from leaving one word alone.
        </Text>
      </div>
      <div className="k:w-48">
        <Text wordBreak="break-all" display="block">
          https://example.com/a/very/long/unbroken/path/that/must/wrap
        </Text>
      </div>
      <Text as="p" justify="center" display="block">
        Centered paragraph using a logical alignment value.
      </Text>
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'types',
    title: 'Typographic roles',
    description: 'type carries size, weight and leading; display roles are for short hero copy.',
    render: TypesDemo,
  },
  {
    id: 'sizes',
    title: 'Size scale',
    description: '4xs–2xs fill the gap below the default Tailwind scale; all sizes are rem-based.',
    render: SizesDemo,
  },
  {
    id: 'colors',
    title: 'Token colors',
    description: 'Every color is an ink/accent token; disabled dims as well as recolors.',
    render: ColorsDemo,
  },
  {
    id: 'truncation',
    title: 'Line clamping',
    description: 'maxLines=1 uses ellipsis; maxLines=2 clamps. Overflow is measured before a title is added.',
    render: TruncationDemo,
  },
  {
    id: 'wrapping',
    title: 'Wrapping and alignment',
    description: 'balance, pretty and break-all are explicit props instead of one-off classes.',
    render: WrappingDemo,
  },
];
