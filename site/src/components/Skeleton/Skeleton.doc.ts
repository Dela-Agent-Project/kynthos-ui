import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'skeleton',
  name: 'Skeleton',
  title: 'Skeleton',
  summary:
    'A decorative placeholder shape shown while content loads. It pulses softly, is always hidden from assistive technology, and carries no text or controls. Size comes from className; the page must announce loading separately.',
  category: 'feedback',
  status: 'new',
  batch: 4,
  props: [
    {
      name: 'radius',
      type: "'chip' | 'card' | 'full'",
      defaultValue: "'chip'",
      description:
        'Corner shape of the placeholder: chip = rounded-chip (6px) for text lines, card = rounded-card (10px) for cards and media blocks, full = rounded-full for avatars and pills. Reflected as data-radius.',
    },
    {
      name: 'className',
      type: 'string',
      defaultValue: '—',
      description:
        'Required in practice: sets the box size, e.g. “h-4 w-32” for a text line or “size-10” for an avatar, and any layout margins. Merged after the base classes; do not use it to set raw colors.',
    },
    {
      name: 'children',
      type: 'never',
      defaultValue: '—',
      description:
        'Not supported: children is omitted from the prop type. A child would still render visibly and, if focusable, still take keyboard focus, but the root aria-hidden would erase it from the accessibility tree—a ghost control. Compose several empty Skeleton shapes instead.',
    },
    {
      name: 'aria-hidden',
      type: "'true'",
      defaultValue: "'true'",
      description:
        'Fixed. Applied after the props spread, so passing aria-hidden={false} is ignored; the block can never be announced as an empty, nameless element.',
    },
    {
      name: '...rest',
      type: "Omit<React.ComponentProps<'div'>, 'children'>",
      defaultValue: '—',
      description:
        'Other native div attributes pass to the root, e.g. id, data-testid, style. Interactive props are not meaningful here: the block is not focusable and never responds to the pointer.',
    },
  ],
  states: [
    {
      state: 'default',
      behavior:
        'A bg-fill block with the selected radius, pulsing via animate-pulse. Width and height come entirely from className; with no size classes the block has zero height and is invisible.',
    },
    {
      state: 'hover',
      behavior:
        'Not applicable: decorative and non-interactive. It has no pointer styles and never shows a tooltip.',
    },
    { state: 'active', behavior: 'Not applicable: it cannot be pressed or dragged.' },
    {
      state: 'focus-visible',
      behavior:
        'Not applicable: not focusable, so it never joins the Tab order and focus stays wherever the user was while content loads.',
    },
    {
      state: 'disabled',
      behavior:
        'Not applicable: not a control and has no disabled concept. Stop rendering the Skeleton when loading ends; do not “disable” it.',
    },
    {
      state: 'loading',
      behavior:
        'This is the loading state itself: the block stands in for content that has not arrived. The pulse is the only motion, and the page must also expose a status message (see Accessibility).',
    },
    { state: 'readonly', behavior: 'Not applicable: no value or input behavior.' },
    {
      state: 'error',
      behavior:
        'Not applicable: a failed load needs a real message and a retry action (Alert), not a placeholder. Remove the Skeleton when the request fails.',
    },
    {
      state: 'empty',
      behavior:
        'Not applicable: Skeleton represents content that is not known yet. Once loading finishes with zero items, replace it with the empty state.',
    },
    {
      state: 'prefers-reduced-motion',
      behavior:
        'motion-reduce:animate-none turns off the pulse; the static bg-fill block still marks the area as unfinished. No other motion is added.',
    },
    {
      state: 'Keyboard',
      behavior:
        'Not applicable: nothing to focus and no key handling; Tab skips over every Skeleton.',
    },
  ],
  a11y: [
    {
      criterion: 'Decorative, hidden placeholder (WCAG 1.1.1 / 4.1.2)',
      implementation:
        'The root always has aria-hidden="true" applied after the props spread, so screen readers never meet an empty, nameless box, and a stray aria-hidden={false} cannot expose it. The visual placeholder needs no accessible name.',
    },
    {
      criterion: 'Loading must be announced separately (WCAG 4.1.3)',
      implementation:
        'Skeleton itself is silent. The page must render its own status message, e.g. a role="status" region containing a visible or sr-only “Loading…”. Render that region before loading starts so the change is announced; otherwise a screen reader user only finds a blank area.',
    },
    {
      criterion: 'No hidden content inside (WCAG 1.3.1)',
      implementation:
        'Text, buttons, or focusable elements must never be placed inside a Skeleton: they would render visibly and remain focusable, yet the aria-hidden root would remove them from the accessibility tree. The prop type omits children to keep that ghost control out of the API; compose several empty Skeleton shapes instead.',
    },
    {
      criterion: 'Replace, do not accumulate (WCAG 1.3.1 / 2.4.3)',
      implementation:
        'When loading ends, swap the Skeletons for real content instead of leaving shapes in place. Skeletons never take focus, so the swap cannot move focus; if the real content contains links, native focus order applies afterward.',
    },
    {
      criterion: 'Placeholder contrast (WCAG 1.4.11, informational)',
      implementation:
        'bg-fill differs from surface by roughly 1.2–1.4:1 in both themes, enough to see the shape but well below 3:1. That is deliberate: the block is decorative and the loading information is carried by the status text, not by the shape; never make the Skeleton the only loading signal or use it as a meaningful graphic.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-skeleton',
      description:
        'Stable root class; a theme can change background, radius, or animation for every placeholder at once.',
    },
    {
      hook: 'data-radius',
      description: 'Reflects radius: chip / card / full, e.g. [data-radius="full"] for avatars.',
    },
    {
      hook: '[data-slot="skeleton"]',
      description: 'Root data-slot; alongside kynthos-skeleton it anchors theme selectors.',
    },
    {
      hook: '--kynthos-hover-strong (bg-fill)',
      description:
        'The placeholder color is the neutral fill role, which maps to --kynthos-hover-strong; change it once in tokens.css and every Skeleton follows light and dark. No separate skeleton color token exists.',
    },
    {
      hook: '--kynthos-duration-pulse / --kynthos-ease-pulse (animate-pulse)',
      description:
        'The pulse tempo comes from tokens.css through the Tailwind bridge: --kynthos-duration-pulse is 2000ms and --kynthos-ease-pulse is the 0.4/0/0.6/1 curve, both addressed by animate-pulse. motion-reduce:animate-none still stops it; a theme changes the tempo by overriding the two tokens, not by restyling opacity ad hoc.',
    },
  ],
  related: ['Card', 'Button'],
};

export default doc;
