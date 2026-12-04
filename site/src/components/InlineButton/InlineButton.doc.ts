import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'inline-button',
  name: 'InlineButton',
  title: 'InlineButton',
  summary:
    'A low-weight action inside running text, such as “Retry” after an error. It inherits the surrounding color and font size, and the underline is the only affordance; there are no variant or size options.',
  category: 'controls',
  status: 'new',
  batch: 1,
  props: [
    {
      name: 'children',
      type: 'ReactNode',
      defaultValue: '—',
      description:
        'Visible text, which is also the accessible name. Always supply text: an icon alone loses its in-text meaning; use the icon-* sizes of Button when an icon button is needed.',
    },
    {
      name: 'type',
      type: "'button' | 'submit' | 'reset'",
      defaultValue: "'button'",
      description:
        'Native button type; defaults to button so it never submits a form by accident.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Native disabled: removed from the Tab order, opacity-50 and cursor-not-allowed, and the browser does not fire clicks.',
    },
    {
      name: 'onClick',
      type: 'MouseEventHandler<HTMLButtonElement>',
      defaultValue: '—',
      description:
        'Click handler. The browser does not fire it while disabled; for async work the caller swaps the label instead of using a loading state.',
    },
    {
      name: 'className',
      type: 'string',
      defaultValue: '—',
      description:
        'Appended to the root class list with cn; color and font size are deliberately inherited from the parent, so do not set a second set of text styles here.',
    },
    {
      name: '...rest',
      type: "React.ComponentProps<'button'>",
      defaultValue: '—',
      description:
        'Other native button attributes pass through, e.g. id, aria-describedby, data-testid.',
    },
  ],
  states: [
    {
      state: 'default',
      behavior:
        'Sets no color or font-size and inherits from the surrounding text; underline + underline-offset-2 marks it as actionable on a transparent background.',
    },
    {
      state: 'hover',
      behavior:
        'The underline thickens from 1px to 2px and its offset grows to 4px. Color and font size still inherit, and text opacity never changes, so contrast stays intact.',
    },
    {
      state: 'active',
      behavior:
        'The 2px underline stays in place as pressed feedback; there is no opacity change.',
    },
    {
      state: 'focus-visible',
      behavior:
        'A 2px accent outline with a 2px offset; pointer clicks do not show it, keyboard Tab always does.',
    },
    {
      state: 'disabled',
      behavior:
        'Native disabled + opacity-50 + cursor-not-allowed: removed from the Tab order and clicks do not fire.',
    },
    {
      state: 'loading',
      behavior:
        'Not applicable: an in-text action carries no spinner. For async work the caller swaps the label to something like “Retrying” and temporarily disables it.',
    },
    { state: 'readonly', behavior: 'Not applicable: buttons have no read-only state.' },
    {
      state: 'error',
      behavior:
        'Not applicable: the button carries no validation error; the surrounding text (e.g. text-danger-ink) sets the tone.',
    },
    { state: 'empty', behavior: 'Not applicable: visible text is required, or there is no accessible name.' },
    {
      state: 'prefers-reduced-motion',
      behavior:
        'The global rule collapses transition durations to 0.01ms; the underline states remain and function is unaffected.',
    },
    {
      state: 'Keyboard',
      behavior:
        'Native button: Tab reaches it in document order, Enter and Space activate it; disabled buttons are skipped.',
    },
  ],
  a11y: [
    {
      criterion: 'Accessible name (WCAG 4.1.2)',
      implementation:
        'The name comes from the visible children text; icon-only use is not offered because an in-text action must be announced with its verb.',
    },
    {
      criterion: 'Keyboard operable (WCAG 2.1.1)',
      implementation:
        'Uses a native <button>, so Enter and Space both activate it and Tab order follows the sentence position.',
    },
    {
      criterion: 'Visible focus (WCAG 2.4.7)',
      implementation:
        'focus-visible draws the site-wide focus ring: outline-accent, 2px wide, 2px offset.',
    },
    {
      criterion: 'Not color alone (WCAG 1.4.1)',
      implementation:
        'The underline is present at rest, hover, and focus; thickening on hover/active adds a non-color cue without fading the text.',
    },
    {
      criterion: 'Disabled semantics (WCAG 4.1.2)',
      implementation:
        'Native disabled exposes the unavailable state to assistive technology and removes the button from the Tab order.',
    },
    {
      criterion: 'Contrast (WCAG 1.4.3)',
      implementation:
        'Text color inherits from its paragraph, so the parent token pair owns the ≥4.5:1 guarantee; hover and active never apply opacity to the text.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-inline-button',
      description:
        'Stable root class; to restyle it, prefer overriding the parent text color and size so the button keeps inheriting.',
    },
    {
      hook: '[data-slot="inline-button"]',
      description:
        'Root data-slot; together with kynthos-inline-button it anchors theme selectors.',
    },
    {
      hook: 'data-*',
      description:
        'There is no variant/size/tone, so no data-variant/data-size/data-tone is reflected; appearance follows the parent text, and the only skin hooks are the stable class and data-slot.',
    },
  ],
  related: ['Button', 'Badge'],
};

export default doc;
