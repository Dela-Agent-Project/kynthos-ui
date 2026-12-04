import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Timer } from './Timer';

describe('Timer', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-01T12:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('默认从挂载开始按秒更新，写 <time> 的 datetime', () => {
    const { container } = render(<Timer />);
    const time = container.querySelector('[data-slot="timer"]') as HTMLTimeElement;
    expect(time.tagName).toBe('TIME');
    expect(time).toHaveTextContent('0 seconds');
    expect(time).toHaveAttribute('datetime', 'PT0S');

    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(time).toHaveTextContent('5 seconds');
    expect(time).toHaveAttribute('datetime', 'PT5S');
  });

  it('elapsed 在一小时内显示分与秒', () => {
    const { container } = render(<Timer startTime={Date.now() - 125_000} />);
    const time = container.querySelector('[data-slot="timer"]') as HTMLTimeElement;
    expect(time).toHaveTextContent('2 minutes 5 seconds');
  });

  it('elapsed 超过一小时后省略秒', () => {
    const { container } = render(<Timer startTime={Date.now() - 65 * 60_000} />);
    const time = container.querySelector('[data-slot="timer"]') as HTMLTimeElement;
    expect(time).toHaveTextContent('1 hour 5 minutes');
  });

  it('clock 使用 m:ss 与 h:mm:ss', () => {
    const { container } = render(<Timer format="clock" />);
    const time = container.querySelector('[data-slot="timer"]') as HTMLTimeElement;
    expect(time).toHaveTextContent('0:00');
    act(() => {
      vi.advanceTimersByTime(65_000);
    });
    expect(time).toHaveTextContent('1:05');
    act(() => {
      vi.advanceTimersByTime(3_600_000);
    });
    expect(time).toHaveTextContent('1:01:05');
  });

  it('type、color、weight 映射到文本类并反射 data', () => {
    const { container } = render(<Timer color="primary" type="code" weight="semibold" />);
    const time = container.querySelector('[data-slot="timer"]');
    expect(time).toHaveAttribute('data-type', 'code');
    expect(time).toHaveAttribute('data-color', 'primary');
    expect(time).toHaveClass('k:font-mono', 'k:text-ink', 'k:font-semibold', 'k:tabular-nums');
  });

  it('display 档与 Text 统一为 5xl / 4xl / 3xl，disabled 不叠 opacity', () => {
    const { container, rerender } = render(<Timer type="display-1" />);
    expect(container.querySelector('[data-slot="timer"]')).toHaveClass(
      'k:text-5xl',
      'k:tracking-tight',
    );

    rerender(<Timer type="display-2" />);
    expect(container.querySelector('[data-slot="timer"]')).toHaveClass(
      'k:text-4xl',
      'k:tracking-tight',
    );

    rerender(<Timer type="display-3" />);
    expect(container.querySelector('[data-slot="timer"]')).toHaveClass(
      'k:text-3xl',
      'k:tracking-tight',
    );

    rerender(<Timer color="disabled" />);
    const time = container.querySelector('[data-slot="timer"]');
    expect(time).toHaveClass('k:text-ink-3');
    expect(time).not.toHaveClass('k:opacity-60');
  });
});
