import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ProgressBar } from './ProgressBar';

describe('ProgressBar', () => {
  it('渲染带可访问名的 progressbar，默认 accent/sm 并反射 data-*', () => {
    render(<ProgressBar value={40} label="Uploading term-paper.pdf" data-testid="bar" />);
    const bar = screen.getByTestId('bar');

    expect(screen.getByRole('progressbar')).toBe(bar);
    expect(bar).toHaveAccessibleName('Uploading term-paper.pdf');
    expect(bar).toHaveClass('kynthos-progress-bar');
    expect(bar).toHaveAttribute('data-slot', 'progress-bar');
    expect(bar).toHaveAttribute('aria-valuemin', '0');
    expect(bar).toHaveAttribute('aria-valuemax', '100');
    expect(bar).toHaveAttribute('aria-valuenow', '40');
    expect(bar).toHaveAttribute('data-tone', 'accent');
    expect(bar).toHaveAttribute('data-size', 'sm');
    expect(bar).not.toHaveAttribute('data-indeterminate');

    const label = screen.getByText('Uploading term-paper.pdf');
    expect(label).toHaveClass('k:text-sm', 'k:text-ink');
    expect(label).not.toHaveClass('k:sr-only');
  });

  it('轨道与填充使用约定的类名，填充宽度按百分比内联设置', () => {
    render(<ProgressBar value={40} label="Uploading" data-testid="bar" />);
    const bar = screen.getByTestId('bar');

    const track = bar.querySelector('[data-slot="progress-bar-track"]');
    expect(track).toHaveClass(
      'k:overflow-hidden',
      'k:rounded-full',
      'k:border',
      'k:border-line-control',
      'k:bg-surface',
      'k:h-1.5',
    );

    const fill = bar.querySelector('[data-slot="progress-bar-fill"]');
    expect(fill).toHaveClass(
      'k:h-full',
      'k:rounded-full',
      'k:bg-accent',
      'k:transition-all',
      'k:duration-slow',
      'k:ease-out-strong',
      'k:motion-reduce:transition-none',
    );
    expect(fill).toHaveStyle({ width: '40%' });
  });

  it('showValue 显示百分比且 aria-hidden，可访问名仍只有 label', () => {
    render(<ProgressBar value={64} label="Backing up notes" showValue />);
    const valueText = screen.getByText('64%');

    expect(valueText).toHaveAttribute('aria-hidden', 'true');
    expect(valueText).toHaveClass('k:shrink-0', 'k:text-xs', 'k:tabular-nums', 'k:text-ink-3');
    expect(screen.getByRole('progressbar')).toHaveAccessibleName('Backing up notes');
  });

  it('取整向下：99.6% 显示 99%，只有完成时才显示 100%', () => {
    const { rerender } = render(<ProgressBar value={99.6} label="Archiving" showValue />);
    expect(screen.getByText('99%')).toBeInTheDocument();
    expect(screen.queryByText('100%')).not.toBeInTheDocument();

    rerender(<ProgressBar value={100} label="Archiving" showValue />);
    expect(screen.getByText('100%')).toBeInTheDocument();
  });

  it('value 超出范围或非有限时夹到 0..max 并按 0 处理', () => {
    const { rerender } = render(<ProgressBar value={150} label="Uploading" data-testid="bar" />);
    expect(screen.getByTestId('bar')).toHaveAttribute('aria-valuenow', '100');
    expect(screen.getByTestId('bar').querySelector('[data-slot="progress-bar-fill"]')).toHaveStyle({
      width: '100%',
    });

    rerender(<ProgressBar value={-20} label="Uploading" data-testid="bar" />);
    expect(screen.getByTestId('bar')).toHaveAttribute('aria-valuenow', '0');
    expect(screen.getByTestId('bar').querySelector('[data-slot="progress-bar-fill"]')).toHaveStyle({
      width: '0%',
    });

    rerender(<ProgressBar value={Number.NaN} label="Uploading" data-testid="bar" />);
    expect(screen.getByTestId('bar')).toHaveAttribute('aria-valuenow', '0');
    expect(screen.getByTestId('bar').querySelector('[data-slot="progress-bar-fill"]')).toHaveStyle({
      width: '0%',
    });
  });

  it('按 max 换算百分比，并透出有效的 aria-valuemax', () => {
    render(<ProgressBar value={50} max={200} label="Storage" showValue />);
    const bar = screen.getByRole('progressbar');

    expect(bar).toHaveAttribute('aria-valuemax', '200');
    expect(bar).toHaveAttribute('aria-valuenow', '50');
    expect(screen.getByText('25%')).toBeInTheDocument();
  });

  it('max 为 0、负数或 NaN 时回退到 100', () => {
    const { rerender } = render(<ProgressBar value={50} max={0} label="Scale" data-testid="bar" />);
    expect(screen.getByTestId('bar')).toHaveAttribute('aria-valuemax', '100');
    expect(screen.getByTestId('bar')).toHaveAttribute('aria-valuenow', '50');
    expect(screen.getByTestId('bar').querySelector('[data-slot="progress-bar-fill"]')).toHaveStyle({
      width: '50%',
    });

    rerender(<ProgressBar value={50} max={-10} label="Scale" data-testid="bar" />);
    expect(screen.getByTestId('bar')).toHaveAttribute('aria-valuemax', '100');
    expect(screen.getByTestId('bar')).toHaveAttribute('aria-valuenow', '50');

    rerender(<ProgressBar value={50} max={Number.NaN} label="Scale" data-testid="bar" />);
    expect(screen.getByTestId('bar')).toHaveAttribute('aria-valuemax', '100');
    expect(screen.getByTestId('bar')).toHaveAttribute('aria-valuenow', '50');
  });

  it('indeterminate 省略 aria-valuenow，宽度固定 40% 且不使用 value', () => {
    render(<ProgressBar value={90} label="Preparing preview" indeterminate showValue />);
    const bar = screen.getByRole('progressbar');

    expect(bar).toHaveAttribute('data-indeterminate', 'true');
    expect(bar).not.toHaveAttribute('aria-valuenow');
    expect(bar).toHaveAttribute('aria-valuemin', '0');
    expect(bar).toHaveAttribute('aria-valuemax', '100');
    expect(bar).toHaveAccessibleName('Preparing preview');

    const fill = bar.querySelector('[data-slot="progress-bar-fill"]');
    expect(fill).toHaveStyle({ width: '40%' });
    expect(fill).toHaveClass('k:animate-pulse', 'k:motion-reduce:animate-none');
    expect(bar).toHaveAttribute('aria-valuetext', 'In progress');
    expect(screen.getByText('In progress')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryByText('90%')).not.toBeInTheDocument();
  });

  it('长 label 在窄容器内换行，百分比固定在行末', () => {
    render(
      <ProgressBar
        value={30}
        label="Importing asset 7f3c9a2e5b1d8c4f6a0e9b3d7c2a5f8e1b4d6c9a"
        showValue
      />,
    );
    const label = screen.getByText(/^Importing asset/);

    expect(label).toHaveClass('k:min-w-0', 'k:wrap-anywhere');
    expect(screen.getByText('30%')).toHaveClass('k:shrink-0');
  });

  it('组件自有的 role、可访问名与数值属性不能被透传覆盖', () => {
    render(
      <ProgressBar
        value={40}
        label="Visible label"
        role="note"
        aria-label="Overridden name"
        aria-valuenow={7}
        aria-valuemax={999}
        aria-valuetext="Wrong text"
        data-testid="bar"
      />,
    );
    const bar = screen.getByTestId('bar');

    expect(bar).toHaveAttribute('role', 'progressbar');
    expect(bar).toHaveAccessibleName('Visible label');
    expect(bar).toHaveAttribute('aria-valuenow', '40');
    expect(bar).toHaveAttribute('aria-valuemax', '100');
    expect(bar).not.toHaveAttribute('aria-valuetext');
  });

  it('tone 换成对应强填充，size 换成轨道高度', () => {
    const tones = [
      ['accent', 'k:bg-accent'],
      ['success', 'k:bg-success'],
      ['warning', 'k:bg-warning'],
      ['danger', 'k:bg-danger'],
    ] as const;

    const { rerender } = render(
      <ProgressBar value={40} label="Sync" tone="accent" size="sm" data-testid="bar" />,
    );

    for (const [tone, fillClass] of tones) {
      rerender(<ProgressBar value={40} label="Sync" tone={tone} size="sm" data-testid="bar" />);
      const bar = screen.getByTestId('bar');
      expect(bar).toHaveAttribute('data-tone', tone);
      expect(bar.querySelector('[data-slot="progress-bar-fill"]')).toHaveClass(fillClass);
    }

    rerender(<ProgressBar value={40} label="Sync" tone="danger" size="md" data-testid="bar" />);
    const bar = screen.getByTestId('bar');
    expect(bar).toHaveAttribute('data-size', 'md');
    expect(bar.querySelector('[data-slot="progress-bar-track"]')).toHaveClass('k:h-2.5');
  });

  it('hideLabel 只把 label 挪进 sr-only，可访问名保留', () => {
    render(<ProgressBar value={30} label="Silent sync" hideLabel />);
    const label = screen.getByText('Silent sync');

    expect(label).toHaveClass('k:sr-only');
    expect(screen.getByRole('progressbar')).toHaveAccessibleName('Silent sync');
  });

  it('className 合并、原生属性透传，且不可聚焦', () => {
    render(
      <ProgressBar
        value={20}
        label="Compile"
        className="k:mt-4"
        data-testid="bar"
        title="Build"
      />,
    );
    const bar = screen.getByTestId('bar');

    expect(bar).toHaveClass('kynthos-progress-bar', 'k:mt-4');
    expect(bar).toHaveAttribute('title', 'Build');
    expect(bar).not.toHaveAttribute('tabindex');
  });
});
