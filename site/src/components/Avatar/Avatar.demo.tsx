import { Avatar, AvatarGroup, AvatarGroupOverflow, AvatarStatusDot } from '@kynthos/ui';
import type { DemoEntry } from '@/docs/types';

const portrait =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' fill='%23c7d2fe'/%3E%3Ccircle cx='32' cy='25' r='11' fill='%234f46e5'/%3E%3Cpath d='M12 58c2-11 10-17 20-17s18 6 20 17z' fill='%234f46e5'/%3E%3C/svg%3E";

const people = [
  { name: 'Ada Lovelace', src: portrait },
  { name: 'Grace Hopper', src: portrait },
  { name: 'Alan Turing', src: portrait },
  { name: 'Katherine Johnson', src: portrait },
];

function SizesDemo() {
  return (
    <div className="k:flex k:flex-wrap k:items-end k:gap-4">
      <Avatar name="Ada Lovelace" size="xsm" />
      <Avatar name="Ada Lovelace" size="sm" />
      <Avatar name="Ada Lovelace" size="md" />
      <Avatar name="Ada Lovelace" size="lg" />
      <Avatar name="Ada Lovelace" size="xl" />
      <Avatar name="Ada Lovelace" size="2xl" />
      <Avatar name="Ada Lovelace" size="3xl" />
      <Avatar name="Ada Lovelace" size="4xl" />
    </div>
  );
}

function ShapesDemo() {
  return (
    <div className="k:flex k:flex-wrap k:items-center k:gap-6">
      <div className="k:flex k:flex-col k:items-center k:gap-1">
        <Avatar name="Ada Lovelace" shape="circle" size="xl" />
        <span className="k:text-2xs k:text-ink-3">circle</span>
      </div>
      <div className="k:flex k:flex-col k:items-center k:gap-1">
        <Avatar name="Ada Lovelace" shape="rounded" size="xl" />
        <span className="k:text-2xs k:text-ink-3">rounded</span>
      </div>
      <div className="k:flex k:flex-col k:items-center k:gap-1">
        <Avatar name="Ada Lovelace" shape="square" size="xl" />
        <span className="k:text-2xs k:text-ink-3">square</span>
      </div>
      <Avatar
        name="Ada Lovelace"
        size="xl"
        status={<AvatarStatusDot label="Online" variant="success" />}
      />
      <Avatar
        name="Grace Hopper"
        size="xl"
        status={<AvatarStatusDot label="Away" variant="neutral" />}
      />
      <Avatar
        name="Alan Turing"
        size="xl"
        status={<AvatarStatusDot label="Busy" variant="error" />}
      />
    </div>
  );
}

function ImagesDemo() {
  return (
    <div className="k:flex k:flex-wrap k:items-center k:gap-4">
      {people.map((person) => (
        <div className="k:flex k:flex-col k:items-center k:gap-1" key={person.name}>
          <Avatar name={person.name} size="2xl" src={person.src} />
          <span className="k:text-2xs k:text-ink-3">{person.name}</span>
        </div>
      ))}
      <div className="k:flex k:flex-col k:items-center k:gap-1">
        <Avatar name="Broken image" size="2xl" src="/missing.png" />
        <span className="k:text-2xs k:text-ink-3">fallback initials</span>
      </div>
      <div className="k:flex k:flex-col k:items-center k:gap-1">
        <Avatar size="2xl" />
        <span className="k:text-2xs k:text-ink-3">decorative</span>
      </div>
    </div>
  );
}

function GroupDemo() {
  return (
    <div className="k:flex k:flex-col k:gap-4">
      <AvatarGroup label="Project members" size="lg">
        {people.map((person) => (
          <Avatar key={person.name} name={person.name} src={person.src} />
        ))}
        <AvatarGroupOverflow count={7} />
      </AvatarGroup>
      <AvatarGroup label="Reviewers" shape="rounded" size="md">
        <Avatar name="Ada Lovelace" />
        <Avatar name="Grace Hopper" />
        <AvatarGroupOverflow count={2} label="Show 2 more reviewers" onClick={() => {}} />
      </AvatarGroup>
    </div>
  );
}

function InteractiveDemo() {
  return (
    <div className="k:flex k:items-center k:gap-4">
      <Avatar href="#profile" name="Ada Lovelace" size="lg" status={<AvatarStatusDot label="Online" />} />
      <Avatar name="Grace Hopper" onClick={() => {}} size="lg" />
      <span className="k:text-xs k:text-ink-3">Link and button avatars take focus and keep their role.</span>
    </div>
  );
}

const demos: DemoEntry[] = [
  {
    id: 'avatar-sizes',
    title: 'Sizes',
    description: 'Eight token-backed sizes from 20px initials to a 144px portrait.',
    render: SizesDemo,
  },
  {
    id: 'avatar-shapes',
    title: 'Shapes and status',
    description: 'Circle, rounded and square shapes; status dots carry labels that join the avatar name.',
    render: ShapesDemo,
  },
  {
    id: 'avatar-images',
    title: 'Images and fallbacks',
    description: 'Photos, initials after an image error, and a fully decorative avatar without a name.',
    render: ImagesDemo,
  },
  {
    id: 'avatar-group',
    title: 'Group',
    description: 'Overlapping avatars with an overflow count; the group controls size and shape.',
    render: GroupDemo,
  },
  {
    id: 'avatar-interactive',
    title: 'Link and button',
    description: 'href renders a link, onClick renders a button, both keep a full accessible name.',
    render: InteractiveDemo,
  },
];

export { demos };
