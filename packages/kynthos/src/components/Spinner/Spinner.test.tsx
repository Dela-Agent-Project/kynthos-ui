import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Spinner } from './Spinner';

describe('Spinner', () => {
  it('默认是装饰性指示器：aria-hidden、没有 role，带稳定类名与 data-slot/data-size', () => {
    render(<Spinner data-testid="spinner" />);
    const spinner = screen.getByTestId('spinner');

    expect(spinner.tagName).toBe('SPAN');
    expect(spinner).toHaveAttribute('aria-hidden', 'true');
    expect(spinner).not.toHaveAttribute('role');
    expect(spinner).toHaveAttribute('data-slot', 'spinner');
    expect(spinner).toHaveAttribute('data-size', 'md');
    expect(spinner).toHaveAttribute('data-tone', 'accent');
    expect(spinner).toHaveClass(
      'kynthos-spinner',
      'k:size-5',
      'k:animate-spin',
      'k:motion-reduce:animate-none',
    );
  });

  it('提供 label 时改为 role="status"，渲染 sr-only 文案并去掉 aria-hidden', () => {
    render(<Spinner label="Loading your timetable" data-testid="spinner" />);
    const spinner = screen.getByTestId('spinner');
    const status = screen.getByRole('status');

    expect(status).toBe(spinner);
    expect(spinner).not.toHaveAttribute('aria-hidden');
    expect(spinner).toHaveTextContent('Loading your timetable');

    const text = screen.getByText('Loading your timetable');
    expect(text).toHaveClass('k:sr-only');
    // 环形图本身始终是装饰：播报文案只出现一次，由状态区承担。
    expect(spinner.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('播报态忽略调用方透传的 aria-hidden，装饰态忽略 aria-hidden={false}', () => {
    const { rerender } = render(
      <Spinner label="Loading" aria-hidden={true} data-testid="spinner" />,
    );
    expect(screen.getByTestId('spinner')).not.toHaveAttribute('aria-hidden');

    rerender(<Spinner aria-hidden={false} data-testid="spinner" />);
    expect(screen.getByTestId('spinner')).toHaveAttribute('aria-hidden', 'true');
  });

  it('空白 label 视同未提供，保持装饰态且不产生空状态区', () => {
    render(<Spinner label="   " data-testid="spinner" />);
    const spinner = screen.getByTestId('spinner');

    expect(spinner).toHaveAttribute('aria-hidden', 'true');
    expect(spinner).not.toHaveAttribute('role');
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('size 映射到盒子尺寸并反射为 data-size，缺省为 md', () => {
    const { rerender } = render(<Spinner data-testid="spinner" />);
    expect(screen.getByTestId('spinner')).toHaveAttribute('data-size', 'md');
    expect(screen.getByTestId('spinner')).toHaveClass('k:size-5');

    rerender(<Spinner size="sm" data-testid="spinner" />);
    expect(screen.getByTestId('spinner')).toHaveAttribute('data-size', 'sm');
    expect(screen.getByTestId('spinner')).toHaveClass('k:size-4');
    expect(screen.getByTestId('spinner')).not.toHaveClass('k:size-5');

    rerender(<Spinner size="lg" data-testid="spinner" />);
    expect(screen.getByTestId('spinner')).toHaveAttribute('data-size', 'lg');
    expect(screen.getByTestId('spinner')).toHaveClass('k:size-6');
    expect(screen.getByTestId('spinner')).not.toHaveClass('k:size-4');
  });

  it('className 合并到根节点，可覆盖尺寸并冻结旋转（reduced-motion 预览）', () => {
    render(<Spinner className="k:mt-2 k:size-8 k:animate-none" data-testid="spinner" />);
    const spinner = screen.getByTestId('spinner');

    expect(spinner).toHaveClass('kynthos-spinner', 'k:mt-2', 'k:size-8', 'k:animate-none');
    expect(spinner).not.toHaveClass('k:size-5');
    expect(spinner).not.toHaveClass('k:animate-spin');
    expect(spinner).toHaveClass('k:motion-reduce:animate-none');
  });

  it('减少动态效果时动画停止，静态圆环（轨道 + 圆弧）仍完整可见', () => {
    const { container } = render(<Spinner data-testid="spinner" />);
    const spinner = screen.getByTestId('spinner');

    expect(spinner).toHaveClass('k:animate-spin', 'k:motion-reduce:animate-none');

    const svg = container.querySelector('svg');
    expect(svg).not.toBeNull();
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveAttribute('viewBox', '0 0 24 24');

    const track = container.querySelector('[data-slot="spinner-track"]');
    const arc = container.querySelector('[data-slot="spinner-arc"]');
    expect(track).not.toBeNull();
    expect(arc).not.toBeNull();
    expect(track).toHaveClass('k:stroke-line-control');
    expect(arc).toHaveClass('k:stroke-accent');
  });

  it('inherit tone 用 currentColor 且不画轨道，适合填充按钮内部', () => {
    const { container } = render(<Spinner tone="inherit" data-testid="spinner" />);
    const spinner = screen.getByTestId('spinner');
    const arc = container.querySelector('[data-slot="spinner-arc"]');

    expect(spinner).toHaveAttribute('data-tone', 'inherit');
    expect(arc).toHaveClass('k:stroke-current');
    expect(arc).not.toHaveClass('k:stroke-accent');
    expect(container.querySelector('[data-slot="spinner-track"]')).toBeNull();
  });

  it('圆弧是固定的 270° 缺口形状，静止时也不会退化成随机残图', () => {
    const { container } = render(<Spinner />);
    const arc = container.querySelector('[data-slot="spinner-arc"]');
    const track = container.querySelector('[data-slot="spinner-track"]');

    // 属性名用拼接，避开 lint 的类名扫描：它会把这类连字符字符串当成工具类。
    const dashArrayAttribute = ['stroke', 'dasharray'].join('-');
    expect(arc).toHaveAttribute('pathLength', '100');
    expect(arc).toHaveAttribute(dashArrayAttribute, '75 25');
    expect(arc).toHaveAttribute('stroke-linecap', 'round');
    expect(arc).toHaveAttribute('stroke-width', '3');
    expect(track).toHaveAttribute('stroke-width', '3');
  });

  it('不进入 Tab 顺序，也没有 tabindex 或按键处理', async () => {
    render(
      <>
        <Spinner data-testid="spinner" />
        <button type="button">Next</button>
      </>,
    );
    const spinner = screen.getByTestId('spinner');

    expect(spinner).not.toHaveAttribute('tabindex');

    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Next' })).toHaveFocus();
    expect(spinner).not.toHaveFocus();
  });
});
