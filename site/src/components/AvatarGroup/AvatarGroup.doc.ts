import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'avatar-group',
  name: 'AvatarGroup',
  title: 'Avatar group',
  summary:
    'Overlapping avatars with an optional overflow count. The group sets size and shape for every child and exposes one named role="group"; static facepiles stay out of the tab order, while interactive avatars keep their own focus and role.',
  category: 'display',
  status: 'new',
  batch: 17,
  props: [
    {
      name: 'children',
      type: 'ReactNode',
      defaultValue: '—',
      description: 'Avatar elements plus at most one AvatarGroupOverflow.',
    },
    {
      name: 'size',
      type: "'xsm' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl'",
      defaultValue: "'md'",
      description:
        'Applies to every child through context, including when left at the default. A child size prop overrides it.',
    },
    {
      name: 'shape',
      type: "'circle' | 'rounded' | 'square'",
      defaultValue: "'circle'",
      description: 'Applies to every child and to the overflow badge.',
    },
    {
      name: 'label',
      type: 'string',
      defaultValue: '—',
      description: 'Accessible name of the group landmark.',
    },
    {
      name: 'AvatarGroupOverflow · count',
      type: 'number',
      defaultValue: '—',
      description: 'Number of hidden avatars; renders +count and the default name "+count more".',
    },
    {
      name: 'AvatarGroupOverflow · children / label',
      type: 'ReactNode / string',
      defaultValue: '—',
      description: 'Custom count content and an accessible name override.',
    },
    {
      name: 'AvatarGroupOverflow · onClick',
      type: '() => void',
      defaultValue: '—',
      description: 'Renders a focusable button instead of a static badge, e.g. to open the full member list.',
    },
  ],
  states: [
    { state: 'static', behavior: 'A named group of overlapping avatars; nothing enters the tab order.' },
    { state: 'interactive child', behavior: 'Link and button avatars keep their own role, focus ring and activation.' },
    { state: 'overflow static', behavior: 'role="img" with "+N more"; the visible +N is the only content.' },
    { state: 'overflow button', behavior: 'A native button with the same name and the shared focus ring.' },
    { state: 'overlap', behavior: 'Each avatar carries a 2px surface ring so the stack reads as separate portraits.' },
  ],
  a11y: [
    {
      criterion: 'Group semantics (WCAG 1.3.1)',
      implementation: 'role="group" with an optional label groups the faces without inventing a list.',
    },
    {
      criterion: 'Hidden count (WCAG 1.1.1)',
      implementation: 'The overflow badge announces "+N more" and keeps the visible count as its only text.',
    },
    {
      criterion: 'Keyboard parity (WCAG 2.1.1)',
      implementation: 'Interactive overflow and avatar children are native buttons or links reachable with Tab.',
    },
  ],
  theming: [
    { hook: '.kynthos-avatar-group', description: 'Overlap spacing and the surface ring on children.' },
    { hook: '.kynthos-avatar-overflow', description: 'Overflow badge surface and typography.' },
  ],
  related: ['avatar', 'list', 'badge'],
};

export default doc;
