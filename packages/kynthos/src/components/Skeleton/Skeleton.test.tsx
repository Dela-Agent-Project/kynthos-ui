import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Skeleton } from './Skeleton';

describe('Skeleton', () => {
  it('默认渲染 chip 圆角，带稳定类名、data-slot 与 aria-hidden', () => {
    render(<Skeleton data-testid="skeleton" />);
    const skeleton = screen.getByTestId('skeleton');

    expect(skeleton.tagName).toBe('DIV');
    expect(skeleton).toHaveAttribute('aria-hidden', 'true');
    expect(skeleton).toHaveAttribute('data-slot', 'skeleton');
    expect(skeleton).toHaveAttribute('data-radius', 'chip');
    expect(skeleton).toHaveClass('kynthos-skeleton', 'k:rounded-chip');
  });

  it('radius 映射到对应圆角类，并反射为 data-radius', () => {
    const { rerender } = render(<Skeleton radius="card" data-testid="skeleton" />);
    expect(screen.getByTestId('skeleton')).toHaveAttribute('data-radius', 'card');
    expect(screen.getByTestId('skeleton')).toHaveClass('k:rounded-card');
    expect(screen.getByTestId('skeleton')).not.toHaveClass('k:rounded-chip');

    rerender(<Skeleton radius="full" data-testid="skeleton" />);
    expect(screen.getByTestId('skeleton')).toHaveAttribute('data-radius', 'full');
    expect(screen.getByTestId('skeleton')).toHaveClass('k:rounded-full');
    expect(screen.getByTestId('skeleton')).not.toHaveClass('k:rounded-card');
  });

  it('尺寸由 className 提供，className 与基础类合并', () => {
    render(<Skeleton className="k:h-4 k:w-32" data-testid="skeleton" />);
    const skeleton = screen.getByTestId('skeleton');

    expect(skeleton).toHaveClass('kynthos-skeleton', 'k:h-4', 'k:w-32');
    expect(skeleton).toHaveClass('k:rounded-chip');
  });

  it('带占位底色与脉冲动画，并在 reduced-motion 下停止', () => {
    render(<Skeleton data-testid="skeleton" />);
    const skeleton = screen.getByTestId('skeleton');

    expect(skeleton).toHaveClass('k:bg-fill', 'k:animate-pulse', 'k:motion-reduce:animate-none');
  });

  it('aria-hidden 固定为 true，透传的 aria-hidden={false} 被忽略', () => {
    render(<Skeleton aria-hidden={false} data-testid="skeleton" />);
    expect(screen.getByTestId('skeleton')).toHaveAttribute('aria-hidden', 'true');
  });

  it('其余 div 属性透传；没有 role，不进入 Tab 顺序', async () => {
    render(
      <>
        <Skeleton id="placeholder" data-testid="skeleton" />
        <button type="button">Next</button>
      </>,
    );
    const skeleton = screen.getByTestId('skeleton');

    expect(skeleton).toHaveAttribute('id', 'placeholder');
    expect(skeleton).not.toHaveAttribute('role');
    expect(skeleton).not.toHaveAttribute('tabindex');

    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Next' })).toHaveFocus();
    expect(skeleton).not.toHaveFocus();
  });

  it('放进 role="status" 区域时仍对读屏隐藏，加载文案由外围提供', () => {
    render(
      <div role="status">
        <span className="k:sr-only">Loading…</span>
        <Skeleton data-testid="skeleton" />
      </div>,
    );

    expect(screen.getByTestId('skeleton')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('status')).toHaveTextContent('Loading…');
  });
});
