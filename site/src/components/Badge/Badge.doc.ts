import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'badge',
  name: 'Badge',
  title: 'Badge',
  summary:
    'A lightweight status or count marker. Status badges use a tint and a dot; count badges use an inverted pill and a full accessible name from label. Display only; never clickable.',
  category: 'display',
  status: 'new',
  batch: 1,
  props: [
    {
      name: 'variant',
      type: "'status' | 'count'",
      defaultValue: "'status'",
      description: 'Shape. status is a state with color and a dot; count is an unread or pending quantity in an inverted pill.',
    },
    {
      name: 'tone',
      type: "'neutral' | 'accent' | 'success' | 'warning' | 'danger'",
      defaultValue: "'neutral'",
      description:
        'Status-only tone. neutral uses bg-inset; the others use their -tint and -ink roles. count ignores this prop.',
    },
    {
      name: 'size',
      type: "'2xs' | 'xs'",
      defaultValue: "'xs'",
      description: 'Status-only height: 2xs = 20px (h-control-2xs), xs = 24px (h-control-xs).',
    },
    {
      name: 'dot',
      type: 'boolean',
      defaultValue: 'true',
      description:
        'Whether status shows a leading dot. The dot is aria-hidden and color is never the only signal; text states the meaning. neutral uses bg-ink-3 because it has no strong fill.',
    },
    {
      name: 'icon',
      type: 'LucideIcon',
      defaultValue: '—',
      description:
        'Optional decorative icon before the text, 12px at 2xs and 14px at xs. The icon is aria-hidden; the visible label still carries the meaning. Use it when a status needs a recognizable glyph, not as a replacement for text.',
    },
    {
      name: 'children',
      type: 'ReactNode',
      defaultValue: '—',
      description: 'Status text. Required; keep it to one or two words and put details in the body.',
    },
    {
      name: 'count',
      type: 'number',
      defaultValue: '—',
      description: 'Count value. Above 99 it renders “99+”; min-w-control-2xs keeps the pill from collapsing.',
    },
    {
      name: 'label',
      type: 'string',
      defaultValue: '—',
      description:
        'Full accessible name for count, e.g. “3 unread notifications”. When present, the visible number is aria-hidden and screen readers read this text; without it, they only hear the number.',
    },
    {
      name: 'className',
      type: 'string',
      defaultValue: '—',
      description: 'Appended to the root class list with cn; do not use it to override token colors.',
    },
    {
      name: '...rest',
      type: "Omit<React.ComponentProps<'span'>, 'children'>",
      defaultValue: '—',
      description: 'Other native span attributes pass to the root, e.g. id, data-testid, title.',
    },
  ],
  states: [
    {
      state: 'default',
      behavior:
        'status takes a tint and -ink text from tone, and a 20/24px height from size; count is always an inverted bg-ink pill with min-w-control-2xs.',
    },
    { state: 'hover', behavior: 'Not applicable: display-only; it does not respond to the pointer or change color.' },
    { state: 'active', behavior: 'Not applicable: it cannot be pressed.' },
    { state: 'focus-visible', behavior: 'Not applicable: not focusable; it never enters the Tab order.' },
    { state: 'disabled', behavior: 'Not applicable: badges have no disabled concept; when a state disappears, stop rendering it.' },
    { state: 'loading', behavior: 'Not applicable: badges do not own async work; loading belongs to Skeleton or a button.' },
    { state: 'readonly', behavior: 'Not applicable: no input behavior.' },
    {
      state: 'error',
      behavior: 'Not applicable: form errors belong to Field or ErrorText. A failed state uses tone="danger", not an error state.',
    },
    {
      state: 'empty',
      behavior: 'Not applicable: status needs text and count needs a number; the caller decides whether count 0 renders.',
    },
    { state: 'prefers-reduced-motion', behavior: 'Not applicable: no animation or transition.' },
    {
      state: 'Keyboard',
      behavior: 'Not applicable: not interactive and never takes Tab; use Button or InlineButton when it must be clickable.',
    },
  ],
  a11y: [
    {
      criterion: 'Accessible name (WCAG 4.1.2)',
      implementation:
        'status gets its name from visible children; count with label hides the visible number from assistive technology and provides the full name with sr-only text, avoiding aria-label on a generic span where support is inconsistent.',
    },
    {
      criterion: 'Decorative dot (WCAG 1.1.1 / 1.4.1)',
      implementation:
        'The dot span is aria-hidden="true", and meaning is always carried by text, never color alone.',
    },
    {
      criterion: 'Contrast (WCAG 1.4.3)',
      implementation:
        'Tint pairs use bg-*-tint + text-*-ink; the count pair uses bg-ink + text-surface; both are guaranteed ≥4.5:1 at the token layer.',
    },
    {
      criterion: 'Not misrepresented as interactive (WCAG 4.1.2)',
      implementation:
        'The root is a plain span with no role="button", tabIndex, or onClick; clickable markers should use Button.',
    },
    {
      criterion: 'Text scaling (WCAG 1.4.4)',
      implementation:
        'Height and font size use rem tokens, so browser font scaling grows them instead of clipping at a fixed pixel height.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-badge',
      description: 'Stable root class; themes can change type, spacing, or radius as a whole.',
    },
    { hook: 'data-variant', description: 'Reflects variant: status or count.' },
    { hook: 'data-tone', description: 'Status tone, e.g. [data-tone="danger"].' },
    { hook: 'data-size', description: 'Status height step, e.g. [data-size="2xs"].' },
    { hook: 'data-dot', description: 'Present with value true when the dot renders, so themes can target only the dotted variant.' },
    {
      hook: '[data-slot="badge-dot"]',
      description: 'Selector hook for the dot itself; neutral uses bg-ink-3, the others use their strong fill.',
    },
  ],
  related: ['Card', 'Button'],
};

export default doc;
