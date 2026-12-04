import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'blockquote',
  name: 'Blockquote',
  title: 'Blockquote',
  summary:
    'A quoted passage with an inline-start emphasis rule and secondary text. A cite prop renders a plain <cite> element rather than wrapping it in <footer>: blockquote is a sectioning root, so a nested footer would be exposed as a second contentinfo landmark inside the page body.',
  category: 'display',
  status: 'new',
  batch: 20,
  props: [
    {
      name: 'children',
      type: 'ReactNode',
      description: 'Quoted content, usually one or more paragraphs.',
    },
    {
      name: 'cite',
      type: 'ReactNode',
      description:
        'Visible attribution rendered after the quote as a non-italic <cite> in tertiary text. For a machine-readable source URL, wrap the quote in a figure and use figcaption, or place a link inside the attribution.',
    },
    {
      name: '...rest / className',
      type: "React.ComponentProps<'blockquote'>",
      description: 'Other blockquote attributes pass through; className merges with the quote styling.',
    },
  ],
  states: [
    { state: 'default', behavior: 'Start rule, inline-start padding, secondary text color, and vertical margins that collapse with adjacent prose.' },
    { state: 'with cite', behavior: 'Attribution appears on its own line in small tertiary text and is not italicized.' },
    { state: 'nested', behavior: 'HTML nesting is allowed; the visual treatment stays a single rule rather than accumulating indentation.' },
    { state: 'long content', behavior: 'Passages wrap normally and keep the rule aligned to the start edge across line breaks.' },
  ],
  a11y: [
    {
      criterion: 'Semantics (WCAG 1.3.1)',
      implementation:
        'The quote is a native blockquote and attribution is a native cite, so assistive technology exposes the relationship without custom roles.',
    },
    {
      criterion: 'No duplicate contentinfo (WCAG 1.3.1)',
      implementation:
        'Attribution is not wrapped in footer. Because blockquote is a sectioning root, that footer would become a contentinfo landmark inside the article body.',
    },
    {
      criterion: 'Contrast (WCAG 1.4.3)',
      implementation:
        'Body text uses ink-2 and attribution uses ink-3, both against the surface token. Check custom backgrounds with the standard contrast tools.',
    },
    {
      criterion: 'Structure (WCAG 1.3.1)',
      implementation:
        'The rule is a border rather than a decorative image, so it adds no noise to the accessibility tree.',
    },
  ],
  theming: [
    { hook: '.kynthos-blockquote', description: 'Quote root; inline-start rule, padding and text color.' },
    { hook: '.kynthos-blockquote cite', description: 'Attribution line; size, weight and tertiary color.' },
    { hook: '--kynthos-line-strong', description: 'Token behind the emphasis rule.' },
  ],
  related: ['markdown', 'text', 'card'],
};

export default doc;
