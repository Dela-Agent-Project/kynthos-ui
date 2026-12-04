import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'tabs',
  name: 'Tabs',
  title: 'Tabs',
  summary:
    'A tab strip for switching between related views in place. It follows the WAI-ARIA tabs pattern: arrow keys move focus and activate, Home and End jump to the ends, and disabled tabs are skipped.',
  category: 'controls',
  status: 'new',
  batch: 13,
  props: [
    {
      name: 'value',
      type: 'string',
      defaultValue: '—',
      description: 'The selected tab value, controlled. It must match one Tab value for a tab stop to exist.',
    },
    {
      name: 'onValueChange',
      type: '(value: string) => void',
      defaultValue: '—',
      description: 'Called on click, on Enter/Space and on automatic activation from arrow keys.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      defaultValue: "'md'",
      description: 'Tab height 28/32/40px and label size, shared with the other controls.',
    },
    {
      name: 'layout',
      type: "'hug' | 'fill'",
      defaultValue: "'hug'",
      description:
        'hug lets every tab size to its content and the strip scroll horizontally; fill makes tabs share the width equally.',
    },
    {
      name: 'hasDivider',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Draws a line under the strip; the selected indicator bar sits on top of it.',
    },
    {
      name: 'aria-label / aria-labelledby',
      type: 'string',
      defaultValue: '—',
      description: 'Names the tablist. Pass one of them: a tablist without a name is hard to find in a screen reader.',
    },
    {
      name: 'Tab: value / label',
      type: 'string',
      defaultValue: '—',
      description: 'Required identity and visible text of a tab. label doubles as the aria-label when isLabelHidden.',
    },
    {
      name: 'Tab: panelId',
      type: 'string',
      defaultValue: '—',
      description: 'Id of the panel the tab controls, wired as aria-controls. Put the same id on the tabpanel element.',
    },
    {
      name: 'Tab: icon / selectedIcon / endContent',
      type: 'ReactNode',
      defaultValue: '—',
      description:
        'Decorative slots: selectedIcon falls back to icon; endContent holds non-interactive trailing content such as a count.',
    },
    {
      name: 'Tab: isLabelHidden / isDisabled',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'isLabelHidden keeps only the icon visible and uses label as the accessible name. Disabled tabs leave the tab order and are skipped by arrow keys.',
    },
    {
      name: 'Tab: href / id / className / onClick',
      type: 'string / string / string / MouseEventHandler',
      defaultValue: '—',
      description:
        'href renders the tab as an anchor with role="tab" and does not prevent navigation. onClick runs before the internal selection report.',
    },
  ],
  states: [
    { state: 'default', behavior: 'Ink-3 label on the page surface; the strip sits flush with the content above.' },
    { state: 'hover', behavior: 'Hover surface behind the tab and ink label.' },
    {
      state: 'focus-visible',
      behavior:
        'A 2px accent outline drawn inset by 2px, so the hug strip’s horizontal scroll container never clips it.',
    },
    { state: 'selected', behavior: 'Ink label on the hover surface plus a 2px accent indicator bar at the bottom edge.' },
    { state: 'disabled', behavior: '50% opacity, no hover surface, removed from the tab order and skipped by arrow keys.' },
    { state: 'overflow', behavior: 'hug strips scroll horizontally; the selected tab is scrolled back into view when value changes. The focus ring is inset so the scroll container cannot clip it.' },
    { state: 'reduced motion', behavior: 'Color transitions collapse; no essential motion is lost.' },
  ],
  a11y: [
    {
      criterion: 'Tabs pattern (WCAG 4.1.2)',
      implementation:
        'The strip is role="tablist" with aria-orientation; each tab is role="tab" with aria-selected and, when panelId is set, aria-controls. The panel is the caller\'s role="tabpanel".',
    },
    {
      criterion: 'Keyboard (WCAG 2.1.1)',
      implementation:
        'Left/Right move between enabled tabs and activate the focused one, Home/End jump to the first/last enabled tab, and the ends wrap. Tab enters the selected tab (roving tab index) and leaves the strip.',
    },
    {
      criterion: 'Names (WCAG 1.3.1)',
      implementation:
        'The strip takes aria-label or aria-labelledby. Icon-only tabs keep the label as aria-label; icon and endContent are decorative.',
    },
    {
      criterion: 'Contrast (WCAG 1.4.3, 1.4.11)',
      implementation:
        'Labels use ink or ink-3 tokens; the selected indicator uses accent, which meets the 3:1 non-text floor on every brand.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-tabs / .kynthos-tab / .kynthos-tab-indicator',
      description:
        'Stable class names; data-size, data-layout on the strip, data-selected and data-disabled on each tab.',
    },
  ],
  related: ['segmented-control', 'breadcrumbs', 'pagination'],
};

export default doc;
