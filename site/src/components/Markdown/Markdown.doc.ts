import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'markdown',
  name: 'Markdown',
  title: 'Markdown',
  summary:
    'Renders a deliberately small, safe Markdown subset with a built-in parser and no third-party dependency. Supported: headings, paragraphs, ordered and unordered lists, fenced code, inline code, links, blockquotes, thematic breaks, and pipe tables, plus strong and emphasis inside text. Raw HTML is never parsed, and links are limited to http, https, mailto, and relative URLs. Images, task lists, footnotes, math, autolinks, streaming, and a plugin protocol are deferred beyond 1.0.',
  category: 'display',
  status: 'new',
  batch: 20,
  props: [
    {
      name: 'children',
      type: 'string',
      description: 'Markdown source. Only this safe subset is interpreted; everything else renders as literal text.',
    },
    {
      name: 'headingLevelStart',
      type: '1 | 2 | 3 | 4 | 5 | 6',
      defaultValue: '1',
      description:
        'HTML level that a single # maps to. Deeper headings shift with it and clamp at h6, so Markdown embedded below a page title can start at h2 or h3.',
    },
    {
      name: 'density',
      type: "'default' | 'compact'",
      defaultValue: "'default'",
      description: 'Vertical rhythm for paragraphs and lists. compact tightens margins for side panels and chat-like surfaces.',
    },
    {
      name: 'contentWidth',
      type: 'number | string',
      defaultValue: '680',
      description:
        'Maximum width of the content column. Numbers are pixels; strings pass through. Set a string such as 100% to fill a narrow host.',
    },
    {
      name: 'contentAlign',
      type: "'start' | 'center'",
      defaultValue: "'start'",
      description: 'Alignment of the width-limited content column inside the component.',
    },
    {
      name: 'onLinkClick',
      type: '(href, event) => boolean | void',
      description:
        'Link interceptor for routing or confirmation. Return false to prevent navigation. It is called only for links that passed URL sanitization.',
    },
    {
      name: '...rest / className',
      type: "React.ComponentProps<'div'>",
      description: 'Other div attributes pass to the root; className merges with the prose wrapper.',
    },
  ],
  states: [
    { state: 'headings', behavior: 'ATX headings become real h1–h6 elements with stable ids; duplicates receive -2, -3 suffixes for anchor use. h1–h3 step down from 20px to 16px, while h4–h6 keep a visible hierarchy at 16px semibold, 16px medium and 14px semibold.' },
    { state: 'paragraphs', behavior: 'Blank-line separated text becomes paragraphs; soft line breaks join with a space.' },
    { state: 'lists', behavior: 'Ordered lists honor their start number, unordered items accept -, * or +, and indented items nest recursively.' },
    { state: 'code', behavior: 'Fenced blocks preserve whitespace in a horizontally scrollable pre; the info string becomes data-language for consumer highlighting. Inline code is a styled code element.' },
    { state: 'links', behavior: 'http, https, mailto, and relative URLs become anchors. javascript, data, vbscript, file, unknown schemes, and protocol-relative URLs stay literal text.' },
    { state: 'raw HTML', behavior: 'Tags are emitted as text nodes, never elements. The component does not use dangerouslySetInnerHTML.' },
    { state: 'tables', behavior: 'A header line followed by a delimiter row becomes a real table with th scope and start/center/end alignment from the colons.' },
    { state: 'unsupported syntax', behavior: 'Images and other unsupported constructs render literally rather than partially, so no broken markup or network request appears.' },
    { state: 'empty width', behavior: 'With a string width such as 100% the column fills its host while still keeping min-w-0 for flex layouts.' },
  ],
  a11y: [
    {
      criterion: 'Heading structure (WCAG 1.3.1)',
      implementation:
        'Markdown headings become real heading elements. headingLevelStart lets the host page place the document under its own h1 without skipping levels.',
    },
    {
      criterion: 'Link purpose (WCAG 2.4.4)',
      implementation:
        'Link text comes from the source label; no URL is injected as the accessible name. External links carry rel="noopener noreferrer" after React escapes the href.',
    },
    {
      criterion: 'Table semantics (WCAG 1.3.1)',
      implementation:
        'Tables use the same Table primitives as the rest of the system: header cells are th with scope col, body cells are td, and alignment is visual only.',
    },
    {
      criterion: 'Keyboard scrolling (WCAG 2.1.1)',
      implementation:
        'Wide code blocks and tables scroll inside a pre or table wrapper; the page itself does not gain horizontal scroll from long lines.',
    },
    {
      criterion: 'Content safety (WCAG 4.1.2)',
      implementation:
        'Raw HTML is inert text and active URL schemes are rejected, so untrusted model or user output cannot inject scripts or data-URL content through this component.',
    },
  ],
  theming: [
    { hook: '.kynthos-markdown', description: 'Root prose wrapper; text size, line height and color.' },
    { hook: '.kynthos-markdown-heading / -paragraph / -list', description: 'Block rhythm hooks for consumer overrides.' },
    { hook: '.kynthos-markdown-code / .kynthos-markdown-pre', description: 'Inline and fenced code surfaces.' },
    { hook: '.kynthos-markdown-link', description: 'Link color, underline offset and focus ring.' },
  ],
  related: ['blockquote', 'table', 'text', 'heading'],
};

export default doc;
