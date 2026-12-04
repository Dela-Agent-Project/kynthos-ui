import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'code-block',
  name: 'CodeBlock',
  title: 'Code block',
  summary:
    'A fenced code block with a header, optional line numbers, line highlighting, unified-diff coloring, and a copy button. Kynthos v1 ships it without syntax highlighting: language is a label and a data attribute, not a tokenizer.',
  category: 'display',
  status: 'new',
  batch: 22,
  props: [
    { name: 'code', type: 'string', description: 'The code to display. The copy button copies exactly this string.' },
    {
      name: 'language',
      type: 'string',
      defaultValue: "'plaintext'",
      description: 'Language label and data-language value; no highlight is applied.',
    },
    { name: 'title', type: 'string', defaultValue: '—', description: 'Header label, usually a file name.' },
    {
      name: 'hasLanguageLabel',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Shows the language label. plaintext is hidden; diff reads "diff" or "<language> diff".',
    },
    { name: 'hasLineNumbers', type: 'boolean', defaultValue: 'false', description: 'Shows a line-number gutter.' },
    {
      name: 'startLineNumber',
      type: 'number',
      defaultValue: '1',
      description: 'First number in the gutter; values below 1 clamp to 1. highlightLines shares this coordinate.',
    },
    {
      name: 'highlightLines',
      type: 'number[]',
      defaultValue: '—',
      description: 'Line numbers to tint with the accent background. Out-of-range entries are ignored.',
    },
    {
      name: 'isDiff',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Colors lines by first character: + added, - removed, @@ hunk header.',
    },
    {
      name: 'hasCopyButton',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Shows the copy button; success and failure are announced through a hidden status region.',
    },
    { name: 'onCopy / onCopyError', type: '() => void / (error: unknown) => void', defaultValue: '—', description: 'Callbacks after a successful or failed clipboard write.' },
    { name: 'endContent', type: 'ReactNode', defaultValue: '—', description: 'Extra controls shown before the copy button in the header.' },
    { name: 'isWrapped', type: 'boolean', defaultValue: 'false', description: 'Wraps long lines instead of scrolling horizontally.' },
    { name: 'maxHeight', type: 'number | string', defaultValue: '—', description: 'Maximum height of the code area; numbers are pixels.' },
    { name: 'size', type: "'sm' | 'md'", defaultValue: "'md'", description: 'Text size.' },
    {
      name: 'container',
      type: "'card' | 'section'",
      defaultValue: "'card'",
      description: 'card paints a border and radius; section blends into its host panel.',
    },
  ],
  states: [
    { state: 'default', behavior: 'Header (when anything is shown there) plus the scrollable code area.' },
    { state: 'hover', behavior: 'The copy button gains a hover surface; the code area does not react.' },
    { state: 'active', behavior: 'Copy presses show the pressed surface and switch the icon to a check.' },
    {
      state: 'focus-visible',
      behavior: 'The code area is a tab stop so it can be scrolled by keyboard; the copy button has its own ring.',
    },
    { state: 'disabled', behavior: 'Not applicable to the block; pass hasCopyButton={false} to hide copying.' },
    { state: 'loading', behavior: 'Not applicable: the block renders synchronously.' },
    { state: 'readonly', behavior: 'Not applicable: the code is always read-only.' },
    { state: 'error', behavior: 'A failed clipboard write shows a cross and announces "Failed to copy value to clipboard."' },
    { state: 'empty', behavior: 'An empty string renders a single blank line so the surface keeps its height.' },
  ],
  a11y: [
    {
      criterion: 'Copy feedback (WCAG 4.1.3)',
      implementation:
        'A visually hidden role="status" region announces success or failure; the button name changes with the state.',
    },
    {
      criterion: 'Keyboard scrolling (WCAG 2.1.1)',
      implementation: 'The <pre> is focusable so overflow can be scrolled without a pointer.',
    },
    {
      criterion: 'Code semantics',
      implementation: 'The content is pre + code; the line gutter is aria-hidden and select-none so copied selections stay clean.',
    },
    {
      criterion: 'Contrast',
      implementation: 'Code text and the muted surface come from ink and surface/inset tokens; diff tints pair with their -ink partners.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-code-block / [data-container] / [data-language] / [data-diff]',
      description: 'Stable class and reflected props for theme overrides.',
    },
    {
      hook: '--kynthos-accent-tint / --kynthos-success-tint / --kynthos-danger-tint',
      description: 'Highlighted lines and diff lines use semantic tint tokens.',
    },
  ],
  related: ['code', 'markdown', 'token'],
};

export default doc;
