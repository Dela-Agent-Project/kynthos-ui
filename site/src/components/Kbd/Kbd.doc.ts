import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'kbd',
  name: 'Kbd',
  title: 'Kbd',
  summary:
    'A small <kbd> chip that shows one key of keyboard input, such as Enter, ⌘, or ↑. It renders plain children and is never a button: shortcut parsing and platform mapping stay with the caller. A glyph that needs a spoken name gets the label prop, which wraps the chip in role="img".',
  category: 'display',
  status: 'new',
  batch: 4,
  props: [
    {
      name: 'children',
      type: 'ReactNode',
      defaultValue: '—',
      description:
        'The key name or symbol: one word (Enter, Ctrl) or one glyph (⌘, ↵, ↑). Keep it short; the chip grows only in width.',
    },
    {
      name: 'size',
      type: "'sm' | 'md'",
      defaultValue: "'md'",
      description:
        'Chip height: sm is 16px with 2xs text for dense shortcut rows; md is 20px with xs text. Both keep the same border, radius and padding rhythm.',
    },
    {
      name: 'label',
      type: 'string',
      defaultValue: '—',
      description:
        'Spoken name for a glyph, e.g. “Command”, “Shift”, “Up arrow”. When set, the component renders an inline wrapper span with role="img" and aria-label={label}; the <kbd> itself becomes aria-hidden, because the generic role of <kbd> cannot reliably take an accessible name. Leave it undefined for ordinary text keys such as Enter or K.',
    },
    {
      name: 'className',
      type: 'string',
      defaultValue: '—',
      description:
        'Appended to the chip class list with cn; tailwind-merge lets it override a default utility such as text-ink-2. It applies to the <kbd>, not the label wrapper. Do not use it to swap token colors for raw values.',
    },
    {
      name: '...rest',
      type: "React.ComponentProps<'kbd'>",
      defaultValue: '—',
      description:
        'Native kbd attributes pass to the chip: title, id, data-*. aria-hidden is honored in both branches: without label it hides the chip; with label it hides the whole named wrapper, because the chip itself is already hidden inside that wrapper. aria-label is not the way to name a symbol—use label, which gives the name a role that assistive technology actually maps. There is deliberately no keys prop; a combination is composed by the caller from several Kbd chips.',
    },
  ],
  states: [
    {
      state: 'default',
      behavior:
        'A 20px (h-5) inline-flex chip with min-w-5, rounded-chip corners, a 1px border-line-control edge, a bg-field fill, monospace text-xs with leading-none in text-ink-2, and a shadow-hairline ring. Height is fixed; width grows with the label.',
    },
    {
      state: 'hover',
      behavior: 'Not applicable: display-only; it does not react to the pointer or change color.',
    },
    { state: 'active', behavior: 'Not applicable: it cannot be pressed; use Button for a pressable control.' },
    {
      state: 'focus-visible',
      behavior: 'Not applicable: a native <kbd> is not focusable and never enters the Tab order.',
    },
    {
      state: 'disabled',
      behavior:
        'Not applicable: a disabled shortcut hint would suggest an action that can be turned on and off. When a shortcut no longer applies, change the copy or stop rendering it.',
    },
    { state: 'loading', behavior: 'Not applicable: no async state; loading belongs to the control that runs the shortcut.' },
    { state: 'readonly', behavior: 'Not applicable: no input behavior.' },
    {
      state: 'error',
      behavior:
        'Not applicable: <kbd> names a key, not a value; validation messages belong to Field or ErrorText.',
    },
    {
      state: 'empty',
      behavior:
        'Avoid: empty children render a 20×20 chip with no text, which looks like a mystery icon. Omit the Kbd or pass the key name; if a chip is purely decorative next to text, pass aria-hidden or wrap it in your own aria-hidden container instead of relying on emptiness.',
    },
    { state: 'prefers-reduced-motion', behavior: 'Not applicable: no animation or transition.' },
    {
      state: 'Keyboard',
      behavior:
        'Not applicable: the chip itself takes no focus and handles no keys; it documents the keys for some other control, which owns the actual behavior.',
    },
  ],
  a11y: [
    {
      criterion: 'Keyboard-input semantics (HTML)',
      implementation:
        'The chip is a native <kbd> element, which documents keyboard input in the markup. ARIA 1.2 maps <kbd> to role="generic" and gives it no dedicated keyboard role or name-from; do not claim that the element alone produces a special announcement. The visible text carries the meaning, and label supplies a reliable spoken name for glyphs.',
    },
    {
      criterion: 'Accessible name for symbols (WCAG 4.1.2)',
      implementation:
        'Glyphs such as ⌘, ⌥, ⇧, and ↵ are not reliably announced with their spoken names, and aria-label on a generic <kbd> does not produce a dependable accessible name. Passing label renders an inline wrapper span with role="img" and aria-label, and hides the glyph chip with aria-hidden="true"; the wrapper is a named image, which assistive technology announces reliably. Ordinary text keys need no label because their content is read as text.',
    },
    {
      criterion: 'Not an interactive control (WCAG 4.1.2, 2.1.1)',
      implementation:
        'No role="button", tabIndex, click handler, hover, or active style. A key hint must not invite clicks; when a shortcut chip really is a clickable control, use Button so the full keyboard and pointer contract applies.',
    },
    {
      criterion: 'Combination order (WCAG 1.3.2)',
      implementation:
        'Render one Kbd per key and leave the “+” as ordinary text between the chips. The DOM order matches the visual order, so the reading order is correct without parsing a shortcut string.',
    },
    {
      criterion: 'Contrast (WCAG 1.4.3)',
      implementation:
        'text-ink-2 on bg-field stays above 4.5:1 on all three brands in light and dark. The border-line-control edge reaches at least 3:1 against the fill so the chip silhouette stays visible, and the shadow-hairline ring is decorative; meaning never depends on either edge.',
    },
    {
      criterion: 'Text scaling (WCAG 1.4.4)',
      implementation:
        'Height (h-5), minimum width (min-w-5), and font size (text-xs) are rem-based, so the chip scales with the root font size instead of clipping at a fixed pixel size.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-kbd',
      description:
        'Stable chip class; a theme can change radius, border, fill, or typography in one place without touching call sites. When label is set, this class sits on the inner <kbd>; the outer root carries .kynthos-kbd-label.',
    },
    {
      hook: '.kynthos-kbd-label',
      description:
        'Stable root class on the role="img" wrapper, present only when label is set. Root-level theme selectors that must work in both branches should target both .kynthos-kbd and .kynthos-kbd-label, or the data-slot hooks.',
    },
    {
      hook: '[data-slot="kbd"]',
      description: 'Structural marker on the <kbd> element itself.',
    },
    {
      hook: '[data-slot="kbd-label"]',
      description:
        'Structural marker on the role="img" wrapper, rendered only when label is set; themes that style the named wrapper target this instead of the chip.',
    },
    {
      hook: 'border-line-control / bg-field / text-ink-2',
      description:
        'The default edge, fill, and text roles. A theme can repaint the chip by overriding .kynthos-kbd with other role utilities; the component itself never hardcodes a value.',
    },
    {
      hook: 'rounded-chip / shadow-hairline',
      description:
        'Radius and hairline ring are token utilities, so brand or density themes adjust them at the token layer and every chip follows.',
    },
  ],
  related: ['Button', 'Tooltip'],
};

export default doc;
