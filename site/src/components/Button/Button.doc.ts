import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'button',
  name: 'Button',
  title: 'Button',
  summary:
    'A control for one-off actions. Six visual variants share one set of size steps; loading keeps focus, disabled can explain why, and icon-only buttons require an accessible name.',
  category: 'controls',
  status: 'stable',
  batch: 1,
  props: [
    { name: 'variant', type: "'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'link'", defaultValue: "'primary'", description: 'Visual variant. Inputs and selects share the same vocabulary.' },
    { name: 'size', type: "'2xs' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'icon-*'", defaultValue: "'md'", description: 'Control height step; icon-* are square icon buttons and require aria-label or aria-labelledby.' },
    { name: 'isLoading', type: 'boolean', defaultValue: 'false', description: 'Loading: aria-busy + role=status, keeps focus, and blocks repeated clicks. Not the same as disabled.' },
    { name: 'disabled', type: 'boolean', defaultValue: 'false', description: 'Truly unavailable. Removed from the Tab order.' },
    { name: 'disabledMessage', type: 'string', defaultValue: '—', description: 'Why the button is disabled: shown as a title hint and referenced by aria-describedby, so screen readers announce it. A native disabled button leaves the Tab order, so keyboard users rely on the pointer title or nearby copy. asChild keeps only the title because Slot accepts a single child.' },
    { name: 'asChild', type: 'boolean', defaultValue: 'false', description: 'Use Radix Slot to merge styles onto a child element, such as a link. With disabled, the child gets aria-disabled, tabIndex -1, inert and capture-phase blocking instead of an invalid disabled attribute.' },
    { name: 'type', type: "'button' | 'submit' | 'reset'", defaultValue: "'button'", description: 'Native button type; defaults to button so it never submits a form by accident.' },
    { name: 'children', type: 'ReactNode', defaultValue: '—', description: 'Button content. Icons are passed by the caller and sized with size-*.' },
    { name: 'onClick', type: 'MouseEventHandler<HTMLButtonElement>', defaultValue: '—', description: 'Click handler; blocked while loading or when asChild is disabled.' },
  ],
  states: [
    { state: 'default', behavior: 'Fill, border, or text color follows the variant; height follows the size step.' },
    { state: 'hover', behavior: 'primary and danger swap to a dedicated hover fill (--kynthos-accent-hover / --kynthos-danger-hover) so text stays fully opaque; outline/ghost use --kynthos-hover, secondary uses --kynthos-line-strong as its next surface step. Disabled buttons do not react.' },
    { state: 'active', behavior: 'The whole button scales to 95%; the link variant does not scale.' },
    { state: 'focus-visible', behavior: '2px accent outline with a 2px offset; pointer clicks do not show it.' },
    { state: 'disabled', behavior: 'opacity-50, cursor-not-allowed, removed from Tab; the reason is exposed as a title and as an sr-only description referenced by aria-describedby. asChild keeps only the title and blocks activation with aria-disabled, tabIndex -1 and inert.' },
    { state: 'loading', behavior: 'aria-busy and a role=status announcement of “Loading”; focus stays and clicks are blocked. The spinner is absolutely centered and the label keeps its space, so the button width does not change.' },
    { state: 'readonly', behavior: 'Not applicable: buttons have no read-only state.' },
    { state: 'error', behavior: 'Not applicable: validation errors belong to Field, not the button.' },
    { state: 'empty', behavior: 'Not applicable.' },
    { state: 'prefers-reduced-motion', behavior: 'Global reduced-motion handling; the spinner keeps a 1s cycle so it still reads as active.' },
    { state: 'Keyboard', behavior: 'Enter / Space activate; icon-only and text buttons share the same focus order.' },
  ],
  a11y: [
    { criterion: 'Accessible name', implementation: 'Text buttons get it from children; icon-only buttons are type-checked to require aria-label or aria-labelledby.' },
    { criterion: 'Loading status (WCAG 4.1.3)', implementation: 'aria-busy="true" plus a hidden role="status" text “Loading”; focus is not taken.' },
    { criterion: 'Disabled semantics', implementation: 'Uses native disabled; opacity-50 marks it unavailable while the reason text stays readable to assistive technology through aria-describedby.' },
    { criterion: 'Contrast (WCAG 1.4.3)', implementation: 'Text on fills uses --on-<fill>, guaranteed at ≥4.5:1 at the token layer.' },
    { criterion: 'Visible focus (WCAG 2.4.7)', implementation: 'focus-visible outline uses --kynthos-accent with a 2px offset.' },
    { criterion: 'Keyboard operable (WCAG 2.1.1)', implementation: 'Native button; asChild links keep native keyboard behavior.' },
  ],
  theming: [
    { hook: '.kynthos-button', description: 'Stable root class; themes can target it with attribute selectors.' },
    { hook: 'data-variant', description: 'Reflects variant, e.g. [data-variant="danger"].' },
    { hook: 'data-size', description: 'Reflects size for per-size adjustments.' },
    { hook: 'data-loading', description: 'Loading hook, present with value true.' },
  ],
  related: ['InlineButton', 'Input'],
};

export default doc;
