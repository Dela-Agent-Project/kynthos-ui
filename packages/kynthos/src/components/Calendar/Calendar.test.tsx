import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Calendar } from './Calendar';

// 固定日期，避免依赖运行时的「今天」。2024-05-01 是周三。
const may = (day: number) => new Date(2024, 4, day);

function dayCell(label: RegExp) {
  return screen.getByRole('gridcell', { name: label });
}

describe('Calendar', () => {
  it('方向键按天与按周移动焦点，且始终只有一个 Tab 停靠点', async () => {
    render(<Calendar value={may(1)} onValueChange={() => {}} />);
    const first = dayCell(/May 1, 2024/);
    expect(first).toHaveAttribute('tabindex', '0');

    first.focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(dayCell(/May 2, 2024/)).toHaveFocus();
    expect(dayCell(/May 2, 2024/)).toHaveAttribute('tabindex', '0');
    expect(first).toHaveAttribute('tabindex', '-1');

    await userEvent.keyboard('{ArrowDown}');
    expect(dayCell(/May 9, 2024/)).toHaveFocus();

    await userEvent.keyboard('{ArrowUp}');
    await userEvent.keyboard('{ArrowLeft}');
    expect(dayCell(/May 1, 2024/)).toHaveFocus();
  });

  it('Home 与 End 移到本周首尾（周一开始）', async () => {
    render(<Calendar value={may(8)} onValueChange={() => {}} />);
    dayCell(/May 8, 2024/).focus();

    await userEvent.keyboard('{Home}');
    expect(dayCell(/May 6, 2024/)).toHaveFocus();

    await userEvent.keyboard('{End}');
    expect(dayCell(/May 12, 2024/)).toHaveFocus();
  });

  it('PageDown/PageUp 翻月并保持焦点与「日」', async () => {
    render(<Calendar value={may(1)} onValueChange={() => {}} />);
    dayCell(/May 1, 2024/).focus();

    await userEvent.keyboard('{PageDown}');
    expect(screen.getByRole('grid', { name: 'June 2024' })).toBeInTheDocument();
    expect(dayCell(/June 1, 2024/)).toHaveFocus();
    expect(dayCell(/June 1, 2024/)).toHaveAttribute('tabindex', '0');

    await userEvent.keyboard('{PageUp}');
    expect(screen.getByRole('grid', { name: 'May 2024' })).toBeInTheDocument();
    expect(dayCell(/May 1, 2024/)).toHaveFocus();
  });

  it('Enter 在焦点日上触发 onValueChange', async () => {
    const onValueChange = vi.fn();
    render(<Calendar value={may(1)} onValueChange={onValueChange} />);
    dayCell(/May 1, 2024/).focus();

    await userEvent.keyboard('{ArrowRight}');
    await userEvent.keyboard('{Enter}');

    expect(onValueChange).toHaveBeenCalledTimes(1);
    const picked = onValueChange.mock.calls[0]?.[0] as Date;
    expect([
      picked.getFullYear(),
      picked.getMonth(),
      picked.getDate(),
      picked.getHours(),
      picked.getMinutes(),
    ]).toEqual([2024, 4, 2, 0, 0]);
  });

  it('min/max 之外的日期标为 aria-disabled，键盘与点击都不能选中', async () => {
    const onValueChange = vi.fn();
    render(
      <Calendar
        value={may(20)}
        min={may(10)}
        max={may(20)}
        onValueChange={onValueChange}
      />,
    );

    expect(dayCell(/May 9, 2024/)).toHaveAttribute('aria-disabled', 'true');
    expect(dayCell(/May 10, 2024/)).not.toHaveAttribute('aria-disabled');
    expect(dayCell(/May 21, 2024/)).toHaveAttribute('aria-disabled', 'true');

    const maxDay = dayCell(/May 20, 2024/);
    maxDay.focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(maxDay).toHaveFocus();

    await userEvent.click(dayCell(/May 21, 2024/));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('选中日带 aria-selected，是唯一的 Tab 停靠点', () => {
    render(<Calendar value={may(15)} onValueChange={() => {}} />);
    const selected = dayCell(/May 15, 2024/);
    expect(selected).toHaveAttribute('aria-selected', 'true');
    expect(selected).toHaveAttribute('tabindex', '0');
    expect(dayCell(/May 16, 2024/)).not.toHaveAttribute('aria-selected');
  });

  it('受控点击更新选中态', async () => {
    function Controlled() {
      const [value, setValue] = useState<Date | null>(may(1));
      return <Calendar value={value} onValueChange={setValue} />;
    }

    render(<Controlled />);
    await userEvent.click(dayCell(/May 20, 2024/));

    expect(dayCell(/May 20, 2024/)).toHaveAttribute('aria-selected', 'true');
    expect(dayCell(/May 1, 2024/)).not.toHaveAttribute('aria-selected');
  });

  it('value 在挂载后变化时，显示月份跟随 value', async () => {
    function Controlled() {
      const [value, setValue] = useState<Date | null>(may(1));
      return (
        <>
          <button type="button" onClick={() => setValue(new Date(2024, 5, 15))}>
            Jump to June
          </button>
          <Calendar value={value} onValueChange={setValue} />
        </>
      );
    }

    render(<Controlled />);
    expect(screen.getByRole('grid', { name: 'May 2024' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Jump to June' }));

    expect(screen.getByRole('grid', { name: 'June 2024' })).toBeInTheDocument();
    expect(dayCell(/June 15, 2024/)).toHaveAttribute('aria-selected', 'true');
    expect(dayCell(/June 15, 2024/)).toHaveAttribute('tabindex', '0');
  });
});

describe('Calendar range', () => {
  it('第一次点击报告起点，第二次点击补齐终点', async () => {
    const user = userEvent.setup();
    const onRangeChange = vi.fn();
    function ControlledRange() {
      const [range, setRange] = useState<{ start: Date | null; end: Date | null }>({
        start: null,
        end: null,
      });
      return (
        <Calendar
          mode="range"
          defaultMonth={may(1)}
          value={range.start}
          rangeEnd={range.end}
          onRangeChange={(start, end) => {
            setRange({ start, end });
            onRangeChange(start, end);
          }}
        />
      );
    }
    render(<ControlledRange />);
    await user.click(dayCell(/May 10, 2024/));
    expect(onRangeChange).toHaveBeenLastCalledWith(may(10), null);
    await user.click(dayCell(/May 14, 2024/));
    expect(onRangeChange).toHaveBeenLastCalledWith(may(10), may(14));
    expect(dayCell(/May 14, 2024/)).toHaveAttribute('data-range', 'end');
  });

  it('点在起点之前时交换两端', async () => {
    const user = userEvent.setup();
    const onRangeChange = vi.fn();
    render(
      <Calendar mode="range" value={may(20)} rangeEnd={null} onRangeChange={onRangeChange} />,
    );
    await user.click(dayCell(/May 5, 2024/));
    expect(onRangeChange).toHaveBeenLastCalledWith(may(5), may(20));
  });

  it('已完成区间高亮两端与中间日，并带 aria-multiselectable', () => {
    render(<Calendar mode="range" value={may(10)} rangeEnd={may(14)} onRangeChange={() => {}} />);
    expect(screen.getByRole('grid')).toHaveAttribute('aria-multiselectable', 'true');
    expect(dayCell(/May 10, 2024/)).toHaveAttribute('data-range', 'start');
    expect(dayCell(/May 12, 2024/)).toHaveAttribute('data-range', 'middle');
    expect(dayCell(/May 14, 2024/)).toHaveAttribute('data-range', 'end');
    expect(dayCell(/May 12, 2024/)).toHaveAttribute('aria-selected', 'true');
    expect(dayCell(/May 20, 2024/)).not.toHaveAttribute('aria-selected');
  });

  it('键盘 Enter 在 range 模式下同样走选择逻辑', async () => {
    const user = userEvent.setup();
    const onRangeChange = vi.fn();
    render(
      <Calendar mode="range" value={may(10)} rangeEnd={null} onRangeChange={onRangeChange} />,
    );
    dayCell(/May 10, 2024/).focus();
    await user.keyboard('{ArrowRight}{Enter}');
    expect(onRangeChange).toHaveBeenLastCalledWith(may(10), may(11));
  });
});
