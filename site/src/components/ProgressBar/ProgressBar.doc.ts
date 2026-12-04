import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'progress-bar',
  name: 'ProgressBar',
  title: 'Progress bar',
  summary:
    'A determinate or indeterminate progress indicator. A named role="progressbar" exposes the clamped value, and the fill is sized by percentage and colored by tone. Use it for uploads, imports, and other tasks with a known total; the label must name the task, and the bar is not a target for infinite-scroll loading.',
  category: 'feedback',
  status: 'new',
  batch: 4,
  props: [
    {
      name: 'value',
      type: 'number',
      defaultValue: '—',
      description:
        'Completed amount. A non-finite value counts as 0, and values outside 0..max are clamped. When indeterminate, value is ignored for the fill width and aria-valuenow is omitted.',
    },
    {
      name: 'max',
      type: 'number',
      defaultValue: '100',
      description:
        'Upper bound of the scale. A max that is 0, negative, or not finite falls back to 100 so the percentage and aria-valuemax stay valid; the bar never renders NaN.',
    },
    {
      name: 'label',
      type: 'string',
      defaultValue: '—',
      description:
        'Required task name. It becomes the aria-label of the progressbar, so write what is progressing (for example, “Uploading term-paper.pdf”) instead of a generic “Loading”. Keep the name stable across updates so assistive technology does not treat every tick as a new operation.',
    },
    {
      name: 'tone',
      type: "'accent' | 'success' | 'warning' | 'danger'",
      defaultValue: "'accent'",
      description:
        'Meaning of the fill: accent = in progress, success = completed, warning = needs attention, danger = failed or cancelled. The fill uses the strong fill role of the tone; color is never the only signal, so pair danger with visible status text.',
    },
    {
      name: 'size',
      type: "'sm' | 'md'",
      defaultValue: "'sm'",
      description:
        'Track height: sm = 6px (h-1.5) for inline or dense layouts, md = 10px (h-2.5) when the bar is a primary visual. Both stay fully rounded.',
    },
    {
      name: 'showValue',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Shows the rounded percentage at the end of the label row, e.g. “64%”. The text is aria-hidden because aria-valuenow already carries the number; it is a visual supplement only. Rounding is floored (Math.floor): 99.6% reads 99%, so an unfinished task never shows 100%, and only a finished bar reads 100%. In indeterminate mode showValue is ignored and the same slot shows “In progress”.',
    },
    {
      name: 'hideLabel',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Hides the label visually with sr-only while keeping it as the accessible name. Use it when surrounding copy already names the task, not to drop the name.',
    },
    {
      name: 'indeterminate',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Unknown-duration mode: aria-valuenow is omitted, aria-valuetext says “In progress”, the fill is a fixed 40% bar that pulses in place, and value is ignored. The label row always shows “In progress”, so the state stays readable when the pulse stops. Use it while a finite task runs without a measurable total; do not use ProgressBar to represent infinite-scroll loading or an open-ended wait.',
    },
    {
      name: 'className',
      type: 'string',
      defaultValue: '—',
      description:
        'Appended to the root class list with cn. Use it for layout (width, margins), not to repaint token colors.',
    },
    {
      name: '...rest',
      type: "Omit<React.ComponentProps<'div'>, 'children'>",
      defaultValue: '—',
      description:
        'Other native div attributes (id, data-*, style, aria-describedby, aria-busy) pass to the root. Component-owned attributes—role, aria-label, aria-valuemin/max/now/valuetext, data-slot, data-tone, data-size, data-indeterminate—are applied after the spread, so a caller cannot replace them accidentally.',
    },
  ],
  states: [
    {
      state: 'default',
      behavior:
        'A label row in text-sm text-ink above an outlined surface track (border-line-control); the fill is the tone strong fill at the raw percentage width, so value changes animate over duration-slow with ease-out-strong. sm is 6px tall, md is 10px.',
    },
    { state: 'hover', behavior: 'Not applicable: display-only; the bar does not respond to the pointer.' },
    { state: 'active', behavior: 'Not applicable: it cannot be pressed or dragged.' },
    { state: 'focus-visible', behavior: 'Not applicable: the root is not focusable and never receives a focus ring.' },
    {
      state: 'disabled',
      behavior:
        'Not applicable: there is no disabled prop. A cancelled or failed operation keeps its last value and uses tone="danger" so the bar still reports what happened instead of disappearing; a task that no longer runs should be stated in nearby text.',
    },
    {
      state: 'loading',
      behavior:
        'indeterminate: aria-valuenow is omitted, aria-valuetext says “In progress”, and an aria-label still names the task; the fill is fixed at 40% width with animate-pulse, and the label row shows “In progress”. value and showValue are ignored. The bar is not aria-busy itself; the surrounding region owns busy semantics.',
    },
    { state: 'readonly', behavior: 'Not applicable: no input behavior; callers own the value and simply stop updating it.' },
    {
      state: 'error',
      behavior:
        'tone="danger" paints the fill with the danger strong fill while keeping the role values. Pair it with visible failure text such as “Sync failed after 32%”; color alone does not communicate failure.',
    },
    {
      state: 'empty',
      behavior:
        'value=0 renders a zero-width fill, which is an empty track, not an error. indeterminate is the “unknown amount” case. Both are legitimate starting states.',
    },
    {
      state: 'prefers-reduced-motion',
      behavior:
        'The width transition is disabled (motion-reduce:transition-none), so value changes land at once; the indeterminate pulse stops (motion-reduce:animate-none) and the 40% fill stays still. The visible “In progress” text is still there, so the unknown state never depends on motion alone and cannot be mistaken for a determinate 40%.',
    },
    {
      state: 'Keyboard',
      behavior:
        'Not applicable: the root is not focusable, takes no key handlers, and never enters the Tab order. A progress bar is descriptive, not an input.',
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
        'aria-label={label} names the bar; it is applied after the prop spread, so a stray aria-label from props cannot replace it. hideLabel only moves the visible label to sr-only; the accessible name is unchanged. The label must describe the task, since “progress bar” alone is not a name.',
    },
    {
      criterion: 'Value text is supplementary (WCAG 1.1.1)',
      implementation:
        'showValue renders aria-hidden text, and aria-valuenow remains the source of truth. The percentage never joins the accessible name, so screen readers hear the task name once and then the value through the progressbar semantics.',
    },
    {
      criterion: 'Non-text contrast (WCAG 1.4.11)',
      implementation:
        'The fill uses the strong fill roles (accent, success, warning, danger) against a surface track outlined with line-control. Every tone reaches at least 3:1 against the track in all three brands and both themes; warning was darkened to 0.66 lightness specifically to clear that floor on white. The outline makes the empty part of the track visible without lowering the fill contrast.',
    },
    {
      criterion: 'Color is not the only signal (WCAG 1.4.1)',
      implementation:
        'tone changes the fill color, but success, warning, and danger must be restated in visible text beside the bar; the component never claims that color alone communicates completion or failure.',
    },
    {
      criterion: 'Reduced motion (WCAG 2.3.3)',
      implementation:
        'Under prefers-reduced-motion, width transitions are removed and the indeterminate pulse is disabled. The visible “In progress” text stays, so the unknown state is still distinguishable from a determinate 40% bar without any motion.',
    },
    {
      criterion: 'No keyboard interaction (WCAG 2.1.1)',
      implementation:
        'The bar inserts no focusable element and no key handling, so it cannot trap focus or add a stop to the Tab order.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-progress-bar',
      description: 'Stable root class; themes can adjust the grid gap or overall layout.',
    },
    { hook: 'data-tone', description: 'Reflects tone: accent, success, warning, or danger.' },
    { hook: 'data-size', description: 'Reflects size: sm or md.' },
    {
      hook: 'data-indeterminate',
      description: 'Present with value true in indeterminate mode, so themes can target only the pulsing bar.',
    },
    {
      hook: '[data-slot="progress-bar-track"]',
      description: 'Track hook: holds the height, radius, surface background, and line-control outline.',
    },
    {
      hook: '[data-slot="progress-bar-fill"]',
      description:
        'Fill hook: holds the tone color and the width set inline. Themes can change color and radius, but the inline width stays component-owned.',
    },
    {
      hook: '--kynthos-duration-pulse / --kynthos-ease-pulse (animate-pulse)',
      description:
        'The indeterminate pulse tempo comes from tokens.css through the Tailwind bridge (2000ms, cubic-bezier(0.4, 0, 0.6, 1)) and is shared with Skeleton. A theme changes the two tokens rather than replacing the animation; motion-reduce:animate-none still stops it.',
    },
  ],
  related: ['Card', 'Badge'],
};

export default doc;
