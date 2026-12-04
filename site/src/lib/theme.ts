// 外观状态：明暗模式 + 品牌主题。机制与 tokens.css 对齐——只设置
// <html data-kynthos-theme> / data-kynthos-brand，样式全部由 token 的 light-dark() 解析。
import { useSyncExternalStore } from 'react';

export type ThemeMode = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

const BRAND_IDS = ['dela', 'delight', 'graphite', 'aurora', 'ember', 'moss', 'sand'] as const;
export type BrandId = (typeof BRAND_IDS)[number];

export interface Appearance {
  mode: ThemeMode;
  brand: BrandId;
}

const THEME_KEY = 'kynthos-theme';
const BRAND_KEY = 'kynthos-brand';

const BRANDS: ReadonlyArray<{ id: BrandId; label: string; hint: string; note: string }> = [
  { id: 'dela', label: 'Dela', hint: 'Cool blue. The default brand.', note: 'Cool blue · Default' },
  { id: 'delight', label: 'Delight', hint: 'Paper and coral, drawn from Aesthetic_Profile.', note: 'Paper & coral' },
  { id: 'graphite', label: 'Graphite', hint: 'A monochrome counterpoint.', note: 'Monochrome' },
  { id: 'aurora', label: 'Aurora', hint: 'Glacier teal and cold light.', note: 'Glacier teal' },
  { id: 'ember', label: 'Ember', hint: 'Warm copper with a fireplace glow.', note: 'Warm copper' },
  { id: 'moss', label: 'Moss', hint: 'Deep forest green, quiet and grounded.', note: 'Forest green' },
  { id: 'sand', label: 'Sand', hint: 'Desert gold with dark type on fills.', note: 'Desert gold' },
];

function readMode(): ThemeMode {
  if (typeof localStorage === 'undefined') return 'system';
  const stored = localStorage.getItem(THEME_KEY);
  return stored === 'light' || stored === 'dark' || stored === 'system' ? stored : 'system';
}

function readBrand(): BrandId {
  if (typeof localStorage === 'undefined') return 'dela';
  const stored = localStorage.getItem(BRAND_KEY);
  return (BRAND_IDS as ReadonlyArray<string>).includes(stored ?? '')
    ? (stored as BrandId)
    : 'dela';
}

let appearance: Appearance = { mode: readMode(), brand: readBrand() };
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): Appearance {
  return appearance;
}

/** 解析当前模式：system 时看系统偏好。 */
export function resolveTheme(mode: ThemeMode): ResolvedTheme {
  if (mode !== 'system') return mode;
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/** 把状态落到 <html>；main.tsx 启动时调用一次。 */
export function applyAppearance() {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const resolved = resolveTheme(appearance.mode);
  // 必须写带 kynthos 前缀的属性：tokens.css 只认 data-kynthos-theme /
  // data-kynthos-brand；写成 data-theme / data-brand 时品牌完全不会生效。
  root.dataset.kynthosTheme = resolved;
  root.style.colorScheme = resolved;
  if (appearance.brand === 'dela') delete root.dataset.kynthosBrand;
  else root.dataset.kynthosBrand = appearance.brand;
}

export function setThemeMode(mode: ThemeMode) {
  appearance = { ...appearance, mode };
  try {
    localStorage.setItem(THEME_KEY, mode);
  } catch {
    /* 隐私模式下只影响持久化，不影响本次会话。 */
  }
  applyAppearance();
  emit();
}

export function setBrand(brand: BrandId) {
  appearance = { ...appearance, brand };
  try {
    localStorage.setItem(BRAND_KEY, brand);
  } catch {
    /* 同上。 */
  }
  applyAppearance();
  emit();
}

export function useAppearance(): Appearance & { resolved: ResolvedTheme } {
  const state = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  return { ...state, resolved: resolveTheme(state.mode) };
}

export { BRANDS };

if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  media.addEventListener('change', () => {
    if (appearance.mode === 'system') {
      applyAppearance();
      emit();
    }
  });
}
