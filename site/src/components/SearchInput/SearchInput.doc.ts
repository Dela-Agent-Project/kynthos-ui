import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'search-input',
  name: 'SearchInput',
  title: 'Search input',
  summary:
    'A single-line search field: an Input with a decorative magnifier and type="search" by default. It inherits Input’s variants and size steps, sends every native and ARIA prop to the real <input>, and forwards Field’s label, hint, error, and required wiring to that same element. It deliberately has no clear button.',
  category: 'forms',
  status: 'new',
  batch: 6,
  props: [
    {
      name: 'variant',
      type: "'outline' | 'ghost'",
      defaultValue: "'outline'",
      description:
        'Input variant. outline is the field surface with a control border; ghost drops the border and reveals a surface on hover. Reflected as data-variant on the root and on the input.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      defaultValue: "'md'",
      description:
        'Input height step: 28/32/40px. The left inset is 32px at every step, and the 14px icon starts at 10px, so the icon never touches the text at any size. Reflected as data-size on the root and on the input.',
    },
    {
      name: 'type',
      type: 'HTMLInputTypeAttribute',
      defaultValue: "'search'",
      description:
        'Native input type. It defaults to search; an explicitly passed type wins, for example type="text" when a page must not expose the searchbox role.',
    },
    {
      name: 'className',
      type: 'string',
      defaultValue: '—',
      description:
        'Goes to the outer wrapper only: use it for width and layout, such as w-full max-w-sm. It never reaches the input, so it cannot collide with the field’s own chrome.',
    },
    {
      name: 'inputClassName',
      type: 'string',
      defaultValue: '—',
      description:
        'Goes to the real input, merged after Input’s own classes. Use it only when the input needs a style override; the default left padding is pl-8, which this prop can replace.',
    },
    {
      name: 'placeholder',
      type: 'string',
      defaultValue: '—',
      description:
        'Empty-state hint in ink-3. It does not replace a label: give the field an accessible name with aria-label, aria-labelledby, or a Field label.',
    },
    {
      name: 'value / defaultValue / onChange',
      type: 'string | number / string | number / ChangeEventHandler',
      defaultValue: '—',
      description:
        'Native input value control, passed straight through. The component keeps no state of its own, so controlled and uncontrolled use behave exactly like Input.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Native disabled: opacity 50, not-allowed cursor, no typing, and removed from the Tab order.',
    },
    {
      name: 'readOnly',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Native read-only: full opacity with an inset surface; the text stays selectable and the value is still submitted.',
    },
    {
      name: 'aria-label / aria-labelledby / aria-describedby / aria-required',
      type: 'ARIA attributes',
      defaultValue: '—',
      description:
        'All land on the real input. Field overwrites or merges ids, aria-labelledby, aria-describedby, and aria-required through cloneElement, which is why they must not stop at the wrapper.',
    },
    {
      name: 'aria-invalid',
      type: 'boolean | "false" | "true" | "grammar" | "spelling"',
      defaultValue: '—',
      description:
        'Error semantics on the input. When true the border becomes danger-ink and gains the invalid shadow; visible error text still has to be rendered, usually by Field.',
    },
    {
      name: 'name / id / autoComplete / inputMode / ref',
      type: 'Native input attributes',
      defaultValue: '—',
      description:
        'Every remaining native input prop passes through unchanged, including refs to the input element. The wrapper is not a form control and never receives form attributes.',
    },
  ],
  states: [
    {
      state: 'default',
      behavior:
        'A relative block root containing the input and a 14px magnifier pinned at 10px from the left, vertically centered with pointer-events-none. The input keeps Input’s outline surface, control border, and 28/32/40px height; text starts after the 32px left inset.',
    },
    {
      state: 'hover',
      behavior:
        'The input follows Input: an outline field strengthens its border from line-control to ink-3, while ghost reveals the hover surface without a border. The decorative icon does not change and never intercepts the pointer.',
    },
    {
      state: 'active',
      behavior:
        'No extra pressed paint. The native caret and text selection are the feedback; the icon stays decorative.',
    },
    {
      state: 'focus-visible',
      behavior:
        'Focus draws Input’s 2px accent outline with a 2px offset around the full field, including the icon inset. Text inputs follow the browser’s focus-visible heuristic, and current Chromium also shows the outline after a pointer click; the caret and selection are additional cues, not a replacement for the ring.',
    },
    {
      state: 'disabled',
      behavior:
        'Native disabled on the input: opacity 50, not-allowed cursor, no typing, and no Tab stop. The wrapper marks itself data-disabled and dims the decorative icon to the same 50%, because the icon is a sibling of the input rather than a child; the icon never gets pointer or focus behavior of its own.',
    },
    {
      state: 'loading',
      behavior:
        'Not applicable: a search field owns no async work. Show a result count or a busy region outside the field, and keep the input editable unless the whole panel is unavailable.',
    },
    {
      state: 'readonly',
      behavior:
        'Native read-only: the value stays crisp on an inset surface, can be selected and copied, and is still submitted. This is the right state for a locked query the user must not edit.',
    },
    {
      state: 'error',
      behavior:
        'aria-invalid on the input switches the border to danger-ink and adds the invalid shadow; hover keeps the error border. Field supplies the error text, writes its id into aria-describedby, and announces it with role=alert. Color is never the only signal.',
    },
    {
      state: 'empty',
      behavior:
        'An empty value is a normal empty input; the placeholder (ink-3) carries the hint. There is no separate empty structure and no clear button in v1: if a page needs one, compose a controlled input and a Button beside or inside it rather than adding hidden behavior here.',
    },
    {
      state: 'prefers-reduced-motion',
      behavior:
        'The kynthos base layer drops transition durations to 0.01ms, so the border and surface changes are instant. Nothing else moves.',
    },
    {
      state: 'Keyboard',
      behavior:
        'A native input: typing and IME composition, caret movement, selection, Tab, and Enter submission work as in the browser. The magnifier is not focusable and cannot steal a Tab stop.',
    },
  ],
  a11y: [
    {
      criterion: 'Accessible name (WCAG 4.1.2)',
      implementation:
        'The component invents no name: supply aria-label, aria-labelledby, or a Field label. Field writes htmlFor to the input id and injects aria-labelledby, so both the visible label and the accessible name point at the same input. The magnifier is aria-hidden and never joins the name.',
    },
    {
      criterion: 'Decorative icon',
      implementation:
        'The Search icon is aria-hidden with pointer-events-none, so it is skipped by assistive technology and never becomes a pointer target that blocks the field.',
    },
    {
      criterion: 'Field wiring (WCAG 1.3.1, 3.3.1)',
      implementation:
        'Because every non-className prop lands on the input, Field’s cloneElement injection reaches it: id, aria-describedby, aria-invalid, aria-labelledby, and aria-required are all applied to the real <input>, and hint/error ids are merged rather than dropped at the wrapper.',
    },
    {
      criterion: 'Error semantics (WCAG 3.3.1)',
      implementation:
        'Native aria-invalid is passed through and styled with the danger border plus invalid shadow; Field provides the visible error text with role=alert and adds its id to aria-describedby.',
    },
    {
      criterion: 'Disabled and read-only semantics',
      implementation:
        'Disabled uses the native attribute, so the field leaves the Tab order and is announced unavailable. Read-only uses native readOnly: the value stays readable, selectable, and submittable.',
    },
    {
      criterion: 'Visible focus (WCAG 2.4.7)',
      implementation:
        'focus-visible draws Input’s 2px accent outline with a 2px offset around the whole field, not a color change alone.',
    },
    {
      criterion: 'Contrast (WCAG 1.4.3)',
      implementation:
        'Text uses ink, placeholders and the icon use ink-3, and the error border uses danger-ink. These are the same token roles Input uses for its 4.5:1 text floor and control-boundary contract; no separate measured ratio is claimed for this wrapper.',
    },
    {
      criterion: 'Keyboard operable (WCAG 2.1.1)',
      implementation:
        'A native input; Tab order, text editing, and Enter submission come from the browser. Nothing in the wrapper adds a stop or intercepts keys.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-search-input',
      description:
        'Stable class on the outer wrapper. Width and layout overrides normally go through className, which merges here.',
    },
    {
      hook: 'data-variant / data-size on the root',
      description:
        'Mirror the Input variant and size on the wrapper, for example to adjust the icon position per size.',
    },
    {
      hook: 'data-disabled on the root',
      description:
        'Present while the caller disables the input. The wrapper uses it to dim the decorative icon in step with the disabled input.',
    },
    {
      hook: '[data-slot="search-input"]',
      description:
        'Structural marker on the wrapper. The inner control keeps [data-slot="input"] and .kynthos-input.',
    },
    {
      hook: '.kynthos-input',
      description:
        'The real input is still an Input, so existing Input theme rules apply. Use inputClassName for one-off input overrides instead of styling the wrapper.',
    },
    {
      hook: '[aria-invalid="true"] on the input',
      description:
        'Error hook driven by the native attribute; the default style maps it to the danger border and invalid shadow.',
    },
    {
      hook: 'inputClassName',
      description:
        'Not a theme hook but the supported escape hatch for per-instance overrides of the input, merged after the component classes.',
    },
  ],
  related: ['Input', 'Field', 'Button'],
};

export default doc;
