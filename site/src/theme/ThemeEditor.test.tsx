import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { ThemeEditor } from './ThemeEditor';
import { clearEditorOverrides } from './theme-editor';

afterEach(() => {
  clearEditorOverrides();
});

describe('主题编辑器', () => {
  it('读取基线后渲染四个颜色控件与半径滑杆', async () => {
    render(<ThemeEditor />);
    expect(await screen.findByLabelText('Accent')).toBeInTheDocument();
    expect(
      screen.getByLabelText('Surface', { selector: 'input[type="color"]' }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Field', { selector: 'input[type="color"]' })).toBeInTheDocument();
    expect(screen.getByLabelText('Ink 1')).toBeInTheDocument();
    expect(screen.getByLabelText('Radius')).toHaveValue('0.5');
  });

  it('修改颜色和半径写入 documentElement 覆盖，Reset 清除', async () => {
    render(<ThemeEditor />);
    const accent = await screen.findByLabelText('Accent');
    fireEvent.change(accent, { target: { value: '#123456' } });
    await waitFor(() =>
      expect(document.documentElement.style.getPropertyValue('--kynthos-accent')).toBe('#123456'),
    );

    fireEvent.change(screen.getByLabelText('Radius'), { target: { value: '1' } });
    await waitFor(() => {
      expect(document.documentElement.style.getPropertyValue('--kynthos-radius-control')).toBe(
        '1rem',
      );
      expect(document.documentElement.style.getPropertyValue('--kynthos-radius-card')).toBe(
        '1.125rem',
      );
    });

    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    await waitFor(() =>
      expect(document.documentElement.style.getPropertyValue('--kynthos-accent')).toBe(''),
    );
  });

  it('导出的 CSS 反映当前控件值', async () => {
    render(<ThemeEditor />);
    const accent = await screen.findByLabelText('Accent');
    fireEvent.change(accent, { target: { value: '#abcdef' } });
    // 代码块走 shiki 高亮，文本会被拆进多个 span，所以断言整棵树的文本而不是单个节点。
    await waitFor(() =>
      expect(document.body.textContent ?? '').toContain('--kynthos-accent: #abcdef;'),
    );
  });
});
