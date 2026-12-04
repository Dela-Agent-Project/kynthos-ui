import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'alert',
  name: 'Alert',
  title: 'Alert',
  summary:
    'A persistent inline message that stays in the flow. Tone paints a tint background with matching ink text; an optional title, decorative icon, and trailing action share one row. Display only: it never dismisses, animates, or fetches.',
  category: 'feedback',
  status: 'new',
  batch: 4,
  props: [
    {
      name: 'tone',
      type: "'neutral' | 'info' | 'success' | 'warning' | 'danger'",
      defaultValue: "'neutral'",
      description:
        'Tint and ink pair. neutral uses bg-inset + text-ink-2; the other tones use their -tint + -ink roles. Tone is visual only and never changes the live-region role.',
    },
    {
      name: 'title',
      type: 'ReactNode',
      defaultValue: '—',
      description:
        'Optional visible heading rendered at the top of the body in font-medium text-ink. Use it when the message needs a scannable label; omit it for a one-line notice.',
    },
    {
      name: 'icon',
      type: 'ReactNode',
      defaultValue: '—',
      description:
        'Decorative leading icon supplied by the caller. The wrapper is aria-hidden and shrink-0; Kynthos ships no icon set, so pass an SVG or an icon-library node. Meaning must also live in the text.',
    },
    {
      name: 'action',
      type: 'ReactNode',
      defaultValue: '—',
      description:
        'Trailing action, usually a Button or link. The wrapper is shrink-0 so it keeps its width instead of squeezing the body. Buttons inside must carry a visible name or aria-label.',
    },
    {
      name: 'children',
      type: 'ReactNode',
      defaultValue: '—',
      description:
        'Body content below the title. Accepts arbitrary nodes; long unbroken tokens wrap with overflow-wrap: anywhere instead of forcing horizontal scrolling.',
    },
    {
      name: 'role',
      type: 'AriaRole',
      defaultValue: "'status'",
      description:
        'Live-region role. status (polite) is right for static or inserted feedback; pass alert only for an error that must interrupt immediately. A caller-supplied role replaces the default.',
    },
    {
      name: 'className',
      type: 'string',
      defaultValue: '—',
      description:
        'Appended to the root class list with cn. Do not use it to override the tone colors; themes should target the stable class or data-tone.',
    },
    {
      name: '...rest',
      type: "Omit<React.ComponentProps<'div'>, 'title'>",
      defaultValue: '—',
      description:
        'Other native div attributes pass to the root, e.g. id, aria-live, data-testid. The native HTML title (hover tooltip) is not available because title is the visible heading.',
    },
  ],
  states: [
    {
      state: 'default',
      behavior:
        'One flex row on a rounded-card surface with a 1px line border, px-3 py-2.5, and text-sm. tone defaults to neutral (bg-inset + text-ink-2); the title uses text-ink while the body inherits the tone ink.',
    },
    {
      state: 'hover',
      behavior:
        'Not applicable: the surface is display-only and has no hover style. Controls inside action keep their own hover states.',
    },
    { state: 'active', behavior: 'Not applicable: nothing on the alert surface can be pressed.' },
    {
      state: 'focus-visible',
      behavior:
        'Not applicable at the root: it is not focusable and never takes a Tab stop. Buttons and links inside action keep their own focus-visible ring.',
    },
    {
      state: 'disabled',
      behavior:
        'Not applicable: alerts have no disabled concept. Disable or remove the controls inside action instead, and leave the message readable.',
    },
    {
      state: 'loading',
      behavior:
        'Not applicable: Alert owns no async work. Put a busy control or a progress indicator inside action; mark the surrounding region aria-busy when its content is refreshing.',
    },
    { state: 'readonly', behavior: 'Not applicable: no input behavior.' },
    {
      state: 'error',
      behavior:
        'Expressed with tone="danger", not a separate state. Pair it with role="alert" only when the error is urgent enough to interrupt; an error tied to one field belongs to ErrorText.',
    },
    {
      state: 'empty',
      behavior:
        'children is optional: with a title the alert shows the heading alone; with neither title nor children the tinted bar is visually empty. Render an alert only when it has something to say.',
    },
    {
      state: 'prefers-reduced-motion',
      behavior: 'Not applicable: no animation or transition, so there is nothing to reduce.',
    },
    {
      state: 'Keyboard',
      behavior:
        'Not applicable to the root. Controls inside action stay in the Tab order and use their native keys: Enter or Space for buttons, Enter for links.',
    },
  ],
  a11y: [
    {
      criterion: 'Status announcements (WCAG 4.1.3)',
      implementation:
        'The root defaults to role=status, a polite live region. Assistive technology announces content inserted or updated after the region exists; content present at first render is not reliably announced. For async outcomes, keep one status region mounted and replace its content, or use role="alert" when the message cannot wait.',
    },
    {
      criterion: 'Urgent errors (WCAG 4.1.3)',
      implementation:
        'A caller can pass role="alert" to interrupt for an immediate problem. Reserve it for errors the person must act on now, and do not announce the same message through a second live region.',
    },
    {
      criterion: 'Decorative icon (WCAG 1.1.1, 1.4.1)',
      implementation:
        'The icon wrapper is aria-hidden="true", so the icon adds no noise and no name. Tone color and icon are never the only signal: the text states what happened.',
    },
    {
      criterion: 'Action names (WCAG 4.1.2, 2.4.4)',
      implementation:
        'Alert does not invent a label for action. Buttons and links must carry visible text or an aria-label, including icon-only controls.',
    },
    {
      criterion: 'Contrast (WCAG 1.4.3)',
      implementation:
        'Body text uses the bg-*-tint + text-*-ink pairs, and the title uses text-ink over the same tint; both are tuned to at least 4.5:1 at the token layer.',
    },
    {
      criterion: 'Reflow (WCAG 1.4.10)',
      implementation:
        'The body is min-w-0 flex-1 with overflow-wrap: anywhere, and action is shrink-0, so long words and long URLs wrap inside the bar instead of pushing the page into horizontal scrolling.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-alert',
      description: 'Stable root class; themes can change spacing, radius, or typography as a whole.',
    },
    { hook: 'data-tone', description: 'Reflects tone, e.g. [data-tone="danger"].' },
    {
      hook: '[data-slot="alert-icon"]',
      description: 'Decorative icon wrapper; already aria-hidden and shrink-0.',
    },
    {
      hook: '[data-slot="alert-content"]',
      description: 'Body column: min-w-0 flex-1, holds the title and the body.',
    },
    {
      hook: '[data-slot="alert-title"]',
      description: 'Visible heading; font-medium text-ink by default.',
    },
    {
      hook: '[data-slot="alert-body"]',
      description: 'Child content wrapper below the title.',
    },
    {
      hook: '[data-slot="alert-action"]',
      description: 'Trailing action wrapper; shrink-0 keeps the controls at their natural width.',
    },
  ],
  related: ['Badge', 'ErrorText'],
};

export default doc;
