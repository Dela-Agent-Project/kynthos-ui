import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Pagination } from './Pagination';

describe('Pagination', () => {
  it('pages 变体渲染页码窗口，当前页带 aria-current', () => {
    render(<Pagination page={3} totalItems={200} pageSize={10} onChange={() => {}} />);
    expect(screen.getByRole('navigation', { name: 'Pagination' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Page 3' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: 'Page 1' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Page 20' })).toBeInTheDocument();
  });

  it('点击页码、上一页与下一页报告新页，首尾禁用', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Pagination page={2} totalPages={5} onChange={onChange} />);
    await user.click(screen.getByRole('button', { name: 'Page 4' }));
    expect(onChange).toHaveBeenLastCalledWith(4);
    await user.click(screen.getByRole('button', { name: 'Next page' }));
    expect(onChange).toHaveBeenLastCalledWith(3);
    await user.click(screen.getByRole('button', { name: 'Previous page' }));
    expect(onChange).toHaveBeenLastCalledWith(1);
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeEnabled();
  });

  it('第 1 页禁用上一页，末页禁用下一页', () => {
    const { rerender } = render(
      <Pagination page={1} totalPages={5} onChange={() => {}} />,
    );
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled();
    rerender(<Pagination page={5} totalPages={5} onChange={() => {}} />);
    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
  });

  it('页数很多时用省略号收拢，step 大于 1 时按钮名字反映步长', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Pagination page={10} totalPages={30} onChange={onChange} step={5} />);
    expect(screen.getAllByText('…').length).toBeGreaterThan(0);
    await user.click(screen.getByRole('button', { name: 'Next 5 pages' }));
    expect(onChange).toHaveBeenLastCalledWith(15);
    await user.click(screen.getByRole('button', { name: 'Previous 5 pages' }));
    expect(onChange).toHaveBeenLastCalledWith(5);
  });

  it('越界的步进钳制到首页/末页', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Pagination page={28} totalPages={30} onChange={onChange} step={5} />);
    await user.click(screen.getByRole('button', { name: 'Next 5 pages' }));
    expect(onChange).toHaveBeenLastCalledWith(30);
  });

  it('窄屏不换行：导航整体单行，溢出时在内部横向滚动', () => {
    render(<Pagination page={3} totalItems={200} pageSize={10} onChange={() => {}} />);
    const nav = screen.getByRole('navigation', { name: 'Pagination' });
    expect(nav).toHaveClass('k:flex-nowrap', 'k:min-w-0', 'k:overflow-x-auto');
    expect(nav).not.toHaveClass('k:flex-wrap');

    // 控件组保持自身宽度，由导航容器滚动；下一页不会单独掉到第二行。
    const group = nav.firstElementChild as HTMLElement;
    expect(group).toHaveClass('k:flex', 'k:shrink-0');
    const next = screen.getByRole('button', { name: 'Next page' });
    expect(group).toContainElement(next);
    expect(next).toBeEnabled();
  });

  it('count 变体给出条目区间读数', () => {
    render(
      <Pagination page={3} totalItems={95} pageSize={10} variant="count" onChange={() => {}} />,
    );
    expect(screen.getByText('21–30 of 95')).toBeInTheDocument();
  });

  it('compact 变体给出 Page X of Y，hasFirstLast 才显示首页末页', () => {
    const { rerender } = render(
      <Pagination page={2} totalPages={8} variant="compact" onChange={() => {}} />,
    );
    expect(screen.getByText('Page 2 of 8')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'First page' })).not.toBeInTheDocument();
    rerender(<Pagination page={2} totalPages={8} variant="compact" hasFirstLast onChange={() => {}} />);
    expect(screen.getByRole('button', { name: 'First page' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Last page' })).toBeInTheDocument();
  });

  it('dots 变体的活动点带 aria-current 并有 24px 热区，点阵允许换行', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Pagination page={2} totalPages={4} variant="dots" onChange={onChange} />);
    const active = screen.getByRole('button', { name: 'Page 2' });
    expect(active).toHaveAttribute('aria-current', 'page');
    expect(active.className).toContain('k:size-control-xs');
    const dotList = active.closest('ol');
    expect(dotList).toHaveClass('k:flex', 'k:flex-wrap');
    await user.click(screen.getByRole('button', { name: 'Page 4' }));
    expect(onChange).toHaveBeenLastCalledWith(4);
  });

  it('onValueChange 是正式回调，onChange 兼容别名只在它缺省时生效', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const onChange = vi.fn();
    render(
      <Pagination page={2} onChange={onChange} onValueChange={onValueChange} totalPages={5} />,
    );
    await user.click(screen.getByRole('button', { name: 'Next page' }));
    expect(onValueChange).toHaveBeenLastCalledWith(3);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('input 变体在 Enter 与失焦时钳制页码', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Pagination page={2} totalPages={9} variant="input" onChange={onChange} />);
    const input = screen.getByRole('spinbutton', { name: 'Page' });
    await user.clear(input);
    await user.type(input, '7{Enter}');
    expect(onChange).toHaveBeenLastCalledWith(7);
    await user.clear(input);
    await user.type(input, '99');
    await user.tab();
    expect(onChange).toHaveBeenLastCalledWith(9);
    expect(input).toHaveValue(9);
  });

  it('每页条数选择器报告变化并回到第 1 页', async () => {
    const user = userEvent.setup();
    const onPageSizeChange = vi.fn();
    const onChange = vi.fn();
    render(
      <Pagination
        page={3}
        totalItems={100}
        pageSize={10}
        pageSizeOptions={[10, 25, 50]}
        onPageSizeChange={onPageSizeChange}
        onChange={onChange}
      />,
    );
    await user.selectOptions(screen.getByRole('combobox', { name: 'Per page' }), '25');
    expect(onPageSizeChange).toHaveBeenCalledWith(25);
    expect(onChange).toHaveBeenCalledWith(1);
  });

  it('md 的页码输入框与每页选择器跟按钮同为 32px，sm 为 28px', () => {
    const { rerender } = render(
      <Pagination
        page={2}
        totalPages={9}
        variant="input"
        pageSizeOptions={[10, 25]}
        onChange={() => {}}
      />,
    );
    expect(screen.getByRole('spinbutton', { name: 'Page' })).toHaveClass('k:h-control-md');
    expect(screen.getByRole('combobox', { name: 'Per page' })).toHaveClass('k:h-control-md');

    rerender(
      <Pagination
        page={2}
        totalPages={9}
        variant="input"
        pageSizeOptions={[10, 25]}
        size="sm"
        onChange={() => {}}
      />,
    );
    expect(screen.getByRole('spinbutton', { name: 'Page' })).toHaveClass('k:h-control-sm');
    expect(screen.getByRole('combobox', { name: 'Per page' })).toHaveClass('k:h-control-sm');
  });

  it('isDisabled 禁用全部按钮与输入', () => {
    render(
      <Pagination page={2} totalPages={5} variant="input" isDisabled onChange={() => {}} />,
    );
    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
    expect(screen.getByRole('spinbutton', { name: 'Page' })).toBeDisabled();
  });

  it('横向溢出时 nav 进入 Tab 序，键盘用户能滚动', () => {
    const OriginalResizeObserver = globalThis.ResizeObserver;
    let resizeCallback: (() => void) | null = null;
    globalThis.ResizeObserver = class {
      constructor(callback: () => void) {
        resizeCallback = callback;
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver;

    try {
      render(<Pagination page={1} totalPages={5} isDisabled onChange={() => {}} />);
      const nav = screen.getByRole('navigation', { name: 'Pagination' });
      expect(nav).not.toHaveAttribute('tabindex');
      expect(nav).not.toHaveAttribute('data-overflowing');

      Object.defineProperty(nav, 'scrollWidth', { configurable: true, value: 900 });
      Object.defineProperty(nav, 'clientWidth', { configurable: true, value: 320 });
      act(() => {
        resizeCallback?.();
      });

      expect(nav).toHaveAttribute('tabindex', '0');
      expect(nav).toHaveAttribute('data-overflowing', 'true');
    } finally {
      globalThis.ResizeObserver = OriginalResizeObserver;
    }
  });
});
