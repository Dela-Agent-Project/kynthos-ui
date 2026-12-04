import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'thumbnail',
  name: 'Thumbnail',
  title: 'Thumbnail',
  summary:
    'A square preview for an image attachment, with an optional click action, an overlaid remove button, and loading states for both before and after a preview URL exists. Alt text controls whether the image is informative or explicitly decorative; the label names the attachment and the remove button.',
  category: 'display',
  status: 'new',
  batch: 19,
  props: [
    {
      name: 'src',
      type: 'string',
      defaultValue: '—',
      description:
        'Image URL. Without it the thumbnail shows a decorative placeholder, or a skeleton while loading.',
    },
    {
      name: 'alt',
      type: 'string',
      defaultValue: '—',
      description:
        'Alternative text. When omitted the image is explicitly decorative: alt="", role="presentation" and aria-hidden. Provide alt when the image content matters, and a label when the attachment needs a name.',
    },
    {
      name: 'label',
      type: 'string',
      defaultValue: '—',
      description:
        'Attachment name (usually the file name). Used as the native title tooltip, the click overlay’s accessible name, and the remove button’s name (“Remove {label}”).',
    },
    {
      name: 'onClick',
      type: '(event: MouseEvent) => void',
      defaultValue: '—',
      description:
        'Makes the whole thumbnail a button by rendering a transparent overlay with the accessible name label ?? alt. Disabled keeps the overlay focusable and announces aria-disabled without firing the callback.',
    },
    {
      name: 'onRemove',
      type: '(event: MouseEvent<HTMLButtonElement>) => void',
      defaultValue: '—',
      description:
        'Renders a remove button in the top-right corner. Its name comes from label or alt; clicks are stopped before reaching the card-level overlay.',
    },
    {
      name: 'isLoading',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Without src, shows a Skeleton. With src, overlays a spinner on the preview. Either way a visually hidden role="status" announces the loading state.',
    },
    {
      name: 'isDisabled',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Blocks click and remove actions; the click overlay keeps its Tab stop with aria-disabled, and the remove button is natively disabled.',
    },
    {
      name: 'showRemoveOn',
      type: "'always' | 'hover'",
      defaultValue: "'hover'",
      description:
        'When the remove button is visible. hover reveals it on pointer hover, keyboard focus within the thumbnail, and coarse pointers; always leaves it visible.',
    },
    {
      name: 'size',
      type: 'number | string',
      defaultValue: '64',
      description:
        'Square edge length. Numbers are written as pixels, strings pass through; inline style keeps arbitrary tailwind values out of the class list.',
    },
    {
      name: '...rest / className',
      type: "React.ComponentProps<'div'>",
      defaultValue: '—',
      description: 'Other div attributes pass to the root; className merges with the stable classes.',
    },
  ],
  states: [
    { state: 'image', behavior: 'Square object-cover preview with rounded-control border and bg-inset fallback.' },
    { state: 'decorative image', behavior: 'No alt: the image is hidden from assistive technology and adds no description.' },
    { state: 'placeholder', behavior: 'No src and not loading: a centered decorative image icon.' },
    { state: 'loading without src', behavior: 'Skeleton fills the square; the hidden status text says “Loading {name}”.' },
    { state: 'loading with src', behavior: 'The preview stays visible under a translucent surface scrim with a spinner.' },
    { state: 'clickable', behavior: 'A transparent button covers the square; hover/focus styling comes from the shared focus ring.' },
    { state: 'remove hover', behavior: 'The remove button fades in on hover or keyboard focus and stays visible on touch-sized pointers.' },
    { state: 'disabled', behavior: 'Click and remove are blocked; aria-disabled is announced and the remove button is disabled.' },
  ],
  a11y: [
    {
      criterion: 'Image alternative (WCAG 1.1.1)',
      implementation:
        'alt is the image description. Omitting it declares the image decorative with alt="", role="presentation" and aria-hidden, so it is not announced as an unnamed image.',
    },
    {
      criterion: 'Accessible names (WCAG 4.1.2)',
      implementation:
        'The click overlay is named by label ?? alt; the remove button is named “Remove {label ?? alt ?? image}”. Icon-only controls therefore never ship unnamed.',
    },
    {
      criterion: 'Keyboard access (WCAG 2.1.1)',
      implementation:
        'The overlay and remove button are native buttons. The remove button is revealed by group-focus-within, so keyboard users can see it before activating.',
    },
    {
      criterion: 'Loading status (WCAG 4.1.3)',
      implementation:
        'A hidden role="status" element announces loading for both skeleton and spinner states; the spinner itself is aria-hidden.',
    },
    {
      criterion: 'Touch target (WCAG 2.5.8)',
      implementation:
        'The remove button is 20px with a surface border and shadow; on coarse pointers it is always visible, and the click overlay provides the larger target for opening.',
    },
  ],
  theming: [
    { hook: '.kynthos-thumbnail', description: 'Root square: radius, border, background.' },
    { hook: '[data-slot="thumbnail-remove"]', description: 'Remove button placement and visibility.' },
    { hook: '[data-loading] / [data-disabled]', description: 'State hooks for loading scrim and disabled opacity.' },
  ],
  related: ['avatar', 'skeleton', 'lightbox', 'file-icon'],
};

export default doc;
