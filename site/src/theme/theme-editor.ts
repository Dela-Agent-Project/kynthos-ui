// 主题编辑器的纯数据层：读取当前 token 的解析值、生成 :root CSS。
// 覆盖只写 document.documentElement.style，不写 localStorage，也不改品牌选择。
import { readResolvedColor, type Rgba } from '@/lib/contrast';

export interface EditorState {
  accent: string;
  surface: string;
  field: string;
  ink: string;
  /** --kynthos-radius-control，单位 rem。 */
  radiusControl: number;
  /** --kynthos-radius-card，单位 rem；跟随 control 加 0.125。 */
  radiusCard: number;
}

export const EDITOR_COLOR_TOKENS = [
  { key: 'accent', label: 'Accent', token: '--kynthos-accent' },
  { key: 'surface', label: 'Surface', token: '--kynthos-surface' },
  { key: 'field', label: 'Field', token: '--kynthos-field' },
  { key: 'ink', label: 'Ink 1', token: '--kynthos-ink' },
] as const;

/** 半径范围与步进；0–1.5rem 覆盖圆角与胶囊之间的常见档位。 */
export const RADIUS_MIN = 0;
export const RADIUS_MAX = 1.5;
export const RADIUS_STEP = 0.125;

export function channelToHex(channel: number): string {
  return Math.round(Math.min(255, Math.max(0, channel))).toString(16).padStart(2, '0');
}

export function rgbToHex({ r, g, b }: Rgba): string {
  return `#${channelToHex(r)}${channelToHex(g)}${channelToHex(b)}`;
}

/** 读取一个 token 在当前品牌与主题下的真实颜色，返回 #rrggbb。 */
export function readTokenHex(token: string): string {
  return rgbToHex(readResolvedColor(token));
}

export function parseRadiusRem(value: string, fallback: number): number {
  const match = value.trim().match(/^([\d.]+)rem$/);
  if (!match?.[1]) return fallback;
  const parsed = Number(match[1]);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function readRadiusRem(token: string, fallback: number): number {
  if (typeof document === 'undefined') return fallback;
  const raw = getComputedStyle(document.documentElement).getPropertyValue(token);
  return parseRadiusRem(raw, fallback);
}

/** 当前品牌/明暗下的基线值；调用方负责先清掉覆盖。 */
export function readEditorState(): EditorState {
  const radiusControl = readRadiusRem('--kynthos-radius-control', 0.5);
  const radiusCard = readRadiusRem('--kynthos-radius-card', radiusControl + 0.125);
  return {
    accent: readTokenHex('--kynthos-accent'),
    surface: readTokenHex('--kynthos-surface'),
    field: readTokenHex('--kynthos-field'),
    ink: readTokenHex('--kynthos-ink'),
    radiusControl,
    radiusCard,
  };
}

export function isEditorStateEqual(a: EditorState, b: EditorState): boolean {
  return (
    a.accent === b.accent &&
    a.surface === b.surface &&
    a.field === b.field &&
    a.ink === b.ink &&
    a.radiusControl === b.radiusControl &&
    a.radiusCard === b.radiusCard
  );
}

/** 只写这两个半径 token；卡片比控件圆角多 0.125rem，保持原有层级关系。 */
export function editorRadiusPair(radiusControl: number): { control: number; card: number } {
  return { control: radiusControl, card: Math.round((radiusControl + 0.125) * 1000) / 1000 };
}

export function formatThemeCss(state: EditorState): string {
  return [
    ':root {',
    `  --kynthos-accent: ${state.accent};`,
    `  --kynthos-surface: ${state.surface};`,
    `  --kynthos-field: ${state.field};`,
    `  --kynthos-ink: ${state.ink};`,
    `  --kynthos-radius-control: ${state.radiusControl}rem;`,
    `  --kynthos-radius-card: ${state.radiusCard}rem;`,
    '}',
  ].join('\n');
}

export const OVERRIDE_TOKENS = [
  '--kynthos-accent',
  '--kynthos-surface',
  '--kynthos-field',
  '--kynthos-ink',
  '--kynthos-radius-control',
  '--kynthos-radius-card',
] as const;

export function applyEditorState(state: EditorState): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.style.setProperty('--kynthos-accent', state.accent);
  root.style.setProperty('--kynthos-surface', state.surface);
  root.style.setProperty('--kynthos-field', state.field);
  root.style.setProperty('--kynthos-ink', state.ink);
  root.style.setProperty('--kynthos-radius-control', `${state.radiusControl}rem`);
  root.style.setProperty('--kynthos-radius-card', `${state.radiusCard}rem`);
}

export function clearEditorOverrides(): void {
  if (typeof document === 'undefined') return;
  for (const token of OVERRIDE_TOKENS) {
    document.documentElement.style.removeProperty(token);
  }
}
