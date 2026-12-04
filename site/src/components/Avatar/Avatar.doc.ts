import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'avatar',
  name: 'Avatar',
  title: 'Avatar',
  summary:
    'A user or entity image with a three-step fallback chain: primary image, fallback image, then initials or a person icon. Sizes run from 20px to 144px through avatar tokens, shapes are circle, rounded or square, and a status dot can merge its label into the avatar name.',
  category: 'display',
  status: 'new',
  batch: 17,
  props: [
    {
      name: 'src / fallbackSrc',
      type: 'string / string',
      defaultValue: '—',
      description:
        'Primary image and a second image tried when the first fails; if both fail the avatar falls back to initials and then the person icon.',
    },
    {
      name: 'name / alt',
      type: 'string / string',
      defaultValue: '—',
      description:
        'name drives the initials and the accessible name; alt overrides the accessible name. When the initials are the visible text (no image), an interactive avatar prefixes them to its name so WCAG 2.5.3 holds. Both empty makes the avatar decorative (aria-hidden).',
    },
    {
      name: 'size',
      type: "'xsm' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl'",
      defaultValue: "'md'",
      description:
        '20 / 24 / 36 / 48 / 60 / 72 / 96 / 144px. Every size is a token; numeric pixel sizes are not part of the API.',
    },
    {
      name: 'shape',
      type: "'circle' | 'rounded' | 'square'",
      defaultValue: "'circle'",
      description: 'Circle clips fully, rounded uses the card radius, square has no radius. Reflected as data-shape.',
    },
    {
      name: 'status',
      type: 'ReactNode',
      defaultValue: '—',
      description:
        'A corner badge, usually AvatarStatusDot. Its label is merged into the avatar name because role="img" hides child semantics.',
    },
    {
      name: 'tooltip',
      type: 'string | boolean',
      defaultValue: 'true',
      description:
        'Hover and focus tooltip: true uses name, a string replaces it, false turns it off. No name means no tooltip.',
    },
    {
      name: 'href / target / rel',
      type: 'string / string / string',
      defaultValue: '— / _self / —',
      description:
        'Renders a link instead of a static span. target="_blank" adds noopener noreferrer automatically.',
    },
    {
      name: 'onClick',
      type: '(event) => void',
      defaultValue: '—',
      description:
        'Without href, renders a native button. Interactive avatars must have a meaningful name or alt.',
    },
    {
      name: 'AvatarStatusDot · variant',
      type: "'success' | 'neutral' | 'error'",
      defaultValue: "'success'",
      description:
        'Success is a filled dot, neutral a hollow ring, error a red dot with a minus, so the state does not rely on color alone.',
    },
    {
      name: 'AvatarStatusDot · label / icon',
      type: 'string / ReactNode',
      defaultValue: '—',
      description: 'Status name (merged into the avatar) and an optional custom glyph.',
    },
  ],
  states: [
    { state: 'image', behavior: 'Cover-cropped image; the alt text lives on the root, not the img.' },
    { state: 'fallback chain', behavior: 'Primary image error swaps to fallbackSrc; a second error swaps to initials.' },
    { state: 'initials', behavior: 'First and last word initials, uppercased; emoji stay whole; empty names use the person icon.' },
    { state: 'decorative', behavior: 'No alt or name: role="presentation" and aria-hidden, so nothing meaningless is announced.' },
    { state: 'interactive', behavior: 'Link or button semantics keep their role; the name comes from aria-label.' },
    { state: 'status', behavior: 'The status dot label is appended to the avatar name, e.g. "Ada, Online".' },
    { state: 'focus-visible', behavior: 'Interactive avatars take the 2px accent ring with a 2px offset.' },
  ],
  a11y: [
    {
      criterion: 'Image alternative (WCAG 1.1.1)',
      implementation:
        'A non-decorative avatar is a single named role="img"; the inner img is decorative so the name is announced once.',
    },
    {
      criterion: 'Name includes state (WCAG 1.3.1)',
      implementation: 'The status dot label is merged into the avatar name instead of being lost inside role="img".',
    },
    {
      criterion: 'Decorative images (WCAG 1.1.1)',
      implementation: 'An avatar with no name and no alt is aria-hidden instead of announcing an unknown user.',
    },
    {
      criterion: 'Interactive target (WCAG 2.1.1)',
      implementation: 'href renders an anchor and onClick renders a button; the row is reachable with Tab and activated by Enter or Space.',
    },
  ],
  theming: [
    { hook: '.kynthos-avatar / [data-size] / [data-shape]', description: 'Size token, radius and shape state.' },
    { hook: '.kynthos-avatar-status-dot / [data-variant]', description: 'Status fill, ring and glyph per semantic variant.' },
  ],
  related: ['avatar-group', 'badge', 'status-dot'],
};

export default doc;
