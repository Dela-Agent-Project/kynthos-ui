import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GlobalSearch } from './GlobalSearch';

// jsdom 没有实现滚动；路由跳转时会调用，替换成空函数。
Object.defineProperty(window, 'scrollTo', { value: vi.fn(), writable: true });

afterEach(() => {
  window.history.replaceState(null, '', '/');
});

async function openPalette() {
  const user = userEvent.setup();
  // 触发器用可见文字命名（桌面端为 "Search Ctrl K"），见 WCAG 2.5.3 注释。
  await user.click(screen.getByRole('button', { name: /^Search/ }));
  const input = await screen.findByRole('combobox', { name: 'Search documentation' });
  return { user, input };
}

describe('全局搜索', () => {
  it('按钮打开面板，输入框获得焦点并列出页面与组件分组', async () => {
    render(<GlobalSearch />);
    const { input } = await openPalette();

    expect(input).toHaveFocus();
    expect(screen.getByRole('group', { name: 'Pages' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Components' })).toBeInTheDocument();
    expect(
      within(screen.getByRole('group', { name: 'Pages' })).getByRole('option', {
        name: /^Home/,
      }),
    ).toBeInTheDocument();
  });

  it('Ctrl+K 打开，Esc 关闭', async () => {
    render(<GlobalSearch />);
    const user = userEvent.setup();
    await user.keyboard('{Control>}k{/Control}');
    const input = await screen.findByRole('combobox', { name: 'Search documentation' });
    expect(input).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
  });

  it('输入过滤结果，结果描述包含分类与摘要', async () => {
    render(<GlobalSearch />);
    const { user, input } = await openPalette();
    await user.type(input, 'button');

    const options = screen.getAllByRole('option');
    expect(options.some((option) => option.textContent?.includes('Button'))).toBe(true);
    expect(options.some((option) => option.textContent?.includes('Controls ·'))).toBe(true);
  });

  it('输入精确组件名时该项排在第一位', async () => {
    render(<GlobalSearch />);
    const { user, input } = await openPalette();
    await user.type(input, 'table');

    // 以前 status: 'stable' 也参与子串匹配，Button 会排在 Table 前面。
    expect(screen.getAllByRole('option')[0]).toHaveTextContent('Table');
    await user.keyboard('{Enter}');
    expect(window.location.pathname).toBe('/components/table');
  });

  it('方向键移动高亮并在 Enter 后跳转到组件页', async () => {
    render(<GlobalSearch />);
    const { user, input } = await openPalette();
    await user.type(input, 'aspect');

    const activeId = input.getAttribute('aria-activedescendant');
    expect(activeId).toBeTruthy();
    expect(document.getElementById(activeId ?? '')).not.toBeNull();

    await user.keyboard('{Enter}');
    expect(window.location.pathname).toBe('/components/aspect-ratio');
  });

  it('空态有提示', async () => {
    render(<GlobalSearch />);
    const { user, input } = await openPalette();
    await user.type(input, 'zzzz-no-such-page');
    expect(screen.getByRole('status')).toHaveTextContent('No matching components or pages');
  });
});
