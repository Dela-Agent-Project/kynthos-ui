import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'empty-state',
  name: 'EmptyState',
  title: 'Empty state',
  summary:
    'A centered placeholder for a content area with no data: an optional decorative icon, a required title rendered as a real heading, an optional description, and an optional action group. A compact mode fits inside tables and cards. It is not an error state (use Alert or ErrorText) and not a loading state (use Skeleton); it explains absence, not failure.',
  category: 'feedback',
  status: 'new',
  batch: 4,
  props: [
    {
      name: 'icon',
      type: 'LucideIcon | ReactNode',
      defaultValue: '—',
      description:
        'Optional decorative icon. A lucide component renders directly with aria-hidden, size-8 (size-6 when compact), text-ink-3 and strokeWidth 1.5; any other node is wrapped in an aria-hidden span so it still cannot become the only carrier of meaning.',
    },
    {
      name: 'title',
      type: 'ReactNode',
      defaultValue: '—',
      description:
        'Required primary message, rendered as the heading level chosen by headingLevel. Name the specific thing that is empty, e.g. “No results for ‘thesis outline’” rather than “No data”. This prop replaces the native title attribute inherited from div.',
    },
    {
      name: 'headingLevel',
      type: '1 | 2 | 3 | 4 | 5 | 6',
      defaultValue: '3',
      description:
        'HTML heading element for the title. Only the tag changes; the visual size stays text-sm font-medium. Choose the level that fits the surrounding document outline, since the default h3 is a semantic change from the earlier paragraph.',
    },
    {
      name: 'description',
      type: 'ReactNode',
      defaultValue: '—',
      description:
        'Optional supporting line, rendered as a paragraph in text-xs leading-relaxed text-ink-3. Explain why the area is empty or what the user can do next. When omitted, no paragraph is rendered and no gap is left behind.',
    },
    {
      name: 'actions',
      type: 'ReactNode',
      defaultValue: '—',
      description:
        'Optional group of next-step controls, wrapped in a centered flex row with gap-2 (a column when compact). Usually one primary Button and at most one secondary; every control must have an accessible name.',
    },
    {
      name: 'action',
      type: 'ReactNode',
      defaultValue: '—',
      description:
        'Single-action slot kept for compatibility. Ignored when actions is provided; new code should use actions.',
    },
    {
      name: 'isCompact',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Tightens the layout for use inside a table cell or a card: p-4 and gap-2 instead of p-8/gap-3, a size-6 icon, and actions stacked vertically. Sets data-compact.',
    },
    {
      name: 'className',
      type: 'string',
      defaultValue: '—',
      description:
        'Appended to the root class list with cn; use it for placement or a containing surface, not to redefine token colors. The component supplies padding and text-center.',
    },
    {
      name: '...rest',
      type: "Omit<React.ComponentProps<'div'>, 'title'>",
      defaultValue: '—',
      description:
        'Other native div attributes pass to the root, e.g. id, aria-*, data-testid. title is omitted from the native attributes because the prop of that name is the visible message; the root therefore has no native title tooltip.',
    },
  ],
  states: [
    {
      state: 'default',
      behavior:
        'Icon (optional), title heading, description (optional) and actions (optional) stack in a centered column with gap-3 and p-8. min-w-0 keeps the column inside its container, and title/description use wrap-anywhere plus max-w-full so file names, URLs and IDs without spaces break instead of forcing horizontal overflow.',
    },
    {
      state: 'compact',
      behavior:
        'gap-2 and p-4 with a size-6 icon; the action group stacks vertically. Useful inside Table’s empty row or a dense Card.',
    },
    {
      state: 'hover / active',
      behavior:
        'Not applicable: the container and its text never react to the pointer. Action controls bring their own hover and active styling.',
    },
    {
      state: 'focus-visible',
      behavior:
        'Not applicable at the root: the container is never focusable. Buttons rendered in actions keep the shared 2px accent focus outline.',
    },
    {
      state: 'disabled',
      behavior:
        'Not applicable: the container has no disabled concept. Disable individual action buttons instead; Button accepts disabledMessage to explain why an action is unavailable.',
    },
    {
      state: 'loading',
      behavior:
        'Not applicable: while data is still loading, render Skeleton in the same area. Showing an empty state before the request settles tells users “no data” prematurely.',
    },
    {
      state: 'readonly',
      behavior: 'Not applicable: there is no input, selection, or editable content in the container.',
    },
    {
      state: 'error',
      behavior:
        'Not applicable: an empty state explains the absence of data, not a failure. Failed requests belong to Alert or ErrorText with role=alert and danger tokens.',
    },
    {
      state: 'empty',
      behavior:
        'This component is the empty state itself: a list, search result set, or inbox with zero items. When items exist, stop rendering it; do not keep it mounted alongside content.',
    },
    {
      state: 'prefers-reduced-motion',
      behavior: 'Not applicable: there is no animation or transition.',
    },
    {
      state: 'Keyboard',
      behavior:
        'Not applicable at the root: it never enters the Tab order and adds no key handling. Buttons or links inside actions are reachable with Tab and activated natively; give every action an accessible name.',
    },
  ],
  a11y: [
    {
      criterion: 'Heading semantics (WCAG 1.3.1 / 2.4.6)',
      implementation:
        'title renders as a real h1–h6 selected by headingLevel, so screen reader users can navigate to the message through the heading list. Choose a level consistent with the surrounding outline; the visual size stays constant.',
    },
    {
      criterion: 'Decorative icon (WCAG 1.1.1)',
      implementation:
        'Lucide components render with aria-hidden="true"; arbitrary nodes are wrapped in an aria-hidden span. Title and description remain the whole message, and the icon never carries meaning alone.',
    },
    {
      criterion: 'Accessible names for actions (WCAG 4.1.2 / 2.4.4)',
      implementation:
        'EmptyState does not derive names for its children. Buttons in actions must keep visible text, or use aria-label when icon-only.',
    },
    {
      criterion: 'Error vs. empty wording (WCAG 3.3.1)',
      implementation:
        'EmptyState describes a state with zero items and never reports a failure. Errors must identify what went wrong through Alert or ErrorText.',
    },
    {
      criterion: 'Contrast (WCAG 1.4.3)',
      implementation:
        'The title uses text-ink and the description text-ink-3 on the page or surface; both pairs are checked at the token layer for at least 4.5:1 in light and dark. The icon uses text-ink-3 rather than a dimmer decorative color.',
    },
    {
      criterion: 'Text scaling (WCAG 1.4.4)',
      implementation:
        'Font sizes use rem steps (text-sm, text-xs) and spacing uses Tailwind steps, so browser font scaling grows the text and the box together instead of clipping.',
    },
    {
      criterion: 'Visible focus (WCAG 2.4.7)',
      implementation:
        'The container never takes focus. Interactive children in actions follow the global focus-visible rule.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-empty-state',
      description: 'Stable root class; a theme can change alignment, spacing, or max width for every empty state at once.',
    },
    {
      hook: '[data-slot="empty-state"] / [data-compact]',
      description: 'Root hooks; data-compact is present for the compact layout.',
    },
    {
      hook: '[data-slot="empty-state-title"]',
      description: 'The heading element; themes can adjust typography without touching the chosen level.',
    },
    {
      hook: '[data-slot="empty-state-icon"]',
      description: 'Wrapper for arbitrary icon nodes; lucide icons render as a direct svg instead.',
    },
  ],
  related: ['alert', 'error-text', 'skeleton', 'button', 'table'],
};

export default doc;
