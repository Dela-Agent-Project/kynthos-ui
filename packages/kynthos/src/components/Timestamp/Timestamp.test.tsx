import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Timestamp } from './Timestamp';

describe('Timestamp', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-01T12:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('绝对格式输出稳定文本且写 ISO datetime', () => {
    const { container } = render(
      <Timestamp format="date" timezoneID="UTC" value="2025-03-21T14:51:00Z" />,
    );
    const time = container.querySelector('[data-slot="timestamp"]') as HTMLTimeElement;
    expect(time.tagName).toBe('TIME');
    expect(time).toHaveTextContent('Mar 21, 2025');
    expect(time).toHaveAttribute('datetime', '2025-03-21T14:51:00.000Z');
    expect(time).toHaveAttribute('data-format', 'date');
  });

  it('date_long、date_weekday、time 与 unix_seconds', () => {
    const { container: long } = render(
      <Timestamp format="date_long" timezoneID="UTC" value="2025-03-21T14:51:00Z" />,
    );
    expect(long.querySelector('[data-slot="timestamp"]')).toHaveTextContent('March 21, 2025');

    const { container: weekday } = render(
      <Timestamp format="date_weekday" timezoneID="UTC" value="2025-03-21T14:51:00Z" />,
    );
    expect(weekday.querySelector('[data-slot="timestamp"]')).toHaveTextContent('Fri, Mar 21, 2025');

    const { container: clock } = render(
      <Timestamp format="time" timezoneID="UTC" value="2025-03-21T14:51:00Z" />,
    );
    expect(clock.querySelector('[data-slot="timestamp"]')).toHaveTextContent('2:51 PM');

    const { container: unix } = render(<Timestamp format="unix_seconds" value={1742568660} />);
    expect(unix.querySelector('[data-slot="timestamp"]')).toHaveTextContent('1742568660');
  });

  it('relative 在挂载后输出相对文案', () => {
    const value = new Date(Date.now() - 2 * 3_600_000).toISOString();
    render(<Timestamp format="relative" value={value} />);
    expect(screen.getByText('2 hours ago')).toBeInTheDocument();
  });

  it('relative_short 使用紧凑写法', () => {
    const value = new Date(Date.now() - 2 * 3_600_000).toISOString();
    render(<Timestamp format="relative_short" value={value} />);
    expect(screen.getByText(/2 hr/)).toBeInTheDocument();
  });

  it('auto 在阈值内用相对、超过阈值用绝对', () => {
    const recent = new Date(Date.now() - 3_600_000).toISOString();
    render(<Timestamp value={recent} />);
    expect(screen.getByText('1 hour ago')).toBeInTheDocument();

    const old = '2020-01-02T03:04:00Z';
    const { container: older } = render(<Timestamp timezoneID="UTC" value={old} />);
    expect(older.querySelector('[data-slot="timestamp"]')).toHaveTextContent('Jan 2, 2020');
  });

  it('isLive 每分钟刷新相对文案', () => {
    const value = new Date(Date.now()).toISOString();
    render(<Timestamp format="relative" isLive value={value} />);
    expect(screen.getByText('now')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(screen.getByText('1 minute ago')).toBeInTheDocument();
  });

  it('非法值与排版属性', () => {
    const { container } = render(<Timestamp color="accent" type="label" value="not-a-date" />);
    const time = container.querySelector('[data-slot="timestamp"]');
    expect(time).toHaveTextContent('Invalid date');
    expect(time).toHaveAttribute('data-invalid', 'true');
    expect(time).not.toHaveAttribute('datetime');
    expect(time).toHaveClass('k:text-accent-ink', 'k:text-sm', 'k:font-medium');
  });

  it('display 档与 Text 统一为 5xl / 4xl / 3xl，disabled 不叠 opacity', () => {
    const { container, rerender } = render(
      <Timestamp type="display-1" value="2025-03-21T14:51:00Z" format="date" timezoneID="UTC" />,
    );
    expect(container.querySelector('[data-slot="timestamp"]')).toHaveClass(
      'k:text-5xl',
      'k:tracking-tight',
    );

    rerender(
      <Timestamp type="display-3" value="2025-03-21T14:51:00Z" format="date" timezoneID="UTC" />,
    );
    expect(container.querySelector('[data-slot="timestamp"]')).toHaveClass(
      'k:text-3xl',
      'k:tracking-tight',
    );

    rerender(
      <Timestamp color="disabled" value="2025-03-21T14:51:00Z" format="date" timezoneID="UTC" />,
    );
    const time = container.querySelector('[data-slot="timestamp"]');
    expect(time).toHaveClass('k:text-ink-3');
    expect(time).not.toHaveClass('k:opacity-60');
  });
});
