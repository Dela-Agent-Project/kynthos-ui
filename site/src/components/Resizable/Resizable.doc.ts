import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'resizable',
  name: 'Resizable',
  title: 'Resizable separator',
  summary:
    'A controlled separator between two panels. The component renders only the 1px divider with a 24px pointer area; the caller owns the flex container and the panel sizes, and passes the current pixel size through value and onValueChange. Drag it with a pointer, or focus it and resize with the keyboard. A focusable separator with aria-valuenow and aria-controls follows the WAI-ARIA window splitter pattern, so a screen reader announces the current size, the bounds, and which panel it controls.',
  category: 'layout',
  status: 'new',
  batch: 7,
  props: [
    {
      name: 'label',
      type: 'string',
      defaultValue: '—',
      description:
        'Required accessible name for the separator, for example “Resize sidebar”. Two dividers in one view must have different labels; “Resize sidebar” and “Resize preview” tell a screen reader which panel each one moves. An empty label leaves the control without a name.',
    },
    {
      name: 'controlsId',
      type: 'string',
      defaultValue: '—',
      description:
        'Required id of the primary panel that this divider resizes. It is written to aria-controls, so assistive technology can move from the separator to the region whose size it changes. The element with this id must exist while the separator is rendered; give each panel a unique id when several dividers share a page.',
    },
    {
      name: 'value',
      type: 'number',
      defaultValue: '—',
      description:
        'Controlled size in pixels. The value is clamped into min..max before it is rendered and announced: an out-of-range prop reports the nearest bound through aria-valuenow and aria-valuetext, and the next pointer or keyboard change starts from that clamped number. A non-finite value falls back to min. The component never writes the clamped value back by itself; only user changes call onValueChange.',
    },
    {
      name: 'min',
      type: 'number',
      defaultValue: '—',
      description:
        'Lowest allowed size; Home moves there and every computed value is clamped against it. Must be less than or equal to max. aria-valuemin is written verbatim.',
    },
    {
      name: 'max',
      type: 'number',
      defaultValue: '—',
      description:
        'Highest allowed size; End moves there and PageUp/PageDown clamp against it. Must be a finite number and at least min. aria-valuemax is written verbatim.',
    },
    {
      name: 'orientation',
      type: "'vertical' | 'horizontal'",
      defaultValue: "'vertical'",
      description:
        'Orientation of the divider itself, matching aria-orientation. vertical draws a vertical line that resizes width and uses cursor-col-resize; horizontal draws a horizontal line that resizes height and uses cursor-row-resize. The keyboard arrows follow the same axis.',
    },
    {
      name: 'onValueChange',
      type: '(value: number) => void',
      defaultValue: '—',
      description:
        'Receives a clamped size on every pointer move during a drag and on every keyboard change. The number is safe to store as is; in controlled mode the divider and the panels only change when the new value comes back. Pointer positions can produce fractional pixels on a zoomed display, so do not assume integers.',
    },
    {
      name: 'onResizingChange',
      type: '(resizing: boolean) => void',
      defaultValue: '—',
      description:
        'Called with true once when a pointer drag starts and with false once when it ends, whether by pointerup, pointercancel, or losing pointer capture. Keyboard changes do not fire it. Use it to persist: keep the live size in the page state during the drag, then save that final number when it reports false, instead of writing storage on every pointer move.',
    },
    {
      name: 'resetValue',
      type: 'number',
      defaultValue: '—',
      description:
        'Size restored on double-click, clamped into min..max. Without it a double-click does nothing. It is deliberately not called defaultValue: the component is controlled, so there is no uncontrolled initial size to fall back to.',
    },
    {
      name: 'step',
      type: 'number',
      defaultValue: '20',
      description:
        'Increment for the arrow keys in pixels. PageUp and PageDown apply ten times this step, and every result is clamped. Must be positive; a zero, negative, or non-finite step falls back to 20 so the keyboard never becomes a no-op.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Makes the separator non-functional: pointer drags, arrow keys, Home/End, PageUp/PageDown, and double-click are ignored, and the cursor becomes not-allowed. It stays in the Tab order with aria-disabled="true" so keyboard and screen reader users can reach it and hear why nothing happens. The announced value is still the current one.',
    },
    {
      name: 'className',
      type: 'string',
      defaultValue: '—',
      description:
        'Appended to the root classes with cn after the component classes, so utilities here win over the defaults. Use it for layout adjustments; the 24px hit area, the 1px line, and the divider colors should stay as shipped.',
    },
    {
      name: 'Other native and ARIA props',
      type: 'ComponentProps',
      defaultValue: '—',
      description:
        'Remaining div props are forwarded first, then the component writes its own role, tabIndex, aria-label, aria-controls, aria-orientation, aria-valuemin/max/now/valuetext, aria-disabled, data-* state, and className. A passed role, tabIndex, aria-controls, aria-valuenow, or data-orientation therefore does not win. id, ref, aria-describedby, and data-testid pass through. style is forwarded too, but the component sets no inline style itself: the dynamic size belongs on the panel (style={{ width: value }} or height), not on the separator.',
    },
  ],
  states: [
    {
      state: 'default',
      behavior:
        'A 1px line in line-control sits centered in a 24px hit area. Negative margins on the root pull the layout footprint back to about 8px between the panels, while the full 24px still takes the pointer and the hover state. The line is a real child element (data-slot="resizable-line"), not a pseudo-element, so themes can target it directly. The divider is transparent around the line; the panels keep their own backgrounds.',
    },
    {
      state: 'hover',
      behavior:
        'On a direct hover over the root the line rises from line-control to ink-3, and the cursor is col-resize for a vertical divider or row-resize for a horizontal one. A disabled divider keeps the rest color and shows not-allowed instead.',
    },
    {
      state: 'active',
      behavior:
        'While a pointer drag is in progress the line turns accent and the root carries data-resizing. The pointer is captured on pointerdown, so moves keep arriving after the pointer leaves the 24px strip or the window. The size follows every pointermove and is clamped, and the drag ends exactly once on pointerup, pointercancel, or lostpointercapture.',
    },
    {
      state: 'focus-visible',
      behavior:
        'Keyboard focus draws a 2px accent-ink outline with a 2px offset around the 24px root, and the line itself turns accent, so the current stop is visible even against a busy panel edge. A pointer press also focuses the handle for continued arrow-key use and, in current Chromium, matches :focus-visible, so the same ring stays visible after a click; the component does not suppress focus feedback for pointer users.',
    },
    {
      state: 'disabled',
      behavior:
        'The root keeps tabIndex={0} and writes aria-disabled="true" plus data-disabled. Pointer, keyboard, and double-click paths all return early, so the value never changes; the cursor is not-allowed and the line keeps the rest color. The focus ring still appears when the disabled handle is focused, which is how a keyboard user confirms where they are.',
    },
    {
      state: 'loading',
      behavior:
        'Not applicable: the separator does not load anything. If saving a new size is in flight, keep resizing available and mark the surrounding region with aria-busy; do not disable the separator just because a save is pending, because the user may want to keep adjusting before the save lands.',
    },
    {
      state: 'readonly',
      behavior:
        'Not applicable: a resize separator has no read-only mode. Disabling it keeps the current size visible but discards attempts to change it. To show a size that cannot change while keeping the panels normal, omit the separator entirely and keep the size fixed in the layout.',
    },
    {
      state: 'error',
      behavior:
        'Not applicable: the separator is not a form control and has no invalid state. If a persisted size fails to save, show the error as ordinary text near the panels; there is no aria-invalid to carry here.',
    },
    {
      state: 'empty',
      behavior:
        'Not applicable: the separator always has a numeric size. If value is omitted at runtime the component reports min through aria-valuenow after the non-finite fallback.',
    },
    {
      state: 'prefers-reduced-motion',
      behavior:
        'The line color transition is removed with motion-reduce:transition-none, and the global base layer drops any remaining transition to 0.01ms. Dragging and keyboard changes still apply immediately; no value change depends on an animation finishing.',
    },
    {
      state: 'Keyboard',
      behavior:
        'Tab reaches the separator once, including when it is disabled. For a vertical divider ArrowRight adds step and ArrowLeft subtracts it; for a horizontal divider ArrowDown adds step and ArrowUp subtracts it. PageUp adds ten steps and PageDown subtracts ten. Home moves to min and End to max. Every result is clamped, and a disabled separator ignores all of these keys without preventing the browser default.',
    },
  ],
  a11y: [
    {
      criterion: 'Role and value semantics (WCAG 1.3.1, 4.1.2)',
      implementation:
        'The root is role="separator" with a value, following the WAI-ARIA window splitter pattern. aria-orientation matches the divider itself, aria-controls points at the required primary-panel id, aria-valuemin and aria-valuemax carry the props, aria-valuenow carries the clamped size, and aria-valuetext spells it out as “240 pixels” so the unit is not lost. A separator with aria-valuenow must expose a maximum, which the required max prop guarantees.',
    },
    {
      criterion: 'Accessible name',
      implementation:
        'label is required and becomes aria-label. Each divider needs a name that identifies the panel it moves; with two dividers in one view, “Resize sidebar” and “Resize preview” are unambiguous. The visible 1px line is aria-hidden decoration, so the separator is announced as a single control with a size.',
    },
    {
      criterion: 'Keyboard operable (WCAG 2.1.1)',
      implementation:
        'The separator is a single Tab stop. Arrows step by step, PageUp/PageDown step by ten, Home/End jump to the bounds, and all results are clamped. Pointer dragging is never the only way to resize.',
    },
    {
      criterion: 'Dragging movements (WCAG 2.5.7)',
      implementation:
        'Every drag has a keyboard equivalent with the same step and the same bounds. A user who cannot perform a dragging motion can resize with the arrows, PageUp/PageDown, or Home/End.',
    },
    {
      criterion: 'Visible focus (WCAG 2.4.7)',
      implementation:
        'focus-visible draws a 2px accent outline with a 2px offset around the full 24px root, and the line turns accent at the same time. The ring is never suppressed, and it stays visible when the separator is disabled, so keyboard users can always see the current stop.',
    },
    {
      criterion: 'Target size (WCAG 2.5.8)',
      implementation:
        'The root is 24px across the divider and stretches along it, with the 1px line centered inside. Negative margins shrink only the layout footprint to about 8px; the pointer target stays 24px wide or tall. The pointer is captured during a drag, so the target does not have to be hit again while moving.',
    },
    {
      criterion: 'Non-text contrast (WCAG 1.4.11)',
      implementation:
        'The resting line uses line-control, the control-boundary token; the batch 5 audit measured that token at 3.43:1 or better against page and 3.63:1 or better against surface in all three brands and both themes. Hover uses ink-3, a text token with a 4.5:1 floor on surfaces. The line turns accent while focused or resizing; the focus ring itself uses accent-ink through the outline-accent mapping. The divider therefore stays distinguishable from both panels in light and dark.',
    },
    {
      criterion: 'Disabled semantics',
      implementation:
        'A disabled separator keeps tabIndex={0} and exposes aria-disabled="true" instead of a native disabled attribute, which a div cannot usefully take. Keyboard and screen reader users can still reach it and hear that it is disabled and what its current size is; pointer, keyboard, and double-click input are ignored.',
    },
    {
      criterion: 'Announced unit',
      implementation:
        'aria-valuetext always says “pixels” (or “1 pixel”), so the number is not announced as a bare quantity. The unit is part of the component contract and has no override prop; a use case that needs another unit should render its own text elsewhere instead of replacing the separator’s value text.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-resizable',
      description:
        'Stable root class. It owns the 24px hit area, the negative margins, the cursor, the layout footprint, and the focus outline. Restyle the hit area here but keep at least 24px across the line.',
    },
    {
      hook: '[data-slot="resizable-line"]',
      description:
        'The 1px visible line. Restyle its thickness or color here; keep the color at least 3:1 against the panel surfaces so the control stays findable.',
    },
    {
      hook: '[data-orientation="vertical"] / [data-orientation="horizontal"]',
      description:
        'Written on the root to mirror the orientation prop. Themes can use it to change the line length, the hover treatment, or the cursor for one axis.',
    },
    {
      hook: '[data-resizing]',
      description:
        'Present while a pointer drag is in progress. The component uses it (with React state) to paint the line accent; themes can add a thicker line or a subtle glow for the same state.',
    },
    {
      hook: '[data-disabled]',
      description:
        'Present when disabled is true. The component uses it for the not-allowed cursor and to keep the hover color off; themes can dim the line further, but the focus ring should stay visible.',
    },
    {
      hook: '[data-slot="resizable"]',
      description:
        'Structural slot marker on the root, for tests and for themes that need a selector narrower than the stable class.',
    },
  ],
  related: ['PanelHeader', 'PanelToggle', 'Card'],
};

export default doc;
