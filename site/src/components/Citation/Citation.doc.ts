import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'citation',
  name: 'Citation',
  title: 'Citation',
  summary:
    'An inline reference to an outside source, as a source chip or a numbered superscript. Unsafe URLs degrade to inert text instead of becoming links.',
  category: 'display',
  status: 'new',
  batch: 22,
  props: [
    {
      name: 'source',
      type: 'CitationSource',
      description: 'Source object: title, optional url, optional favicon src, optional icon node.',
    },
    { name: 'number', type: 'number', description: 'Display index, matching the marker used in the prose.' },
    {
      name: 'variant',
      type: "'label' | 'number'",
      defaultValue: "'label'",
      description: 'label shows the source title chip; number shows a compact superscript index.',
    },
  ],
  states: [
    { state: 'default', behavior: 'A bordered chip (label) or a superscript link (number) next to the text.' },
    { state: 'hover', behavior: 'The chip border strengthens and the text moves to ink; the number link underlines.' },
    { state: 'active', behavior: 'Native link press feedback.' },
    { state: 'focus-visible', behavior: 'A token focus ring on the link in both variants.' },
    { state: 'disabled', behavior: 'Not applicable; a rejected URL renders inert text instead.' },
    { state: 'loading', behavior: 'Not applicable.' },
    { state: 'readonly', behavior: 'Always read-only.' },
    {
      state: 'error',
      behavior: 'A missing or unsafe URL keeps the citation visible but not clickable, with a title and screen-reader text for the number variant.',
    },
    { state: 'empty', behavior: 'An empty title still renders a chip; sources should always have a title.' },
  ],
  a11y: [
    {
      criterion: 'Meaningful link text (WCAG 2.4.4)',
      implementation:
        'The number variant uses the source title as its aria-label, so the link is not announced as a bare digit.',
    },
    {
      criterion: 'Unsafe destinations',
      implementation:
        'Only http, https, mailto, and relative URLs become anchors; javascript, data, file, and unknown protocols render inert text.',
    },
    {
      criterion: 'External links',
      implementation: 'http(s) links open in a new tab with noreferrer noopener.',
    },
    {
      criterion: 'Decorative icons (WCAG 1.1.1)',
      implementation: 'Favicons and custom icons are aria-hidden; the title carries the meaning.',
    },
  ],
  theming: [
    { hook: '.kynthos-citation / [data-variant]', description: 'Stable class and variant reflection.' },
    { hook: '--kynthos-line / --kynthos-surface / --kynthos-accent-ink', description: 'Chip and link colors come from tokens.' },
  ],
  related: ['markdown', 'link', 'token'],
};

export default doc;
