import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StatusDot } from './StatusDot';

describe('StatusDot', () => {
  it('渲染具名 role="img" 的状态点并反射 variant', () => {
    render(<StatusDot label="Operational" variant="success" />);
    const dot = screen.getByRole('img', { name: 'Operational' });
    expect(dot).toHaveClass('kynthos-status-dot');
    expect(dot).toHaveAttribute('data-variant', 'success');
    expect(dot).toHaveClass('k:text-success-ink');
  });

  it('五种语义色各自映射到 ink token', () => {
    const variants = [
      ['success', 'k:text-success-ink'],
      ['warning', 'k:text-warning-ink'],
      ['error', 'k:text-danger-ink'],
      ['accent', 'k:text-accent-ink'],
      ['neutral', 'k:text-ink-3'],
    ] as const;
    for (const [variant, className] of variants) {
      const { unmount } = render(<StatusDot label={variant} variant={variant} />);
      expect(screen.getByRole('img', { name: variant })).toHaveClass(className);
      unmount();
    }
  });

  it('isPulsing 渲染脉冲层，reduced-motion 下停用动画', () => {
    render(<StatusDot isPulsing label="Syncing" variant="accent" />);
    const pulse = document.querySelector('[data-slot="status-dot-pulse"]');
    expect(pulse).not.toBeNull();
    expect(pulse).toHaveClass('k:animate-ping');
    expect(pulse).toHaveClass('k:motion-reduce:animate-none');
    expect(pulse).toHaveAttribute('aria-hidden', 'true');
  });

  it('自定义图标替代实心点', () => {
    render(
      <StatusDot icon={<span data-testid="custom-dot" />} label="Custom" variant="neutral" />,
    );
    expect(screen.getByTestId('custom-dot')).toBeInTheDocument();
  });

  it('只有带 tooltip 的状态点可聚焦，纯状态点不增加 Tab 停靠点', () => {
    const { unmount } = render(
      <StatusDot label="Last deploy" tooltip="Deployed 2 hours ago" variant="success" />,
    );
    const dot = screen.getByRole('img', { name: 'Last deploy' });
    expect(dot).toHaveAttribute('tabindex', '0');
    dot.focus();
    expect(dot).toHaveFocus();
    expect(dot).toHaveClass('k:focus-visible:outline-accent');
    unmount();

    render(<StatusDot label="Operational" variant="success" />);
    expect(screen.getByRole('img', { name: 'Operational' })).not.toHaveAttribute('tabindex');
  });
});
