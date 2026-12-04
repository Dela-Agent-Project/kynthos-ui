import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'icon',
  name: 'Icon',
  title: 'Icon',
  summary:
    'A controlled wrapper around a Lucide icon component: four size steps, semantic token colors, and one rule for accessibility. Decorative icons are hidden from assistive technology; label turns the icon into a named image.',
  category: 'display',
  status: 'new',
  batch: 8,
  props: [
    {
      name: 'icon',
      type: 'LucideIcon',
      defaultValue: '—',
      description:
        'The icon component itself, e.g. Search from lucide-react. Passing a component instead of a string keeps the bundle tree-shakeable.',
    },
    {
      name: 'size',
      type: "'xsm' | 'sm' | 'md' | 'lg'",
      defaultValue: "'md'",
      description: '12, 16, 20, or 24px square. The wrapper sets both width and height through one utility.',
    },
    {
      name: 'color',
      type: "'primary' | 'secondary' | 'tertiary' | 'disabled' | 'accent' | 'info' | 'success' | 'error' | 'warning' | 'inherit'",
      defaultValue: "'inherit'",
      description:
        'Semantic token color. ink, ink-2 and ink-3 cover neutral text; accent/success/error/warning use their -ink role; inherit keeps currentColor.',
    },
    {
      name: 'label',
      type: 'string',
      defaultValue: '—',
      description:
        'Accessible name. When present the icon becomes role="img" with aria-label; when absent it is aria-hidden, which is correct for icons beside visible text.',
    },
    {
      name: 'className',
      type: 'string',
      defaultValue: '—',
      description: 'Merged last with cn. Use size utilities only when the built-in steps are too coarse.',
    },
    {
      name: '...rest',
      type: 'SVGProps<SVGSVGElement>',
      defaultValue: '—',
      description: 'Native SVG attributes pass through, e.g. strokeWidth, data-testid, onClick.',
    },
  ],
  states: [
    {
      state: 'default',
      behavior: 'A square SVG colored from currentColor unless a semantic color is set. No background or border of its own.',
    },
    {
      state: 'hover',
      behavior: 'Not applicable by itself: hover styling belongs to the interactive parent (button or link), which the icon inherits.',
    },
    { state: 'active', behavior: 'Not applicable: the icon is not a control.' },
    {
      state: 'focus-visible',
      behavior: 'Not applicable: the icon is not focusable. The parent button or link owns the focus ring.',
    },
    {
      state: 'disabled',
      behavior: 'color="disabled" gives the ink-3 color at 50% opacity; the parent control still owns disabled semantics.',
    },
    { state: 'loading', behavior: 'Not applicable: use the Spinner component for a busy indicator.' },
    { state: 'readonly', behavior: 'Not applicable: no input behavior.' },
    { state: 'error', behavior: 'color="error" is a visual state only; the error message carries the semantics.' },
    {
      state: 'empty',
      behavior: 'Not applicable: an icon always paints a glyph. Omit the component when no icon is needed.',
    },
  ],
  a11y: [
    {
      criterion: 'Decorative images (WCAG 1.1.1)',
      implementation:
        'Without label the SVG is aria-hidden and has no role, so it is skipped by screen readers; the adjacent text carries the meaning.',
    },
    {
      criterion: 'Non-text content (WCAG 1.1.1)',
      implementation:
        'A standalone icon must have label. The wrapper then sets role="img" and aria-label, giving the graphic a name.',
    },
    {
      criterion: 'Contrast (WCAG 1.4.11)',
      implementation:
        'Semantic colors resolve to -ink roles already checked at 4.5:1 against page surfaces; decorative icons beside text are exempt from the 3:1 control rule.',
    },
    {
      criterion: 'Target size (WCAG 2.5.8)',
      implementation:
        'The icon is not a target. Icon-only buttons use a control-sized button wrapper (at least 24px) so the hit area is larger than the glyph.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-icon / [data-size] / [data-color]',
      description: 'Stable class and reflected visual props; a theme can retarget size or color by attribute.',
    },
    {
      hook: 'currentColor',
      description: 'color="inherit" keeps the icon aligned with the surrounding text color, including hover and disabled states.',
    },
  ],
  related: ['button', 'spinner'],
};

export default doc;
