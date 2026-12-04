import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'file-icon',
  name: 'FileIcon',
  title: 'File icon',
  summary:
    'A decorative 14px file glyph chosen from the last extension of a path: images get FileImage, code and configuration files get FileCode2, everything else gets FileText. It never renders the file name itself; the caller shows that as text next to the icon.',
  category: 'display',
  status: 'new',
  batch: 7,
  props: [
    {
      name: 'path',
      type: 'string',
      defaultValue: '—',
      description:
        'Required path or file name. Only the last segment is inspected, and both / and Windows \\ separators are accepted. The extension is compared case-insensitively: png/jpg/jpeg/gif/webp/svg map to image; ts/tsx/js/jsx/mjs/cjs/py/ipynb/c/h/cpp/java/cs/go/rs/rb/php/swift/kt/sh/bat/ps1/sql/html/css/scss/vue/svelte/json/jsonc/yml/yaml/toml/xml map to code; every other extension, no extension, a dotfile such as .gitignore, and an empty string map to text. The path is consumed by the component and is not written to the DOM.',
    },
    {
      name: 'className',
      type: 'string',
      defaultValue: '—',
      description:
        'Appended to the root class list with cn. Use it for size or color overrides (size-4, text-ink-2); tailwind-merge replaces the default size-3.5 and text-ink-3 instead of stacking them. Placement and spacing belong on a wrapper, because the svg is shrink-0.',
    },
    {
      name: '...rest',
      type: "React.ComponentProps<typeof FileText>",
      defaultValue: '—',
      description:
        'Native lucide/svg props pass through: strokeWidth, absoluteStrokeWidth, the numeric size prop, role, aria-*, and data-*. The numeric size prop is forwarded as an SVG attribute, but the default size-3.5 class controls the rendered size; use className (for example size-4) when the visual size should change. aria-hidden defaults to true but can be overridden. There is no label prop; a meaningful standalone icon needs a real text alternative from the caller, not a new prop.',
    },
  ],
  states: [
    {
      state: 'default',
      behavior:
        'Renders the chosen lucide svg at size-3.5 (14px), shrink-0, text-ink-3, with the stable class kynthos-file-icon and data-file-kind set to image, code, or text. The glyph is aria-hidden="true" so it stays out of the accessibility tree.',
    },
    {
      state: 'hover',
      behavior:
        'Not applicable: FileIcon has no hover style. File rows that react to the pointer should put hover feedback on the row (background or underline) and leave the icon stable.',
    },
    {
      state: 'active',
      behavior:
        'Not applicable: the icon cannot be pressed. A clickable row owns its pressed feedback through its own control.',
    },
    {
      state: 'focus-visible',
      behavior:
        'Not applicable: the svg is never focusable. If the icon sits inside a link or button, that control shows the shared 2px accent focus outline.',
    },
    {
      state: 'disabled',
      behavior:
        'Not applicable: there is no disabled concept. Dim the whole row or control instead; do not rely on a color alone to communicate that a file is unavailable.',
    },
    {
      state: 'loading',
      behavior:
        'Not applicable: a file that is still loading should be represented by Skeleton rows rather than by swapping the icon. The kind is only known once the path exists.',
    },
    {
      state: 'readonly',
      behavior:
        'Not applicable: the icon has no input or editable state.',
    },
    {
      state: 'error',
      behavior:
        'Not applicable: file kind is shown by shape, not by error color, and a failed file renders the same glyph. Report failures through ErrorText or Alert; do not recolor the icon to danger.',
    },
    {
      state: 'empty',
      behavior:
        'An empty path, a path with no last segment, or a last segment with no usable extension renders FileText with data-file-kind="text", keeping the same 14px box. Uppercase extensions are lowercased first and map normally; unknown extensions fall back to text rather than disappearing.',
    },
    {
      state: 'prefers-reduced-motion',
      behavior:
        'Not applicable: the icon is static and has no transition or animation, so there is nothing to reduce.',
    },
    {
      state: 'Keyboard',
      behavior:
        'Not applicable: the icon never enters the Tab order and handles no keys. Keyboard access belongs to the surrounding link or button.',
    },
  ],
  a11y: [
    {
      criterion: 'Decorative by default (WCAG 1.1.1)',
      implementation:
        'Renders aria-hidden="true", so screen readers skip the glyph. This is the correct default because the file name is visible text beside it; the icon adds no information the name does not already carry.',
    },
    {
      criterion: 'Meaningful override (WCAG 4.1.2)',
      implementation:
        'aria-hidden can be overridden through native props, but removing it is not enough to name the icon: an svg without role="img" and a real name is announced inconsistently. If an icon must stand alone, pass role="img" together with aria-label and keep the surrounding file name available as text; there is no label prop to make this the easy path.',
    },
    {
      criterion: 'File name as text (WCAG 1.3.1 / 2.4.4)',
      implementation:
        'The component never renders file names, so the caller must show the name as text next to the icon. A list of icons alone is not a file list: the extension text is what tells users which file is which.',
    },
    {
      criterion: 'Kind is not color-only (WCAG 1.4.1)',
      implementation:
        'Image, code, and text use three different lucide outlines with the same text-ink-3 color. File type is carried by shape and by the visible extension, so color vision differences do not change the meaning.',
    },
    {
      criterion: 'Contrast (WCAG 1.4.11)',
      implementation:
        'text-ink-3 is verified against page and surface backgrounds at 4.5:1 or higher in both themes, above the 3:1 non-text minimum, so the glyph stays visible when a row is scanned quickly.',
    },
    {
      criterion: 'No focus target (WCAG 2.4.7)',
      implementation:
        'The svg has no tabIndex and adds no key handling; focus stays on the real control in the row.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-file-icon',
      description:
        'Stable root class on the svg; a theme can change stroke width, default size, or color for every file icon at once.',
    },
    {
      hook: '[data-file-kind="image" | "code" | "text"]',
      description:
        'Reflects the resolved kind, not the raw extension. Themes can give code or image files a distinct tint without reimplementing the extension tables.',
    },
    {
      hook: '[data-slot="file-icon"]',
      description:
        'Root data-slot; together with kynthos-file-icon it anchors theme selectors and test queries.',
    },
  ],
  related: ['Card', 'EmptyState'],
};

export default doc;
