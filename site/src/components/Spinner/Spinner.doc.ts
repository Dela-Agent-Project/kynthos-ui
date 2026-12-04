import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'spinner',
  name: 'Spinner',
  title: 'Spinner',
  summary:
    'A rotating SVG ring that signals work of unknown duration. It is decorative by default—aria-hidden, with the surrounding page owning the loading message—and becomes a polite role="status" announcement when you pass label. Its accent tone sits over a track on page surfaces; its inherit tone follows the surrounding foreground inside filled buttons. It never reports a percentage: use ProgressBar when a known total exists, and Skeleton when the shape of the incoming content is known.',
  category: 'feedback',
  status: 'new',
  batch: 5,
  props: [
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      defaultValue: "'md'",
      description:
        'Ring diameter: sm = 16px (size-4), md = 20px (size-5), lg = 24px (size-6). The SVG fills the box and the stroke scales with it, so the ring keeps the same proportions at every size. Reflected as data-size.',
    },
    {
      name: 'tone',
      type: "'accent' | 'inherit'",
      defaultValue: "'accent'",
      description:
        'Arc color. accent draws the accent ring over a line-control track and suits page and surface backgrounds. inherit uses currentColor and omits the track, so the ring stays visible inside filled buttons (primary, danger) where neither accent nor line-control can contrast with the fill. Reflected as data-tone.',
    },
    {
      name: 'label',
      type: 'string',
      defaultValue: '—',
      description:
        'Announcement text. When set, the root becomes role="status" (an implicit polite live region), aria-hidden is removed, and the text renders visually hidden (sr-only) inside it. Write what is loading, such as “Loading your timetable”, not a bare “Loading” when the task has a name. A blank or whitespace-only string is ignored and the spinner stays decorative. To keep a composed spinner silent, omit label—there is no announcement prop to turn on and off.',
    },
    {
      name: 'className',
      type: 'string',
      defaultValue: '—',
      description:
        'Merged after the base classes with cn. Use it for margins, or to replace the box with a size-* utility when neither of the three sizes fits. Do not set raw colors. Passing animate-none freezes the ring into the same static state that reduced motion shows; the component itself never needs that in production.',
    },
    {
      name: 'aria-hidden',
      type: "'true'",
      defaultValue: "'true'",
      description:
        'Fixed while decorative: applied after the props spread, so a stray aria-hidden={false} cannot expose an unnamed graphic. In announced mode (label set) the attribute is removed entirely, even if the caller passed one—label is the only switch between the two modes.',
    },
    {
      name: 'children',
      type: 'never',
      defaultValue: '—',
      description:
        'Not supported: children is omitted from the prop type. A spinner has no content of its own; put the visible text beside it in the layout, or pass label for the screen-reader announcement.',
    },
    {
      name: '...rest',
      type: "Omit<React.ComponentProps<'span'>, 'children'>",
      defaultValue: '—',
      description:
        'Other native span attributes (id, data-*, style, aria-describedby) pass to the root. The component adds no focusability and no key handling—do not pass tabIndex. data-slot, data-size, and data-tone are component-owned; in announced mode role="status" wins over a transmitted role, and aria-hidden is removed.',
    },
  ],
  states: [
    {
      state: 'default',
      behavior:
        'A 20px accent-colored ring (md) with a line-control track underneath, rotating via animate-spin. The track keeps the full circle readable, so the ring never looks like a broken arc. Decorative: aria-hidden and no accessible name.',
    },
    {
      state: 'inherit',
      behavior:
        'tone="inherit" draws the same 270° arc in currentColor and omits the track. Use it inside filled controls whose foreground color is already guaranteed against the fill, such as a primary Button: the arc follows text-on-accent instead of disappearing into the accent background. The shape, rotation, and sizes are unchanged; only the paint and the optional track differ.',
    },
    {
      state: 'announced',
      behavior:
        'Passing label turns the root into role="status" with an sr-only copy of the text. It is meant for a standalone wait (a page or panel that is still loading), not for every row of a list and not inside a button that already announces its own busy state. Keep the spinner mounted while work runs; mount it before starting the request when you can, so the live region exists before the text appears.',
    },
    {
      state: 'sm / lg',
      behavior:
        'sm (16px) fits inline controls and dense rows; lg (24px) suits page-level waits. The stroke scales proportionally, so the ring stays legible at every size. Sizes are not a stand-in for a progress value.',
    },
    {
      state: 'hover',
      behavior:
        'Not applicable: the spinner is display-only. It has no pointer styles and never shows a tooltip; hovering it must not change its appearance.',
    },
    {
      state: 'active',
      behavior: 'Not applicable: it cannot be pressed, dragged, or toggled.',
    },
    {
      state: 'focus-visible',
      behavior:
        'Not applicable: the root is not focusable. Loading must never steal focus; compose the spinner beside the control instead of replacing it, and leave focus wherever the user put it.',
    },
    {
      state: 'disabled',
      behavior:
        'Not applicable: there is no disabled prop. A spinner that should not be seen is simply not rendered; a disabled control that is also loading keeps disabled on the control and renders a decorative spinner inside it.',
    },
    {
      state: 'loading',
      behavior:
        'This is the loading state itself. The component reports “work in progress” and nothing more: no value, no percentage, no completion. The surrounding control or page owns aria-busy and the result or error message. Stop rendering it when the work ends; do not leave it running under an error.',
    },
    { state: 'readonly', behavior: 'Not applicable: no value or input behavior.' },
    {
      state: 'error',
      behavior:
        'Not applicable: a failure is not a spinner state. Remove the spinner and show a real message with a retry action (Alert or ErrorText beside the control).',
    },
    {
      state: 'empty',
      behavior:
        'Not applicable: an empty result is not loading. Render the empty state once the request finishes with no items.',
    },
    {
      state: 'prefers-reduced-motion',
      behavior:
        'motion-reduce:animate-none removes the rotation. The ring stays visible as a static 270° arc—over a line-control track in accent tone, or on its own in inherit tone—a deliberate loading-ring shape, not a randomly frozen fragment—and the label, when present, is still announced. Motion is never the only signal.',
    },
    {
      state: 'Keyboard',
      behavior:
        'Not applicable: nothing to focus and no key handling. The root never enters the Tab order, so a spinner appearing or disappearing cannot move the user’s focus.',
    },
  ],
  a11y: [
    {
      criterion: 'Decorative by default (WCAG 1.1.1 / 4.1.2)',
      implementation:
        'Without label the root is aria-hidden="true", applied after the props spread so it cannot be flipped accidentally, and the inner SVG is aria-hidden as well. Screen readers never meet an unnamed graphic. The loading message belongs to the surrounding page or control.',
    },
    {
      criterion: 'Standalone announcement (WCAG 4.1.3)',
      implementation:
        'With label the root is role="status" and contains an sr-only copy of the text, so assistive technology announces it as a polite status message. role="status" is a live region: mount it before the work starts when possible, or keep one persistent status region on the page and change its text. A spinner mounted with its text at the same instant as the request starts is not reliably announced by every screen reader.',
    },
    {
      criterion: 'Not a numeric progress indicator (WCAG 1.3.1 / 4.1.2)',
      implementation:
        'The spinner carries no aria-valuenow, aria-valuemin, or aria-valuemax and no role="progressbar". It states an unknown duration; using it where a percentage exists would misrepresent the state. Use ProgressBar for determinate and indeterminate measurable tasks.',
    },
    {
      criterion: 'Reduced motion (WCAG 2.3.3)',
      implementation:
        'motion-reduce:animate-none stops the rotation. The static ring keeps its shape—a fixed 270° arc, with the line-control track in accent tone and without it in inherit tone—so it still reads as a loading indicator rather than a broken circle, and the announced label is unaffected. Nothing about completion depends on the animation stopping or continuing.',
    },
    {
      criterion: 'Non-text contrast (WCAG 1.4.11)',
      implementation:
        'In the default tone the arc uses the accent strong fill, which reaches at least 3:1 against the surface in every brand and theme (the same floor ProgressBar fills are tested against), and the line-control track keeps the full ring visible. Inherit tone does not invent a color: the arc takes the surrounding foreground, which on a filled Button is on-accent and already held at 4.5:1 against the fill; the track is omitted because no single track color can contrast with every fill. A spinner is never the only loading signal—the control or page owns the visible message.',
    },
    {
      criterion: 'Color is not the only signal (WCAG 1.4.1)',
      implementation:
        'The ring shape and, where needed, the visible text beside it carry the loading meaning; accent is the only color role used and never encodes success, failure, or completion. Pair a finished or failed request with its own visible message.',
    },
    {
      criterion: 'No keyboard interaction (WCAG 2.1.1 / 2.4.3)',
      implementation:
        'The root is a plain span with no tabindex and no handlers. It never traps focus and adds no stop to the Tab order; when it is removed, focus stays where the user left it.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-spinner',
      description:
        'Stable root class; a theme can change alignment, add a shadow, or replace the animation for every spinner at once. Retime the rotation through --kynthos-duration-spin, not with a bespoke duration on this class.',
    },
    {
      hook: 'data-size',
      description: 'Reflects size: sm, md, or lg. Theme selectors can target one size, e.g. [data-size="sm"].',
    },
    {
      hook: 'data-tone',
      description:
        'Reflects tone: accent or inherit. Theme selectors can target one paint mode, e.g. [data-tone="inherit"].',
    },
    {
      hook: '[data-slot="spinner-track"]',
      description:
        'The full track circle, rendered only in accent tone. Its color is stroke-line-control (the control-border role), which keeps the ring outline visible in both themes.',
    },
    {
      hook: '[data-slot="spinner-arc"]',
      description:
        'The rotating 270° arc. In accent tone its color is stroke-accent; in inherit tone it is stroke-current and follows the surrounding control’s foreground. A theme changes the accent arc by overriding stroke on this slot, not by painting a raw color in component code.',
    },
    {
      hook: '--kynthos-line-control (stroke-line-control)',
      description:
        'Track color token, shared with control outlines such as the ProgressBar track. Change it in tokens.css and every spinner track follows light and dark.',
    },
    {
      hook: '--kynthos-accent (stroke-accent)',
      description:
        'Arc color token; follows the active brand. Do not use a -tint or -ink role for the arc—the ring is a graphic and needs the ≥3:1 strong fill.',
    },
    {
      hook: '--kynthos-duration-spin (animate-spin)',
      description:
        'Rotation tempo. --kynthos-duration-spin (1000ms) in tokens.css is mapped by the Tailwind bridge to animate-spin (spin var(--kynthos-duration-spin) linear infinite), the same animation Button uses for its loading icon. Change the token once and every spinner retimes in both themes and all brands.',
    },
    {
      hook: 'k:motion-reduce:animate-none',
      description:
        'Under prefers-reduced-motion Spinner stops entirely—motion-reduce:animate-none wins over animate-spin—and the ring stays as the static 270° arc. The base layer’s slower .animate-spin rule (calc(var(--kynthos-duration-spin) * 2)) serves rotating icons that do not opt out with animate-none; a Spinner never drifts slowly instead of stopping.',
    },
  ],
  related: ['Skeleton', 'ProgressBar', 'Button'],
};

export default doc;
