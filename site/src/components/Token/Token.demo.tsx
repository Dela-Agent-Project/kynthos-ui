import type { DemoEntry } from '@/docs/types';
import { Token } from '@kynthos/ui';

function ColorsDemo() {
  return (
    <div className="k:flex k:flex-wrap k:gap-2">
      <Token label="Draft" />
      <Token color="accent" label="In review" />
      <Token color="success" label="Active" />
      <Token color="warning" label="Needs grading" />
      <Token color="danger" label="Blocked" />
    </div>
  );
}

function RemovableDemo() {
  return (
    <div className="k:flex k:flex-wrap k:gap-2">
      <Token label="Math 101" onRemove={() => {}} />
      <Token label="Physics 201" onRemove={() => {}} />
      <Token color="accent" label="Add another" onClick={() => {}} />
    </div>
  );
}

function SizesDemo() {
  return (
    <div className="k:flex k:flex-wrap k:items-center k:gap-2">
      <Token label="Small" size="sm" />
      <Token label="Medium" size="md" />
      <Token label="Large" size="lg" />
      <Token isDisabled label="Disabled" onRemove={() => {}} />
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'colors',
    title: 'Semantic colors',
    description: 'Five semantic tints keep status scannable without introducing a separate color vocabulary.',
    render: ColorsDemo,
  },
  {
    id: 'removable',
    title: 'Remove and click',
    description: 'Removal and activation are separate native buttons; the click affordance is an overlay, never a nested button.',
    render: RemovableDemo,
  },
  {
    id: 'sizes',
    title: 'Sizes and disabled',
    description: 'Heights follow the control scale; the disabled state stays visible but inert.',
    render: SizesDemo,
  },
];
