import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'alert-dialog',
  name: 'AlertDialog',
  title: 'Alert dialog',
  summary:
    'A confirmation modal for destructive or irreversible actions. It follows the APG alert dialog pattern: role="alertdialog", labelled title, described consequence, initial focus on Cancel, Escape cancels, and a backdrop click does not dismiss.',
  category: 'overlays',
  status: 'new',
  batch: 14,
  props: [
    {
      name: 'open',
      type: 'boolean',
      defaultValue: '—',
      description: 'Controlled open state.',
    },
    {
      name: 'onOpenChange',
      type: '(open: boolean) => void',
      defaultValue: '—',
      description: 'Reports Cancel, Escape and the dialog close; the confirming action does not close it by itself.',
    },
    {
      name: 'title',
      type: 'string',
      defaultValue: '—',
      description: 'The question being asked; renders as a level-2 heading and names the dialog through aria-labelledby.',
    },
    {
      name: 'description',
      type: 'string',
      defaultValue: '—',
      description: 'What will happen after confirming; linked through aria-describedby.',
    },
    {
      name: 'actionLabel / onAction',
      type: 'string / () => void',
      defaultValue: '—',
      description:
        'The confirming button label (write the action, not "OK") and its handler. The caller closes the dialog when async work settles.',
    },
    {
      name: 'cancelLabel',
      type: 'string',
      defaultValue: "'Cancel'",
      description: 'Ghost button that dismisses without acting; it owns initial focus.',
    },
    {
      name: 'actionVariant',
      type: "'danger' | 'primary' | 'secondary' | 'outline' | 'ghost'",
      defaultValue: "'danger'",
      description: 'Visual variant of the confirming button.',
    },
    {
      name: 'isActionLoading',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Keeps the dialog open, blocks repeated clicks and announces aria-busy with a status label while the action runs.',
    },
    {
      name: 'width',
      type: 'number | string',
      defaultValue: '400',
      description:
        'Panel width in pixels or as a CSS string. The rendered width is min(width, 100vw - 32px), so the default 400px becomes 343px at a 375px viewport and the description wraps inside the panel.',
    },
  ],
  states: [
    { state: 'default', behavior: 'Centered surface over the scrim; title, description, Cancel and the destructive action.' },
    { state: 'open', behavior: 'Focus moves to Cancel; the backdrop dims the page and blocks interaction.' },
    { state: 'hover', behavior: 'Buttons use their own hover tokens; the backdrop does not react.' },
    { state: 'focus-visible', behavior: 'Cancel owns initial focus with Button focus ring; Tab stays inside the dialog.' },
    { state: 'loading', behavior: 'The action button shows a spinner, sets aria-busy and swallows further clicks; the dialog stays open.' },
    { state: 'narrow', behavior: 'At 640px and below the action appears above Cancel and both buttons fill the footer width.' },
    { state: 'reduced motion', behavior: 'The dialog has no entrance animation; only color transitions collapse.' },
  ],
  a11y: [
    {
      criterion: 'Alert dialog pattern (WCAG 4.1.2)',
      implementation:
        'DialogContent gets role="alertdialog" and aria-modal="true" with aria-labelledby and aria-describedby. No corner close button is rendered: Cancel, Escape or the action are the only exits.',
    },
    {
      criterion: 'Focus (WCAG 2.4.3)',
      implementation:
        'onOpenAutoFocus sends focus to Cancel, the least destructive control; Radix keeps Tab inside. On close, DialogContent returns focus to the element that was focused when the dialog opened (the button that launched it), for Escape and Cancel alike.',
    },
    {
      criterion: 'Dismissal (WCAG 2.1.2)',
      implementation:
        'Escape cancels. Outside pointer interactions are prevented, so a slip on the scrim cannot confirm or discard the action.',
    },
    {
      criterion: 'Status (WCAG 4.1.3)',
      implementation: 'isActionLoading uses the Button aria-busy + role="status" announcement; the label keeps naming the action.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-alert-dialog / .kynthos-dialog-content',
      description: 'The alert reuses the dialog surface tokens and adds kynthos-alert-dialog plus data-slot="alert-dialog".',
    },
  ],
  related: ['dialog', 'button', 'sheet'],
};

export default doc;
