import type { DemoEntry } from '@/docs/types';
import { HStack, Stack, StackItem, VStack } from '@kynthos/ui';

const chip = 'k:rounded-control k:border k:border-line k:bg-surface k:px-3 k:py-2 k:text-sm k:text-ink';
const mutedChip = 'k:rounded-control k:bg-inset k:px-3 k:py-2 k:text-sm k:text-ink-2';

function VerticalDemo() {
  return (
    <Stack gap={3}>
      <div className={chip}>Reading list</div>
      <div className={chip}>Problem set 4</div>
      <div className={chip}>Lecture notes</div>
    </Stack>
  );
}

function HorizontalDemo() {
  return (
    <HStack gap={2} wrap="wrap" vAlign="center">
      <div className={chip}>Today</div>
      <div className={chip}>This week</div>
      <div className={chip}>All courses</div>
      <div className={mutedChip}>Filter</div>
    </HStack>
  );
}

function AlignmentDemo() {
  return (
    <Stack gap={4}>
      <HStack gap={2} hAlign="between" className="k:w-full">
        <span className="k:text-sm k:text-ink">Submission window</span>
        <span className="k:text-sm k:text-ink-3">Friday 23:59</span>
      </HStack>
      <HStack gap={2} hAlign="start">
        <span className="k:text-sm k:text-ink">Draft saved</span>
        <span className="k:text-xs k:text-ink-3">just now</span>
      </HStack>
    </Stack>
  );
}

function FillDemo() {
  return (
    <HStack gap={3} className="k:w-full">
      <StackItem size="static" className="k:w-24">
        <div className={mutedChip}>Sidebar</div>
      </StackItem>
      <StackItem size="fill">
        <div className={chip}>Content takes the remaining inline space</div>
      </StackItem>
      <StackItem size="static" className="k:w-16">
        <div className={mutedChip}>Aside</div>
      </StackItem>
    </HStack>
  );
}

function PolymorphicDemo() {
  return (
    <Stack as="section" aria-label="Course links" gap={2}>
      <span className="k:text-xs k:text-ink-3">Rendered as a section</span>
      <VStack as="ul" gap={1} className="k:list-none k:p-0">
        <li className="k:text-sm k:text-ink">Syllabus</li>
        <li className="k:text-sm k:text-ink">Assignments</li>
      </VStack>
    </Stack>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'vertical',
    title: 'Vertical stack',
    description: 'The default axis. gap={3} is the spacing scale, not a pixel value.',
    render: VerticalDemo,
  },
  {
    id: 'horizontal',
    title: 'Horizontal toolbar',
    description: 'HStack is a direction preset; wrap lets the row survive a narrow viewport.',
    render: HorizontalDemo,
  },
  {
    id: 'alignment',
    title: 'Main-axis alignment',
    description: 'hAlign="between" pushes the timestamp to the far end; vAlign defaults to stretch.',
    render: AlignmentDemo,
  },
  {
    id: 'fill',
    title: 'One item fills the row',
    description: 'StackItem size="fill" takes the leftover space between fixed-width siblings.',
    render: FillDemo,
  },
  {
    id: 'polymorphic',
    title: 'Polymorphic element',
    description: 'as="section" and as="ul" keep landmarks and list semantics without extra wrappers.',
    render: PolymorphicDemo,
  },
];
