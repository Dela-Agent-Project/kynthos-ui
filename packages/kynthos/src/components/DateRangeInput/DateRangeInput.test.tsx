import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { DateRangeInput, formatRange, type DateRange } from './DateRangeInput';

// 当前月内的固定日：日历固定 6 行，任何月份的 5/10/12/20 号都在网格里。
const now = new Date();
const day = (value: number) => new Date(now.getFullYear(), now.getMonth(), value);
const dayLabel = (value: number) =>
  new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(day(value));

function Controlled({ initial }: { initial: DateRange }) {
  const [value, setValue] = useState<DateRange>(initial);
  return <DateRangeInput value={value} onValueChange={setValue} />;
}

describe('formatRange', () => {
  it('同年区间省略起点的年份，未完成与空区间各有形态', () => {
    expect(formatRange({ start: null, end: null })).toBeNull();
    expect(formatRange({ start: new Date(2024, 2, 4), end: null })).toBe('Mar 4, 2024 – …');
    expect(formatRange({ start: new Date(2024, 2, 4), end: new Date(2024, 2, 10) })).toBe(
      'Mar 4 – Mar 10, 2024',
    );
    expect(formatRange({ start: new Date(2023, 11, 28), end: new Date(2024, 0, 3) })).toBe(
      'Dec 28, 2023 – Jan 3, 2024',
    );
  });
});

describe('DateRangeInput', () => {
  it('显示占位符，打开后是 range 模式的日历', async () => {
    const user = userEvent.setup();
    render(<DateRangeInput value={{ start: null, end: null }} onValueChange={() => {}} />);
    await user.click(screen.getByRole('button', { name: 'Select a date range' }));
    expect(screen.getByRole('grid')).toHaveAttribute('aria-multiselectable', 'true');
  });

  it('先选起点再选终点：报告两端并收起浮层', async () => {
    const user = userEvent.setup();
    render(<Controlled initial={{ start: null, end: null }} />);
    await user.click(screen.getByRole('button', { name: 'Select a date range' }));
    await user.click(screen.getByRole('gridcell', { name: dayLabel(10) }));
    expect(screen.getByRole('button', { name: /– …/ })).toBeInTheDocument();
    await user.click(screen.getByRole('gridcell', { name: dayLabel(12) }));
    expect(screen.queryByRole('grid')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /–/ })).toBeInTheDocument();
  });

  it('终点早于起点时自动交换，始终 start <= end', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <DateRangeInput value={{ start: day(20), end: null }} onValueChange={onValueChange} />,
    );
    await user.click(screen.getByRole('button', { name: /– …/ }));
    await user.click(screen.getByRole('gridcell', { name: dayLabel(5) }));
    const reported = onValueChange.mock.calls.at(-1)?.[0] as DateRange;
    expect(reported.start?.getDate()).toBe(5);
    expect(reported.end?.getDate()).toBe(20);
  });

  it('清除按钮报告两端为 null，并把焦点交回触发器', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <DateRangeInput
        value={{ start: new Date(2024, 2, 4), end: new Date(2024, 2, 10) }}
        onValueChange={onValueChange}
      />,
    );
    const trigger = screen.getByRole('button', { name: /Mar 4/ });
    const clear = screen.getByRole('button', { name: 'Clear date range' });
    // 命中区 32×32，视觉 × 仍保持 size-3.5。
    expect(clear).toHaveClass('k:size-control-md');
    expect(clear.querySelector('svg')).toHaveClass('k:size-3.5');
    await user.click(clear);
    expect(onValueChange).toHaveBeenCalledWith({ start: null, end: null });
    expect(trigger).toHaveFocus();
  });

  it('禁用触发器时不打开浮层', async () => {
    const user = userEvent.setup();
    render(<DateRangeInput value={{ start: null, end: null }} onValueChange={() => {}} disabled />);
    const trigger = screen.getByRole('button', { name: 'Select a date range' });
    expect(trigger).toBeDisabled();
    await user.click(trigger);
    expect(screen.queryByRole('grid')).not.toBeInTheDocument();
  });

  it('size 档位反映成 data-size 与控件高度，禁用态用 token 化样式', () => {
    const { rerender } = render(
      <DateRangeInput value={{ start: null, end: null }} onValueChange={() => {}} />,
    );
    let trigger = screen.getByRole('button', { name: 'Select a date range' });
    expect(trigger).toHaveAttribute('data-size', 'md');
    expect(trigger).toHaveClass('k:h-control-md');
    expect(trigger).not.toHaveClass('k:disabled:opacity-50');

    rerender(
      <DateRangeInput value={{ start: null, end: null }} onValueChange={() => {}} size="sm" />,
    );
    trigger = screen.getByRole('button', { name: 'Select a date range' });
    expect(trigger).toHaveAttribute('data-size', 'sm');
    expect(trigger).toHaveClass('k:h-control-sm');

    rerender(
      <DateRangeInput value={{ start: null, end: null }} onValueChange={() => {}} size="lg" disabled />,
    );
    trigger = screen.getByRole('button', { name: 'Select a date range' });
    expect(trigger).toHaveAttribute('data-size', 'lg');
    expect(trigger).toHaveClass('k:h-control-lg', 'k:disabled:bg-inset', 'k:disabled:border-line');
  });

  it('clearLabel 覆盖默认的英文可访问名', () => {
    render(
      <DateRangeInput
        value={{ start: day(5), end: day(12) }}
        onValueChange={() => {}}
        clearLabel="Erase the range"
      />,
    );
    expect(screen.getByRole('button', { name: 'Erase the range' })).toBeInTheDocument();
  });
});
