import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Badge } from './Badge';

describe('Badge', () => {
  it('默认渲染 status/neutral/xs，并带稳定类名与 data 反射', () => {
    render(<Badge data-testid="badge">已连接</Badge>);
    const badge = screen.getByTestId('badge');

    expect(badge.tagName).toBe('SPAN');
    expect(badge).toHaveClass('kynthos-badge');
    expect(badge).toHaveAttribute('data-slot', 'badge');
    expect(badge).toHaveAttribute('data-variant', 'status');
    expect(badge).toHaveAttribute('data-tone', 'neutral');
    expect(badge).toHaveAttribute('data-size', 'xs');
    expect(badge).toHaveAttribute('data-dot', 'true');
    expect(badge).toHaveClass('k:bg-inset', 'k:text-ink-2', 'k:h-control-xs', 'k:rounded-full');
  });

  it('tone 反射到 data-tone，并换成对应的弱底与文字角色', () => {
    render(
      <Badge tone="danger" data-testid="badge">
        失败
      </Badge>,
    );
    const badge = screen.getByTestId('badge');
    expect(badge).toHaveAttribute('data-tone', 'danger');
    expect(badge).toHaveClass('k:bg-danger-tint', 'k:text-danger-ink');
  });

  it('size 取 2xs 时高度用 h-control-2xs', () => {
    render(
      <Badge size="2xs" data-testid="badge">
        草稿
      </Badge>,
    );
    expect(screen.getByTestId('badge')).toHaveAttribute('data-size', '2xs');
    expect(screen.getByTestId('badge')).toHaveClass('k:h-control-2xs');
  });

  it('圆点默认渲染且 aria-hidden；dot={false} 时移除', () => {
    const { rerender } = render(<Badge data-testid="badge">已连接</Badge>);
    const dot = screen.getByTestId('badge').querySelector('[data-slot="badge-dot"]');
    expect(dot).not.toBeNull();
    expect(dot).toHaveAttribute('aria-hidden', 'true');

    rerender(
      <Badge data-testid="badge" dot={false}>
        已连接
      </Badge>,
    );
    expect(screen.getByTestId('badge').querySelector('[data-slot="badge-dot"]')).toBeNull();
    expect(screen.getByTestId('badge')).not.toHaveAttribute('data-dot');
  });

  it('count 渲染数字；label 用 sr-only 文本提供完整可访问名', () => {
    render(<Badge variant="count" count={3} label="3 条未读通知" data-testid="badge" />);
    const badge = screen.getByTestId('badge');

    expect(badge).toHaveTextContent('3');
    expect(badge.querySelector('[aria-hidden="true"]')).toHaveTextContent('3');
    expect(badge.querySelector('[class~="k:sr-only"]')).toHaveTextContent('3 条未读通知');
    expect(badge).not.toHaveAttribute('aria-label');
    expect(badge).toHaveAttribute('data-variant', 'count');
    expect(badge).toHaveClass('k:bg-ink', 'k:text-surface', 'k:tabular-nums', 'k:min-w-control-2xs');
  });

  it('count 超过 99 显示 99+，99 仍然显示原值', () => {
    const { rerender } = render(
      <Badge variant="count" count={128} label="128 条未读通知" data-testid="badge" />,
    );
    expect(screen.getByTestId('badge')).toHaveTextContent('99+');

    rerender(<Badge variant="count" count={99} label="99 条未读通知" data-testid="badge" />);
    expect(screen.getByTestId('badge')).toHaveTextContent('99');
  });

  it('count 缺少 label 时只留数字文本，不做无意义的隐藏', () => {
    render(<Badge variant="count" count={5} data-testid="badge" />);
    const badge = screen.getByTestId('badge');
    expect(badge).not.toHaveAttribute('aria-label');
    expect(badge.querySelector('[aria-hidden="true"]')).toBeNull();
    expect(badge).toHaveTextContent('5');
  });

  it('children 原样透传（含嵌套元素）', () => {
    render(
      <Badge>
        待办 <span>2</span>
      </Badge>,
    );
    const badge = screen.getByText(/待办/);
    expect(badge).toHaveTextContent('待办 2');
  });

  it('className 合并、span 属性透传；不是伪按钮', () => {
    render(
      <Badge className="k:ml-2" title="状态" data-testid="badge">
        已连接
      </Badge>,
    );
    const badge = screen.getByTestId('badge');
    expect(badge).toHaveClass('kynthos-badge', 'k:ml-2');
    expect(badge).toHaveAttribute('title', '状态');
    expect(badge).not.toHaveAttribute('role');
    expect(badge).not.toHaveAttribute('tabindex');
  });

  it('不可聚焦，Tab 直接跳过到下一个可交互元素', async () => {
    render(
      <>
        <Badge data-testid="badge">已连接</Badge>
        <button type="button">下一步</button>
      </>,
    );

    await userEvent.tab();
    expect(screen.getByRole('button', { name: '下一步' })).toHaveFocus();
    expect(screen.getByTestId('badge')).not.toHaveFocus();
  });
});
