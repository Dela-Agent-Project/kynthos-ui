import { describe, expect, it } from 'vitest';
import {
  editorRadiusPair,
  formatThemeCss,
  isEditorStateEqual,
  parseRadiusRem,
  rgbToHex,
  type EditorState,
} from './theme-editor';

const state: EditorState = {
  accent: '#2f6f5f',
  surface: '#fbfaf7',
  field: '#f1eee8',
  ink: '#24211c',
  radiusControl: 0.5,
  radiusCard: 0.625,
};

describe('主题编辑器数据层', () => {
  it('导出的 CSS 是 :root 形式，包含六个覆盖 token', () => {
    expect(formatThemeCss(state)).toBe(
      [
        ':root {',
        '  --kynthos-accent: #2f6f5f;',
        '  --kynthos-surface: #fbfaf7;',
        '  --kynthos-field: #f1eee8;',
        '  --kynthos-ink: #24211c;',
        '  --kynthos-radius-control: 0.5rem;',
        '  --kynthos-radius-card: 0.625rem;',
        '}',
      ].join('\n'),
    );
  });

  it('半径成对生成，卡片比控件多 0.125rem', () => {
    expect(editorRadiusPair(0)).toEqual({ control: 0, card: 0.125 });
    expect(editorRadiusPair(1.125)).toEqual({ control: 1.125, card: 1.25 });
  });

  it('解析 rem 半径，非 rem 回退', () => {
    expect(parseRadiusRem('0.625rem', 0.5)).toBe(0.625);
    expect(parseRadiusRem('12px', 0.5)).toBe(0.5);
    expect(parseRadiusRem('', 0.5)).toBe(0.5);
  });

  it('rgb 转 hex 并钳制通道', () => {
    expect(rgbToHex({ r: 47, g: 111, b: 95, a: 1 })).toBe('#2f6f5f');
    expect(rgbToHex({ r: -4, g: 300, b: 12.6, a: 1 })).toBe('#00ff0d');
  });

  it('比较基线判断是否处于覆盖状态', () => {
    expect(isEditorStateEqual(state, { ...state })).toBe(true);
    expect(isEditorStateEqual(state, { ...state, accent: '#000000' })).toBe(false);
    expect(isEditorStateEqual(state, { ...state, radiusControl: 0.75 })).toBe(false);
  });
});
