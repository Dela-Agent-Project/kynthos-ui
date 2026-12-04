import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'complex-selector',
  name: 'ComplexSelector',
  title: 'Complex selector',
  summary:
    'A field and trigger shell for custom selection content. The component owns the label, trigger, popup, focus restore, and changeAction flow; the render prop owns the content and its accessible structure.',
  category: 'forms',
  status: 'new',
  batch: 22,
  props: [
    { name: 'label', type: 'string', description: 'Field label and the popup accessible name.' },
    { name: 'value', type: 'Value', description: 'Controlled value of any type.' },
    { name: 'onChange', type: '(value: Value) => void', description: 'Called when the content commits a new value.' },
    {
      name: 'changeAction',
      type: '(value: Value) => void | Promise<void>',
      defaultValue: '—',
      description: 'Optional async action; while its promise is pending the trigger reports aria-busy.',
    },
    {
      name: 'children',
      type: '(value, commit, close, state) => ReactNode',
      description:
        'Render prop. commit(next) runs onChange and changeAction; close() dismisses; state carries isOpen and isBusy.',
    },
    { name: 'triggerLabel', type: 'ReactNode', defaultValue: '—', description: 'Content shown in the closed trigger.' },
    { name: 'placeholder', type: 'ReactNode', defaultValue: "'Select…'", description: 'Shown when triggerLabel is absent.' },
    { name: 'isLabelHidden', type: 'boolean', defaultValue: 'false', description: 'Keeps the label for screen readers; the trigger then uses aria-label.' },
    { name: 'description', type: 'string', defaultValue: '—', description: 'Helper text wired to aria-describedby.' },
    { name: 'isOptional / isRequired', type: 'boolean', defaultValue: 'false', description: 'Adds the optional or required text to the label.' },
    { name: 'isDisabled', type: 'boolean', defaultValue: 'false', description: 'Keeps the tab stop but never opens.' },
    { name: 'isLoading', type: 'boolean', defaultValue: 'false', description: 'Shows a spinner and aria-busy on the trigger.' },
    { name: 'status', type: "{ type: 'warning' | 'error' | 'success'; message?: string }", defaultValue: '—', description: 'Validation message announced via role=status; error also sets aria-invalid.' },
    { name: 'size / variant', type: "'sm' | 'md' | 'lg' / 'secondary' | 'ghost' | 'outline'", defaultValue: "'md' / 'secondary'", description: 'Trigger height and surface.' },
    { name: 'width', type: 'number | string', defaultValue: '—', description: 'Field width; numbers are pixels.' },
    { name: 'placement / alignment', type: "'bottom' | 'top' / 'start' | 'center' | 'end'", defaultValue: "'bottom' / 'start'", description: 'Popup position relative to the trigger.' },
    { name: 'onOpenChange', type: '(isOpen: boolean) => void', defaultValue: '—', description: 'Reports every open and close, however it happened.' },
    { name: 'handleRef', type: 'Ref<ComplexSelectorHandle>', defaultValue: '—', description: 'Imperative open, close, toggle, and isOpen.' },
  ],
  states: [
    { state: 'default', behavior: 'A labelled trigger showing the current value or placeholder.' },
    { state: 'hover', behavior: 'The trigger surface tints by variant; the disabled trigger does not.' },
    { state: 'active', behavior: 'The trigger presses with the native button surface.' },
    {
      state: 'focus-visible',
      behavior: 'A token focus ring; the popup anchors to the trigger and Radix restores focus on close.',
    },
    { state: 'disabled', behavior: 'aria-disabled, dimmed, keeps its tab stop, and the popup never opens.' },
    { state: 'loading', behavior: 'Spinner and aria-busy; the trigger is not clickable while loading.' },
    { state: 'readonly', behavior: 'Not modelled in v1; render a read-only content view instead.' },
    { state: 'error', behavior: 'status.type="error" adds the invalid shadow, aria-invalid, and the message.' },
    { state: 'empty', behavior: 'An empty value shows the placeholder; the content decides how to present no selection.' },
  ],
  a11y: [
    {
      criterion: 'Field naming (WCAG 1.3.1)',
      implementation: 'The trigger is labelled by the field label, or aria-label when the label is visually hidden.',
    },
    {
      criterion: 'Popup relationship (ARIA)',
      implementation: 'The trigger is a popup button (aria-haspopup from Radix) with aria-expanded; the popup is a labelled dialog.',
    },
    {
      criterion: 'Busy versus disabled (WCAG 4.1.2)',
      implementation: 'Pending changeAction sets aria-busy and keeps the trigger focusable; isDisabled is a separate aria-disabled state.',
    },
    {
      criterion: 'Keyboard dismissal',
      implementation: 'Escape closes the popup and returns focus to the trigger through Radix.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-complex-selector / [data-size] / [data-variant] / .kynthos-complex-selector-popup',
      description: 'Stable classes on the field, trigger, and popup.',
    },
    { hook: '--kynthos-fill / --kynthos-surface / --kynthos-shadow-overlay', description: 'Trigger and popup surfaces come from tokens.' },
  ],
  related: ['select', 'multi-selector', 'popover', 'typeahead'],
};

export default doc;
