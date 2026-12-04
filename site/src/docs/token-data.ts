// Token 清单的数据源。页面从这里渲染，不手写颜色格子。
// className 必须是字面量，Tailwind 才能在构建时生成对应工具类。

export interface TokenSample {
  token: string;
  label: string;
  use: string;
  className: string;
}

export const surfaceTokens: TokenSample[] = [
  { token: '--kynthos-page', label: 'Page', use: 'App window, documentation page', className: 'k:bg-page' },
  { token: '--kynthos-surface', label: 'Surface', use: 'Cards, dialogs, focused fields', className: 'k:bg-surface' },
  { token: '--kynthos-inset', label: 'Inset', use: 'Code blocks, grouped backgrounds, empty states', className: 'k:bg-inset' },
  { token: '--kynthos-hover', label: 'Hover', use: 'List rows, ghost button hover', className: 'k:bg-hover' },
  { token: '--kynthos-hover-strong', label: 'Selected / pressed', use: 'Selected rows, pressed states, neutral fills', className: 'k:bg-hover-strong' },
  { token: '--kynthos-field', label: 'Field', use: 'Resting background for inputs and selects', className: 'k:bg-field' },
];

export const inkTokens: TokenSample[] = [
  { token: '--kynthos-ink', label: 'Primary text', use: 'Body, headings, button labels', className: 'k:text-ink' },
  { token: '--kynthos-ink-2', label: 'Secondary text', use: 'Descriptions, labels, supporting information', className: 'k:text-ink-2' },
  { token: '--kynthos-ink-3', label: 'Tertiary text', use: 'Hints, placeholders, timestamps', className: 'k:text-ink-3' },
];

export const lineTokens: TokenSample[] = [
  { token: '--kynthos-line', label: 'Divider', use: 'Card borders, separators', className: 'k:border-line' },
  { token: '--kynthos-line-strong', label: 'Strong divider', use: 'Where a boundary needs more emphasis', className: 'k:border-line-strong' },
  {
    token: '--kynthos-line-control',
    label: 'Control border',
    use: 'Inputs, checkboxes, and other controls (≥3:1 against adjacent surfaces)',
    className: 'k:border-line-control',
  },
];

export const accentTokens: TokenSample[] = [
  { token: '--kynthos-accent', label: 'Accent fill', use: 'Primary buttons, selection indicators', className: 'k:bg-accent' },
  { token: '--kynthos-accent-ink', label: 'Accent text', use: 'Links, emphasized text, icons', className: 'k:text-accent-ink' },
  { token: '--kynthos-accent-tint', label: 'Accent tint', use: 'Selected backgrounds, callouts', className: 'k:bg-accent-tint' },
  { token: '--kynthos-on-accent', label: 'Content on accent', use: 'Text and icons on primary fills (≥4.5:1)', className: 'k:text-on-accent' },
];

export interface StatusTokenSet {
  name: 'success' | 'warning' | 'danger';
  label: string;
  description: string;
  fill: TokenSample;
  tint: TokenSample;
  ink: TokenSample;
  on: TokenSample;
}

export const statusTokens: StatusTokenSet[] = [
  {
    name: 'success',
    label: 'Success',
    description: 'Success messages, completion, availability',
    fill: { token: '--kynthos-success', label: 'Strong fill', use: 'Status dots, progress bars, strong callouts', className: 'k:bg-success' },
    tint: { token: '--kynthos-success-tint', label: 'Tint', use: 'Callout backgrounds, badge fills', className: 'k:bg-success-tint' },
    ink: { token: '--kynthos-success-ink', label: 'Page text', use: 'Text, icons, borders', className: 'k:text-success-ink' },
    on: { token: '--kynthos-on-success', label: 'On fill', use: 'Text on --kynthos-success', className: 'k:text-on-success' },
  },
  {
    name: 'warning',
    label: 'Warning',
    description: 'Actions that need attention but can continue; threshold reminders',
    fill: { token: '--kynthos-warning', label: 'Strong fill', use: 'Status dots, progress bars, strong callouts', className: 'k:bg-warning' },
    tint: { token: '--kynthos-warning-tint', label: 'Tint', use: 'Callout backgrounds, badge fills', className: 'k:bg-warning-tint' },
    ink: { token: '--kynthos-warning-ink', label: 'Page text', use: 'Text, icons, borders', className: 'k:text-warning-ink' },
    on: { token: '--kynthos-on-warning', label: 'On fill', use: 'Text on --kynthos-warning', className: 'k:text-on-warning' },
  },
  {
    name: 'danger',
    label: 'Danger',
    description: 'Errors, destructive actions, failed validation',
    fill: { token: '--kynthos-danger', label: 'Strong fill', use: 'Danger buttons, error status dots', className: 'k:bg-danger' },
    tint: { token: '--kynthos-danger-tint', label: 'Tint', use: 'Error callout backgrounds, badge fills', className: 'k:bg-danger-tint' },
    ink: { token: '--kynthos-danger-ink', label: 'Page text', use: 'Error text, icons, borders', className: 'k:text-danger-ink' },
    on: { token: '--kynthos-on-danger', label: 'On fill', use: 'Text on --kynthos-danger', className: 'k:text-on-danger' },
  },
];

export const neutralRoleTokens: TokenSample[] = [
  { token: '--kynthos-tooltip-bg', label: 'Tooltip background', use: 'Dark tooltip surface', className: 'k:bg-tooltip' },
  { token: '--kynthos-tooltip-fg', label: 'Tooltip text', use: 'Text on dark tooltips', className: 'k:text-tooltip-fg' },
  { token: '--kynthos-scrim', label: 'Scrim', use: 'Modal backdrop', className: 'k:bg-scrim' },
  { token: '--kynthos-media', label: 'Media', use: 'Image and video backing', className: 'k:bg-media' },
  { token: '--kynthos-on-media', label: 'On media', use: 'Text and icons on media', className: 'k:text-on-media' },
];

export interface ShadowSample {
  token: string;
  label: string;
  use: string;
  className: string;
}

export const shadowTokens: ShadowSample[] = [
  { token: '--kynthos-shadow-hairline', label: 'hairline', use: 'Control resting outline', className: 'k:shadow-hairline' },
  { token: '--kynthos-shadow-btn', label: 'btn', use: 'Buttons, secondary controls', className: 'k:shadow-btn' },
  { token: '--kynthos-shadow-card', label: 'card', use: 'Cards, grouped containers', className: 'k:shadow-card' },
  { token: '--kynthos-shadow-raised', label: 'raised', use: 'Raised panels', className: 'k:shadow-raised' },
  { token: '--kynthos-shadow-overlay', label: 'overlay', use: 'Menus, dialogs, overlays', className: 'k:shadow-overlay' },
  { token: '--kynthos-shadow-focus', label: 'focus', use: 'Focus ring (used with outline)', className: 'k:shadow-focus' },
  { token: '--kynthos-shadow-invalid', label: 'invalid', use: 'Invalid control outline', className: 'k:shadow-invalid' },
  { token: '--kynthos-shadow-inset-highlight', label: 'inset-highlight', use: 'Top highlight on dark buttons', className: 'k:shadow-inset-highlight' },
];

export interface RadiusSample {
  token: string;
  label: string;
  use: string;
  className: string;
}

export const radiusTokens: RadiusSample[] = [
  { token: '--kynthos-radius-chip', label: 'chip', use: 'Badges, inline buttons, small controls', className: 'k:rounded-chip' },
  { token: '--kynthos-radius-control', label: 'control', use: 'Buttons, inputs, selects', className: 'k:rounded-control' },
  { token: '--kynthos-radius-card', label: 'card', use: 'Cards, panels', className: 'k:rounded-card' },
  { token: '--kynthos-radius-window', label: 'window', use: 'Dialogs, drawers', className: 'k:rounded-window' },
  { token: '--kynthos-radius-full', label: 'full', use: 'Pills, dots, avatars', className: 'k:rounded-full' },
];

export interface SizeSample {
  token: string;
  label: string;
  px: string;
  className: string;
}

export const sizeTokens: SizeSample[] = [
  { token: '--kynthos-size-2xs', label: '2xs', px: '20px', className: 'k:h-control-2xs' },
  { token: '--kynthos-size-xs', label: 'xs', px: '24px', className: 'k:h-control-xs' },
  { token: '--kynthos-size-sm', label: 'sm', px: '28px', className: 'k:h-control-sm' },
  { token: '--kynthos-size-md', label: 'md', px: '32px', className: 'k:h-control-md' },
  { token: '--kynthos-size-lg', label: 'lg', px: '40px', className: 'k:h-control-lg' },
  { token: '--kynthos-size-xl', label: 'xl', px: '48px', className: 'k:h-control-xl' },
];

export interface ContrastPair {
  label: string;
  fg: string;
  bg: string;
  backdrop?: string;
  threshold: number;
}

export const contrastPairs: ContrastPair[] = [
  { label: 'ink / page', fg: '--kynthos-ink', bg: '--kynthos-page', threshold: 4.5 },
  { label: 'ink-2 / page', fg: '--kynthos-ink-2', bg: '--kynthos-page', threshold: 4.5 },
  { label: 'ink-3 / page', fg: '--kynthos-ink-3', bg: '--kynthos-page', threshold: 4.5 },
  { label: 'ink / surface', fg: '--kynthos-ink', bg: '--kynthos-surface', threshold: 4.5 },
  { label: 'ink-2 / surface', fg: '--kynthos-ink-2', bg: '--kynthos-surface', threshold: 4.5 },
  { label: 'ink-3 / surface', fg: '--kynthos-ink-3', bg: '--kynthos-surface', threshold: 4.5 },
  { label: 'ink-2 / inset', fg: '--kynthos-ink-2', bg: '--kynthos-inset', threshold: 4.5 },
  { label: 'ink-3 / inset', fg: '--kynthos-ink-3', bg: '--kynthos-inset', threshold: 4.5 },
  { label: 'ink-3 / field', fg: '--kynthos-ink-3', bg: '--kynthos-field', threshold: 4.5 },
  { label: 'accent-ink / page', fg: '--kynthos-accent-ink', bg: '--kynthos-page', threshold: 4.5 },
  { label: 'accent-ink / accent-tint', fg: '--kynthos-accent-ink', bg: '--kynthos-accent-tint', backdrop: '--kynthos-surface', threshold: 4.5 },
  { label: 'success-ink / success-tint', fg: '--kynthos-success-ink', bg: '--kynthos-success-tint', backdrop: '--kynthos-surface', threshold: 4.5 },
  { label: 'warning-ink / warning-tint', fg: '--kynthos-warning-ink', bg: '--kynthos-warning-tint', backdrop: '--kynthos-surface', threshold: 4.5 },
  { label: 'danger-ink / danger-tint', fg: '--kynthos-danger-ink', bg: '--kynthos-danger-tint', backdrop: '--kynthos-surface', threshold: 4.5 },
  { label: 'on-accent / accent', fg: '--kynthos-on-accent', bg: '--kynthos-accent', threshold: 4.5 },
  { label: 'on-accent / accent-hover', fg: '--kynthos-on-accent', bg: '--kynthos-accent-hover', threshold: 4.5 },
  { label: 'on-success / success', fg: '--kynthos-on-success', bg: '--kynthos-success', threshold: 4.5 },
  { label: 'on-warning / warning', fg: '--kynthos-on-warning', bg: '--kynthos-warning', threshold: 4.5 },
  { label: 'on-danger / danger', fg: '--kynthos-on-danger', bg: '--kynthos-danger', threshold: 4.5 },
  { label: 'on-danger / danger-hover', fg: '--kynthos-on-danger', bg: '--kynthos-danger-hover', threshold: 4.5 },
  { label: 'tooltip-fg / tooltip-bg', fg: '--kynthos-tooltip-fg', bg: '--kynthos-tooltip-bg', threshold: 4.5 },
];
