import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'progress-ring',
  name: 'ProgressRing',
  title: 'Progress ring',
  summary:
    'The circular sibling of ProgressBar: a determinate arc, or an indeterminate dashed ring, for a known amount inside a square footprint. Value semantics are identical to ProgressBar—a named role="progressbar", the same clamp and max-fallback rules, and the same four tones—so the two can sit in one dashboard without disagreeing. Choose the ring only when the square shape earns its place: a stat tile, a card corner, or a row of parallel tasks. Choose ProgressBar when the task name must stay visible, when the label is long, or when progress runs across the layout; the ring never renders its label, so the caller owns the visible context. Neither is a spinner: use indeterminate only while the total is genuinely unknown, not for open-ended waiting.',
  category: 'feedback',
  status: 'new',
  batch: 5,
  props: [
    {
      name: 'value',
      type: 'number',
      defaultValue: '—',
      description:
        'Completed amount. A non-finite value counts as 0, and values outside 0..max are clamped, exactly as in ProgressBar. When indeterminate, value is ignored for the arc and aria-valuenow is omitted.',
    },
    {
      name: 'max',
      type: 'number',
      defaultValue: '100',
      description:
        'Upper bound of the scale. A max that is 0, negative, or not finite falls back to 100, so the percentage and aria-valuemax stay valid and the ring never draws NaN geometry.',
    },
    {
      name: 'label',
      type: 'string',
      defaultValue: '—',
      description:
        'Required task name and the accessible name of the progressbar. The ring never shows the label visually, so pair it with visible text that names the same task; write what is progressing (“Backing up course notes”) rather than a generic “Loading”. Keep the name stable across updates.',
    },
    {
      name: 'tone',
      type: "'accent' | 'success' | 'warning' | 'danger'",
      defaultValue: "'accent'",
      description:
        'Meaning of the arc: accent = in progress, success = completed, warning = needs attention, danger = failed or cancelled. The arc uses the strong fill role of the tone, the same vocabulary as ProgressBar; color is never the only signal, so pair danger with visible status text.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      defaultValue: "'md'",
      description:
        'Diameter: sm = 44px (size-11), md = 52px (size-13), lg = 64px (size-16). All three share one 48-unit SVG geometry, so stroke, rim, and gap scale together. sm is the smallest size that keeps the center percentage clear of the track; there is deliberately no 24–32px tier, because a ring with a readable value needs the room.',
    },
    {
      name: 'showValue',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Shows the rounded percentage in the middle of the ring, e.g. “64%”. The text is aria-hidden because aria-valuenow already carries the number; it is a visual supplement only. Rounding is floored (Math.floor): 99.6% reads 99%, so an unfinished task never shows 100%, and only a finished ring reads 100%. In indeterminate mode showValue is ignored and the center stays empty.',
    },
    {
      name: 'indeterminate',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Unknown-duration mode: aria-valuenow is omitted, aria-valuetext says “In progress”, and the ring draws a dashed full circle that rotates around its centre instead of a solid arc; value and showValue are ignored. The arc keeps full opacity while it moves, so its contrast never dips below the measured floor. The dashes are a static shape, so the unknown state stays distinguishable from any determinate arc even when the rotation is turned off under reduced motion. Use it while a finite task runs without a measurable total; not for infinite-scroll loading or an open-ended wait.',
    },
    {
      name: 'className',
      type: 'string',
      defaultValue: '—',
      description:
        'Appended to the root class list with cn. Use it for layout (margins, alignment), not to repaint token colors; size classes passed here override the size prop through tailwind-merge.',
    },
    {
      name: '...rest',
      type: "Omit<React.ComponentProps<'span'>, 'children'>",
      defaultValue: '—',
      description:
        'Other native span attributes (id, data-*, style, aria-describedby, aria-busy) pass to the root. Component-owned attributes—role, aria-label, aria-valuemin/max/now/valuetext, data-slot, data-tone, data-size, data-indeterminate—are applied after the spread, so a caller cannot replace them accidentally. The ring takes no children: the center is owned by showValue.',
    },
  ],
  states: [
    {
      state: 'default',
      behavior:
        'A surface track inside a 1px line-control outline, with the tone arc starting at 12 o’clock and running clockwise for the clamped share of the circle. A value change animates stroke-dashoffset over duration-slow with ease-out-strong. Without showValue the center is empty; the ring is inline-flex so it can sit beside text or inside a stat tile.',
    },
    { state: 'hover', behavior: 'Not applicable: display-only; the ring does not respond to the pointer.' },
    { state: 'active', behavior: 'Not applicable: it cannot be pressed, dragged, or scrubbed.' },
    {
      state: 'focus-visible',
      behavior: 'Not applicable: the root is not focusable and never receives a focus ring.',
    },
    {
      state: 'disabled',
      behavior:
        'Not applicable: there is no disabled prop. A cancelled or failed operation keeps its last value and uses tone="danger" so the ring still reports what happened instead of disappearing; state the outcome in nearby text.',
    },
    {
      state: 'loading',
      behavior:
        'indeterminate: aria-valuenow is omitted, aria-valuetext says “In progress”, and an aria-label still names the task; the ring draws a dashed full circle that rotates via animate-spin, with no center value. value and showValue are ignored. The ring is not aria-busy itself; the surrounding region owns busy semantics.',
    },
    {
      state: 'readonly',
      behavior:
        'Not applicable: no input behavior; callers own the value and simply stop updating it.',
    },
    {
      state: 'error',
      behavior:
        'tone="danger" paints the arc with the danger strong fill while keeping the role values. Pair it with visible failure text such as “Sync failed after 32%”; color alone does not communicate failure.',
    },
    {
      state: 'empty',
      behavior:
        'value=0 leaves the track and outline visible and draws no arc, which is an empty ring, not an error. indeterminate is the “unknown amount” case. Both are legitimate starting states.',
    },
    {
      state: 'prefers-reduced-motion',
      behavior:
        'The arc transition is disabled (motion-reduce:transition-none), so value changes land at once; the indeterminate rotation stops (motion-reduce:animate-none) and the dashed circle stays still. Because “unknown” is carried by the dash pattern rather than by motion, a dashed ring and a solid 25% arc remain distinguishable with no animation at all.',
    },
    {
      state: 'Keyboard',
      behavior:
        'Not applicable: the root is not focusable, takes no key handlers, and never enters the Tab order. A progress ring is descriptive, not an input.',
    },
  ],
  a11y: [
    {
      criterion: 'Value semantics (WCAG 4.1.2)',
      implementation:
        'The root is role="progressbar" with aria-valuemin=0, aria-valuemax set to the effective max (100 when max is 0, negative, or non-finite), and aria-valuenow set to the clamped value. When indeterminate, aria-valuenow is omitted and aria-valuetext says “In progress”, so assistive technology reports an unknown state instead of a fabricated number or a silent zero.',
    },
    {
      criterion: 'Accessible name (WCAG 4.1.2)',
      implementation:
        'aria-label={label} names the ring; it is applied after the prop spread, so a stray aria-label from props cannot replace it. The label is never rendered visually—the SVG is aria-hidden and the center text is aria-hidden—so the caller must supply visible context beside the ring. “Progress ring” alone is not a name.',
    },
    {
      criterion: 'Center value is supplementary (WCAG 1.1.1)',
      implementation:
        'showValue renders aria-hidden text, and aria-valuenow remains the source of truth. The percentage never joins the accessible name, so screen readers hear the task name once and then the value through the progressbar semantics. The text uses text-ink-2, which reaches 5.60:1 against page in light and 7.45:1 in dark, above the 4.5:1 text floor.',
    },
    {
      criterion: 'Non-text contrast (WCAG 1.4.11)',
      implementation:
        'The arc uses the strong fill roles (accent, success, warning, danger) against a surface track, the same pairing as ProgressBar. Measured from the token values, the arc reaches at least 3.23:1 against the track in every brand and theme (the floor is warning in the delight light theme at 3.230:1; dela light warning is 3.31:1, dark tones start at 7.16:1). The indeterminate rotation never fades the arc, so the floor holds on every frame. The track outline uses line-control, which reaches 3.43:1 or better against page and 3.63:1 or better against surface in every brand and theme, so the empty part of the ring stays visible; the surface tube alone is only about 1.04:1 against page, which is why the outline exists.',
    },
    {
      criterion: 'Color is not the only signal (WCAG 1.4.1)',
      implementation:
        'tone changes the arc color, but success, warning, and danger must be restated in visible text beside the ring; the component never claims that color alone communicates completion or failure. The indeterminate pattern is a shape difference, not a color difference.',
    },
    {
      criterion: 'Reduced motion (WCAG 2.3.3)',
      implementation:
        'Under prefers-reduced-motion, the arc transition is removed and the indeterminate rotation is disabled. The dash pattern alone still marks the unknown state, so it cannot be mistaken for a determinate arc without any motion.',
    },
    {
      criterion: 'No keyboard interaction (WCAG 2.1.1)',
      implementation:
        'The ring inserts no focusable element and no key handling, so it cannot trap focus or add a stop to the Tab order.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-progress-ring',
      description: 'Stable root class; themes can adjust alignment or the box model of the square.',
    },
    { hook: 'data-tone', description: 'Reflects tone: accent, success, warning, or danger.' },
    { hook: 'data-size', description: 'Reflects size: sm, md, or lg.' },
    {
      hook: 'data-indeterminate',
      description: 'Present with value true in indeterminate mode, so themes can target only the rotating ring.',
    },
    {
      hook: '[data-slot="progress-ring-track-outline"]',
      description:
        'The 1px line-control outline just outside the track; it is the visible empty track. Themes may change its color or width but should keep it above 3:1 against the surrounding surface.',
    },
    {
      hook: '[data-slot="progress-ring-track"]',
      description:
        'The surface tube the arc sits in. Changing it to another fill changes the contrast pairing measured against the four tones.',
    },
    {
      hook: '[data-slot="progress-ring-fill"]',
      description:
        'The tone arc: holds the stroke color, dash geometry, round caps, and the stroke-dashoffset set inline. Themes can change color and stroke width, but the dash math stays component-owned.',
    },
    {
      hook: '[data-slot="progress-ring-value"]',
      description:
        'The aria-hidden center percentage; color and type size come from theme tokens (text-ink-2 with text-xs, text-sm, or text-base by size).',
    },
    {
      hook: '--kynthos-duration-slow / --kynthos-ease-out-strong',
      description:
        'The arc transition between values comes from these tokens through transition-all duration-slow ease-out-strong; motion-reduce:transition-none still removes it.',
    },
    {
      hook: '--kynthos-duration-spin (animate-spin)',
      description:
        'The indeterminate rotation uses the shared spin tempo from tokens.css (1000ms, linear) through the Tailwind bridge; motion-reduce:animate-none still stops it. The dashed arc keeps full opacity while it rotates, so the measured contrast floor holds on every frame.',
    },
  ],
  related: ['ProgressBar', 'Skeleton'],
};

export default doc;
