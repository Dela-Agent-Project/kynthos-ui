import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ProgressRing } from './ProgressRing';

// 与组件内几何保持一致：viewBox 48、半径 21、周长取两位小数。
const CIRCUMFERENCE = 131.95;

// 属性名拆开拼：Tailwind 的类名扫描器会把正文里连写的虚线属性名
// 当成工具类候选，而它并不是工具类。
const DASHARRAY = ['stroke', 'dasharray'].join('-');

function getFill(root: HTMLElement): Element {
  const fill = root.querySelector('[data-slot="progress-ring-fill"]');
  if (!fill) throw new Error('progress-ring-fill 不存在');
  return fill;
}

describe('ProgressRing', () => {
  it('渲染带可访问名的 progressbar，默认 accent/md 并反射 data-*', () => {
    render(<ProgressRing value={40} label="Backing up course notes" data-testid="ring" />);
    const ring = screen.getByTestId('ring');

    expect(screen.getByRole('progressbar')).toBe(ring);
    expect(ring).toHaveAccessibleName('Backing up course notes');
    expect(ring).toHaveClass('kynthos-progress-ring');
    expect(ring).toHaveAttribute('data-slot', 'progress-ring');
    expect(ring).toHaveAttribute('data-tone', 'accent');
    expect(ring).toHaveAttribute('data-size', 'md');
    expect(ring).not.toHaveAttribute('data-indeterminate');
    expect(ring).toHaveAttribute('aria-valuemin', '0');
    expect(ring).toHaveAttribute('aria-valuemax', '100');
    expect(ring).toHaveAttribute('aria-valuenow', '40');
    expect(ring).not.toHaveAttribute('aria-valuetext');
    expect(ring).not.toHaveAttribute('tabindex');

    // label 只做可访问名，不在页面上渲染成文字；SVG 对读屏隐藏。
    expect(screen.queryByText('Backing up course notes')).not.toBeInTheDocument();
    const svg = ring.querySelector('svg');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveAttribute('focusable', 'false');
    expect(svg).toHaveAttribute('viewBox', '0 0 48 48');
  });

  it('轨道是 surface 管 + line-control 外圈，弧从 12 点钟起画', () => {
    render(<ProgressRing value={25} label="Indexing" data-testid="ring" />);
    const ring = screen.getByTestId('ring');

    const outline = ring.querySelector('[data-slot="progress-ring-track-outline"]');
    expect(outline).toHaveAttribute('r', '23');
    expect(outline).toHaveAttribute('stroke-width', '1');
    expect(outline).toHaveClass('k:stroke-line-control');

    const track = ring.querySelector('[data-slot="progress-ring-track"]');
    expect(track).toHaveAttribute('r', '21');
    expect(track).toHaveAttribute('stroke-width', '3');
    expect(track).toHaveClass('k:stroke-surface');

    const fill = getFill(ring);
    expect(fill).toHaveAttribute('r', '21');
    expect(fill).toHaveAttribute('stroke-width', '3');
    expect(fill).toHaveAttribute('stroke-linecap', 'round');
    const rotation = ring.querySelector('[data-slot="progress-ring-fill-rotation"]');
    expect(rotation).toHaveAttribute('transform', 'rotate(-90 24 24)');
    expect(fill).not.toHaveAttribute('transform');
    expect(fill).toHaveAttribute(DASHARRAY, String(CIRCUMFERENCE));
    expect(fill).toHaveClass(
      'k:transition-all',
      'k:duration-slow',
      'k:ease-out-strong',
      'k:motion-reduce:transition-none',
    );
  });

  it('value 超出范围或非有限时夹到 0..max 并按 0 处理', () => {
    const { rerender } = render(<ProgressRing value={150} label="Uploading" data-testid="ring" />);
    expect(screen.getByTestId('ring')).toHaveAttribute('aria-valuenow', '100');
    expect(getFill(screen.getByTestId('ring'))).toHaveAttribute('stroke-dashoffset', '0');

    rerender(<ProgressRing value={-20} label="Uploading" data-testid="ring" />);
    expect(screen.getByTestId('ring')).toHaveAttribute('aria-valuenow', '0');
    expect(getFill(screen.getByTestId('ring'))).toHaveAttribute(
      'stroke-dashoffset',
      '131.95',
    );

    rerender(<ProgressRing value={Number.NaN} label="Uploading" data-testid="ring" />);
    expect(screen.getByTestId('ring')).toHaveAttribute('aria-valuenow', '0');
    expect(getFill(screen.getByTestId('ring'))).toHaveAttribute(
      'stroke-dashoffset',
      '131.95',
    );
  });

  it('按 max 换算弧长，并透出有效的 aria-valuemax', () => {
    render(<ProgressRing value={50} max={200} label="Storage" showValue />);
    const ring = screen.getByRole('progressbar');

    expect(ring).toHaveAttribute('aria-valuemax', '200');
    expect(ring).toHaveAttribute('aria-valuenow', '50');
    expect(screen.getByText('25%')).toBeInTheDocument();
    expect(Number(getFill(ring).getAttribute('stroke-dashoffset'))).toBeCloseTo(
      CIRCUMFERENCE * 0.75,
      2,
    );
  });

  it('max 为 0、负数或 NaN 时回退到 100', () => {
    const { rerender } = render(
      <ProgressRing value={50} max={0} label="Scale" data-testid="ring" />,
    );
    expect(screen.getByTestId('ring')).toHaveAttribute('aria-valuemax', '100');
    expect(screen.getByTestId('ring')).toHaveAttribute('aria-valuenow', '50');
    expect(getFill(screen.getByTestId('ring'))).toHaveAttribute('stroke-dashoffset', '65.975');

    rerender(<ProgressRing value={50} max={-10} label="Scale" data-testid="ring" />);
    expect(screen.getByTestId('ring')).toHaveAttribute('aria-valuemax', '100');
    expect(screen.getByTestId('ring')).toHaveAttribute('aria-valuenow', '50');

    rerender(<ProgressRing value={50} max={Number.NaN} label="Scale" data-testid="ring" />);
    expect(screen.getByTestId('ring')).toHaveAttribute('aria-valuemax', '100');
    expect(screen.getByTestId('ring')).toHaveAttribute('aria-valuenow', '50');
  });

  it('showValue 显示百分比且 aria-hidden，可访问名仍只有 label', () => {
    render(<ProgressRing value={64} label="Backing up notes" showValue />);
    const valueText = screen.getByText('64%');

    expect(valueText).toHaveAttribute('aria-hidden', 'true');
    expect(valueText).toHaveClass(
      'k:pointer-events-none',
      'k:absolute',
      'k:inset-0',
      'k:font-medium',
      'k:tabular-nums',
      'k:text-ink-2',
      'k:text-sm',
    );
    expect(screen.getByRole('progressbar')).toHaveAccessibleName('Backing up notes');
  });

  it('取整向下：99.6% 显示 99%，只有完成时才显示 100%', () => {
    const { rerender } = render(
      <ProgressRing value={99.6} label="Archiving" showValue />,
    );
    expect(screen.getByText('99%')).toBeInTheDocument();
    expect(screen.queryByText('100%')).not.toBeInTheDocument();

    rerender(<ProgressRing value={100} label="Archiving" showValue />);
    expect(screen.getByText('100%')).toBeInTheDocument();
  });

  it('indeterminate 省略 aria-valuenow，画虚线整环且忽略 value 与 showValue', () => {
    render(<ProgressRing value={90} label="Preparing preview" indeterminate showValue />);
    const ring = screen.getByRole('progressbar');

    expect(ring).toHaveAttribute('data-indeterminate', 'true');
    expect(ring).not.toHaveAttribute('aria-valuenow');
    expect(ring).toHaveAttribute('aria-valuemin', '0');
    expect(ring).toHaveAttribute('aria-valuemax', '100');
    expect(ring).toHaveAttribute('aria-valuetext', 'In progress');
    expect(ring).toHaveAccessibleName('Preparing preview');

    const fill = getFill(ring);
    expect(fill).toHaveAttribute(DASHARRAY, '4 6');
    expect(fill).not.toHaveAttribute('stroke-dashoffset');
    expect(fill).toHaveAttribute('stroke-linecap', 'butt');
    expect(fill).toHaveClass('k:stroke-accent');
    expect(fill).toHaveClass(
      'k:animate-spin',
      'k:motion-reduce:animate-none',
      'k:transform-fill',
      'k:origin-center',
    );
    // 静态 -90° 必须在父级 <g> 上；和 CSS 旋转同元素会绕错圆心。
    const rotation = ring.querySelector('[data-slot="progress-ring-fill-rotation"]');
    expect(rotation).toHaveAttribute('transform', 'rotate(-90 24 24)');
    expect(fill).not.toHaveAttribute('transform');
    expect(screen.queryByText('90%')).not.toBeInTheDocument();
    expect(screen.queryByText('In progress')).not.toBeInTheDocument();
  });

  it('组件自有的 role、可访问名、数值与视觉属性不能被透传覆盖', () => {
    render(
      <ProgressRing
        value={40}
        label="Visible label"
        role="note"
        aria-label="Overridden name"
        aria-valuenow={7}
        aria-valuemax={999}
        aria-valuetext="Wrong text"
        data-tone="success"
        data-size="lg"
        data-testid="ring"
      />,
    );
    const ring = screen.getByTestId('ring');

    expect(ring).toHaveAttribute('role', 'progressbar');
    expect(ring).toHaveAccessibleName('Visible label');
    expect(ring).toHaveAttribute('aria-valuenow', '40');
    expect(ring).toHaveAttribute('aria-valuemax', '100');
    expect(ring).not.toHaveAttribute('aria-valuetext');
    expect(ring).toHaveAttribute('data-tone', 'accent');
    expect(ring).toHaveAttribute('data-size', 'md');
  });

  it('tone 反射到 data-tone 与强填充描边，size 反射到直径类', () => {
    const tones = [
      ['accent', 'k:stroke-accent'],
      ['success', 'k:stroke-success'],
      ['warning', 'k:stroke-warning'],
      ['danger', 'k:stroke-danger'],
    ] as const;

    const { rerender } = render(
      <ProgressRing value={40} label="Sync" tone="accent" data-testid="ring" />,
    );

    for (const [tone, fillClass] of tones) {
      rerender(<ProgressRing value={40} label="Sync" tone={tone} data-testid="ring" />);
      const ring = screen.getByTestId('ring');
      expect(ring).toHaveAttribute('data-tone', tone);
      expect(getFill(ring)).toHaveClass(fillClass);
    }

    const sizes = [
      ['sm', 'k:size-11'],
      ['md', 'k:size-13'],
      ['lg', 'k:size-16'],
    ] as const;

    for (const [size, sizeClass] of sizes) {
      rerender(<ProgressRing value={40} label="Sync" size={size} data-testid="ring" />);
      const ring = screen.getByTestId('ring');
      expect(ring).toHaveAttribute('data-size', size);
      expect(ring).toHaveClass('kynthos-progress-ring', sizeClass);
    }
  });

  it('环心百分比的字号随直径升档', () => {
    const { rerender } = render(
      <ProgressRing value={64} label="Sync" size="sm" showValue />,
    );
    expect(screen.getByText('64%')).toHaveClass('k:text-xs');

    rerender(<ProgressRing value={64} label="Sync" size="md" showValue />);
    expect(screen.getByText('64%')).toHaveClass('k:text-sm');

    rerender(<ProgressRing value={64} label="Sync" size="lg" showValue />);
    expect(screen.getByText('64%')).toHaveClass('k:text-base');
  });

  it('className 合并、原生属性透传，且不可聚焦', () => {
    render(
      <ProgressRing
        value={20}
        label="Compile"
        className="k:mt-4"
        data-testid="ring"
        title="Build"
      />,
    );
    const ring = screen.getByTestId('ring');

    expect(ring).toHaveClass('kynthos-progress-ring', 'k:mt-4');
    expect(ring).toHaveAttribute('title', 'Build');
    expect(ring).not.toHaveAttribute('tabindex');
  });
});
