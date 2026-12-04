import { beforeEach, describe, expect, it } from 'vitest';
import { applyAppearance, setBrand, setThemeMode } from './theme';

describe('外观状态落到 html', () => {
  beforeEach(() => {
    const root = document.documentElement;
    root.removeAttribute('data-kynthos-theme');
    root.removeAttribute('data-kynthos-brand');
    root.removeAttribute('data-theme');
    root.removeAttribute('data-brand');
    localStorage.clear();
  });

  it('品牌与明暗写到 tokens.css 认识的前缀属性', () => {
    setBrand('sand');
    setThemeMode('dark');
    const root = document.documentElement;
    expect(root.getAttribute('data-kynthos-brand')).toBe('sand');
    expect(root.getAttribute('data-kynthos-theme')).toBe('dark');
    expect(root.getAttribute('data-brand')).toBeNull();
    expect(root.getAttribute('data-theme')).toBeNull();
  });

  it('默认品牌 dela 不写 data-kynthos-brand', () => {
    setBrand('dela');
    applyAppearance();
    expect(document.documentElement.hasAttribute('data-kynthos-brand')).toBe(false);
  });
});
