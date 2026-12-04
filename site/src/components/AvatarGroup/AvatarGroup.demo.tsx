import { Avatar, AvatarGroup, AvatarGroupOverflow } from '@kynthos/ui';
import type { DemoEntry } from '@/docs/types';

const names = ['Ada Lovelace', 'Grace Hopper', 'Alan Turing', 'Katherine Johnson', 'Margaret Hamilton'];

function SizesDemo() {
  return (
    <div className="k:flex k:flex-col k:gap-5">
      <AvatarGroup label="Small group" size="sm">
        {names.slice(0, 4).map((name) => (
          <Avatar key={name} name={name} />
        ))}
        <AvatarGroupOverflow count={3} />
      </AvatarGroup>
      <AvatarGroup label="Large group" size="xl">
        {names.slice(0, 3).map((name) => (
          <Avatar key={name} name={name} />
        ))}
        <AvatarGroupOverflow count={12} />
      </AvatarGroup>
    </div>
  );
}

function ShapesDemo() {
  return (
    <div className="k:flex k:flex-col k:gap-5">
      <AvatarGroup label="Rounded reviewers" shape="rounded" size="lg">
        {names.slice(0, 4).map((name) => (
          <Avatar key={name} name={name} />
        ))}
        <AvatarGroupOverflow count={2} />
      </AvatarGroup>
      <AvatarGroup label="Square reviewers" shape="square" size="lg">
        {names.slice(0, 4).map((name) => (
          <Avatar key={name} name={name} />
        ))}
      </AvatarGroup>
    </div>
  );
}

function InteractiveDemo() {
  return (
    <AvatarGroup label="Participants" size="lg">
      <Avatar href="/people/ada" name="Ada Lovelace" />
      <Avatar name="Grace Hopper" onClick={() => {}} />
      <AvatarGroupOverflow count={4} label="Show all participants" onClick={() => {}} />
    </AvatarGroup>
  );
}

const demos: DemoEntry[] = [
  {
    id: 'avatar-group-sizes',
    title: 'Sizes and overflow',
    description: 'The group scales every avatar and the +N badge together.',
    render: SizesDemo,
  },
  {
    id: 'avatar-group-shapes',
    title: 'Shapes',
    description: 'Rounded and square groups; each child still carries the surface ring.',
    render: ShapesDemo,
  },
  {
    id: 'avatar-group-interactive',
    title: 'Interactive group',
    description: 'Link, button and an overflow button inside one named group.',
    render: InteractiveDemo,
  },
];

export { demos };
