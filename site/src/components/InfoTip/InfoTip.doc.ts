import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'info-tip',
  name: 'InfoTip',
  title: 'Info tip',
  summary:
    'A small "i" button that reveals a short explanation. Hover or keyboard focus previews it; click, tap, Enter or Space pins it until Escape, a second press, a press outside, or focus leaving. It follows the toggletip pattern instead of a hand-composed icon inside a tooltip.',
  category: 'feedback',
  status: 'new',
  batch: 16,
  props: [
    {
      name: 'content',
      type: 'ReactNode',
      defaultValue: '—',
      description:
        'The help text. Keep it short and non-interactive; use Popover when the help needs links or buttons.',
    },
    {
      name: 'label',
      type: 'string',
      defaultValue: "'More information'",
      description: 'Accessible name of the trigger button. Override when the generic label is ambiguous.',
    },
    {
      name: 'size',
      type: "'xsm' | 'sm' | 'md' | 'lg'",
      defaultValue: "'sm'",
      description: 'Trigger and icon size: 12, 16, 20 or 24px icon inside a matching round button.',
    },
    {
      name: 'side',
      type: "'top' | 'right' | 'bottom' | 'left'",
      defaultValue: "'top'",
      description: 'Preferred side of the help surface; it flips when there is no room.',
    },
  ],
  states: [
    { state: 'default', behavior: 'Muted round icon button; the help surface is not mounted.' },
    { state: 'hover preview', behavior: 'After a 300ms delay the help appears; leaving closes it unless it was pinned.' },
    { state: 'focus preview', behavior: 'Keyboard focus opens the help after 100ms and leaving focus closes it.' },
    { state: 'pinned', behavior: 'Click, tap, Enter or Space pins the help and writes aria-expanded="true" on the button.' },
    { state: 'dismissed', behavior: 'Escape, a second press, or a press outside unpins and removes the help.' },
    { state: 'focus-visible', behavior: 'The trigger takes the 2px accent ring with a 2px offset.' },
  ],
  a11y: [
    {
      criterion: 'Real button trigger (WCAG 2.1.1)',
      implementation:
        'The trigger is a native button with a name from label, reachable with Tab and activated by Enter and Space.',
    },
    {
      criterion: 'Toggletip state (WCAG 4.1.2)',
      implementation:
        'While pinned, the button exposes aria-expanded="true" and points aria-describedby at the help text.',
    },
    {
      criterion: 'Not the only source of information (WCAG 1.4.13)',
      implementation:
        'The help is supplemental; essential instructions belong inline, because hover-only content cannot be relied on.',
    },
    {
      criterion: 'Dismissal (WCAG 2.1.2)',
      implementation: 'Escape and a press outside both close the help without moving focus unexpectedly.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-info-tip',
      description: 'Trigger button color, size and hover fill.',
    },
    {
      hook: '.kynthos-info-tip-content',
      description: 'Help surface background (tooltip token), radius, and text color.',
    },
  ],
  related: ['tooltip', 'popover', 'field'],
};

export default doc;
