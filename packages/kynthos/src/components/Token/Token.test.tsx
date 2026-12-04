import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Token } from './Token';

describe('Token', () => {
  it('渲染标签、默认尺寸与颜色，并写 data 反射', () => {
    const { container } = render(<Token label="React" />);
    const token = container.querySelector('[data-slot="token"]');
    expect(token?.tagName).toBe('SPAN');
    expect(token).toHaveAttribute('data-size', 'md');
    expect(token).toHaveAttribute('data-color', 'default');
    expect(token).toHaveClass('kynthos-token', 'k:bg-inset', 'k:rounded-chip');
    expect(token).toHaveTextContent('React');
  });

  it('语义色与尺寸档映射到既有 token 类', () => {
    const { container } = render(<Token color="success" label="Active" size="lg" />);
    const token = container.querySelector('[data-slot="token"]');
    expect(token).toHaveClass('k:bg-success-tint', 'k:text-success-ink', 'k:h-control-md');
  });

  it('onRemove 渲染具名移除按钮并回调', async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    render(<Token label="Math 101" onRemove={onRemove} />);
    const remove = screen.getByRole('button', { name: 'Remove Math 101' });
    await user.click(remove);
    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it('onClick 使用不可见按钮覆盖层，点击回调；禁用时拦截', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const { rerender } = render(<Token label="Filter: open" onClick={onClick} />);
    await user.click(screen.getByRole('button', { name: 'Filter: open' }));
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(<Token isDisabled label="Filter: open" onClick={onClick} />);
    await user.click(screen.getByRole('button', { name: 'Filter: open' }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Filter: open' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });

  it('href 渲染链接，外链补 target 与 rel', () => {
    const { container } = render(<Token href="https://example.com" label="Docs" />);
    const link = container.querySelector('[data-slot="token"]') as HTMLAnchorElement;
    expect(link.tagName).toBe('A');
    expect(link).toHaveAttribute('href', 'https://example.com');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noreferrer noopener');
  });

  it('icon、endContent 与隐藏标签', () => {
    const { container } = render(
      <Token
        endContent={<span data-testid="count">3</span>}
        icon={<svg data-testid="glyph" />}
        isLabelHidden
        label="Tagged"
      />,
    );
    expect(container.querySelector('[data-testid="count"]')).not.toBeNull();
    const iconWrap = container.querySelector('[data-testid="glyph"]')?.parentElement;
    expect(iconWrap).toHaveAttribute('aria-hidden', 'true');
    const label = Array.from(container.querySelectorAll('span')).find(
      (node) => node.textContent === 'Tagged',
    );
    expect(label).toHaveClass('k:sr-only');
  });

  it('description 写入 aria-description', () => {
    const { container } = render(<Token description="Selected filter" label="Open" />);
    expect(container.querySelector('[data-slot="token"]')).toHaveAttribute(
      'aria-description',
      'Selected filter',
    );
  });

  it('禁用的链接 Token 保留 role=link 与 Tab 停靠点，并统一 opacity-50', () => {
    const { container } = render(<Token href="/docs" isDisabled label="Docs" />);
    const link = container.querySelector('[data-slot="token"]') as HTMLAnchorElement;
    expect(link.tagName).toBe('A');
    expect(link).not.toHaveAttribute('href');
    expect(link).toHaveAttribute('aria-disabled', 'true');
    // 没有 href 的锚点不再是链接；role 与 tabIndex 保留可发现性。
    expect(link).toHaveAttribute('role', 'link');
    expect(link).toHaveAttribute('tabindex', '0');
    expect(screen.getByRole('link', { name: 'Docs' })).toBe(link);
    expect(link).toHaveClass('k:cursor-not-allowed', 'k:opacity-50');
    expect(link).not.toHaveClass('k:opacity-60');
  });
});
