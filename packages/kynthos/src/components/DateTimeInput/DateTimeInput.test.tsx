import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { DateTimeInput, formatDateTime } from './DateTimeInput';

// 固定日期：2024-03-12 14:30。日历显示 value 所在月，任何月份的天数都固定 6 行。
const initial = () => new Date(2024, 2, 12, 14, 30);
const dayInMonth = (value: number) => new Date(2024, 2, value);
const dayLabel = (value: number) =>
  new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(dayInMonth(value));

// value 为 null 时日历显示当前月，所以这组断言用「本月的 15 号」。
const thisMonth = new Date();
const thisMonthDay = (value: number) =>
  new Date(thisMonth.getFullYear(), thisMonth.getMonth(), value);
const thisMonthLabel = (value: number) =>
  new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(thisMonthDay(value));

function Controlled({ initialValue = initial() }: { initialValue?: Date | null }) {
  const [value, setValue] = useState<Date | null>(initialValue);
  return <DateTimeInput label="Meeting time" value={value} onValueChange={setValue} hasClear />;
}

describe('formatDateTime', () => {
  it('输出本地 ISO 字符串，null 保持 null', () => {
    expect(formatDateTime(null)).toBeNull();
    expect(formatDateTime(initial())).toBe('2024-03-12T14:30');
    expect(formatDateTime(new Date(2024, 0, 5, 9, 8, 7), true)).toBe('2024-01-05T09:08:07');
    expect(formatDateTime(new Date(2024, 0, 5, 9, 8, 7))).toBe('2024-01-05T09:08');
  });
});

describe('DateTimeInput', () => {
  it('显示已选日期与时间，标签作为可访问名', () => {
    render(<DateTimeInput label="Meeting time" value={initial()} onValueChange={() => {}} />);
    const trigger = screen.getByRole('button', { name: /^Meeting time/ });
    expect(trigger).toHaveTextContent('Mar 12, 2024');
    expect(trigger).toHaveTextContent('14:30');
  });

  it('未选时显示日期占位符，时间列保留当前草稿值', () => {
    render(<DateTimeInput label="Meeting time" value={null} onValueChange={() => {}} />);
    const trigger = screen.getByRole('button', { name: /^Meeting time/ });
    expect(trigger).toHaveTextContent('Select a date');
    expect(trigger).toHaveAttribute('data-empty', 'true');
  });

  it('打开面板显示日历与时分列，选日期保留时分并保持打开', async () => {
    const user = userEvent.setup();
    render(<Controlled />);
    const trigger = screen.getByRole('button', { name: /^Meeting time/ });
    await user.click(trigger);
    expect(screen.getByRole('grid')).toBeInTheDocument();
    expect(screen.getByRole('spinbutton', { name: 'Hours' })).toBeInTheDocument();
    expect(screen.getByRole('spinbutton', { name: 'Minutes' })).toBeInTheDocument();
    await user.click(screen.getByRole('gridcell', { name: dayLabel(20) }));
    expect(trigger).toHaveTextContent('Mar 20, 2024');
    expect(trigger).toHaveTextContent('14:30');
    expect(screen.getByRole('grid')).toBeInTheDocument();
  });

  it('未选日期时选日会用当前时分合成完整值', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<DateTimeInput label="Meeting time" value={null} onValueChange={onValueChange} />);
    await user.click(screen.getByRole('button', { name: /^Meeting time/ }));
    await user.click(screen.getByRole('gridcell', { name: thisMonthLabel(15) }));
    const reported = onValueChange.mock.calls.at(-1)?.[0] as Date;
    expect(reported).toBeInstanceOf(Date);
    expect(reported.getMonth()).toBe(thisMonth.getMonth());
    expect(reported.getDate()).toBe(15);
  });

  it('改小时保留日期并通过 spinbutton 键盘更新', async () => {
    const user = userEvent.setup();
    render(<Controlled />);
    const trigger = screen.getByRole('button', { name: /^Meeting time/ });
    await user.click(trigger);
    screen.getByRole('spinbutton', { name: 'Hours' }).focus();
    await user.keyboard('{ArrowUp}');
    expect(trigger).toHaveTextContent('15:30');
    expect(trigger).toHaveTextContent('Mar 12, 2024');
  });

  it('Escape 关闭面板并把焦点还给触发器', async () => {
    const user = userEvent.setup();
    render(<Controlled />);
    const trigger = screen.getByRole('button', { name: /^Meeting time/ });
    await user.click(trigger);
    expect(screen.getByRole('grid')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('grid')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('清除报告 null 并回焦', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <DateTimeInput
        label="Meeting time"
        value={initial()}
        onValueChange={onValueChange}
        hasClear
      />,
    );
    const trigger = screen.getByRole('button', { name: /^Meeting time/ });
    await user.click(screen.getByRole('button', { name: 'Clear date and time' }));
    expect(onValueChange).toHaveBeenCalledWith(null);
    expect(trigger).toHaveFocus();
  });

  it('max 约束日历日期，并钳制越界的时刻', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const max = new Date(2024, 2, 12, 18, 30);
    render(
      <DateTimeInput
        label="Meeting time"
        value={new Date(2024, 2, 12, 17, 0)}
        onValueChange={onValueChange}
        min={new Date(2024, 2, 5)}
        max={max}
      />,
    );
    await user.click(screen.getByRole('button', { name: /^Meeting time/ }));
    expect(screen.getByRole('gridcell', { name: dayLabel(20) })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    const hours = screen.getByRole('spinbutton', { name: 'Hours' });
    hours.focus();
    await user.keyboard('{ArrowUp}');
    expect(screen.getByRole('button', { name: /^Meeting time/ })).toHaveTextContent('18:00');
    await user.keyboard('{ArrowUp}');
    const reported = onValueChange.mock.calls.at(-1)?.[0] as Date;
    expect(reported.getHours()).toBe(18);
    expect(reported.getMinutes()).toBe(30);
  });

  it('hasSeconds 增加秒列并在值里保留秒', async () => {
    const user = userEvent.setup();
    render(
      <DateTimeInput
        label="Meeting time"
        value={new Date(2024, 2, 12, 9, 5, 45)}
        onValueChange={() => {}}
        hasSeconds
      />,
    );
    const trigger = screen.getByRole('button', { name: /^Meeting time/ });
    expect(trigger).toHaveTextContent('09:05:45');
    await user.click(trigger);
    const seconds = screen.getByRole('spinbutton', { name: 'Seconds' });
    seconds.focus();
    await user.keyboard('{ArrowUp}');
    expect(trigger).toHaveTextContent('09:05:46');
  });

  it('htmlName 渲染隐藏 input，值为本地 ISO', () => {
    const { container } = render(
      <DateTimeInput
        label="Meeting time"
        value={initial()}
        onValueChange={() => {}}
        htmlName="meeting"
      />,
    );
    const input = container.querySelector<HTMLInputElement>('input[name="meeting"]');
    expect(input?.type).toBe('hidden');
    expect(input?.value).toBe('2024-03-12T14:30');
  });

  it('禁用时不可打开并暴露原因', async () => {
    const user = userEvent.setup();
    render(
      <DateTimeInput
        label="Meeting time"
        value={initial()}
        onValueChange={() => {}}
        isDisabled
        disabledMessage="Only editors can move meetings"
      />,
    );
    const trigger = screen.getByRole('button', { name: /^Meeting time/ });
    expect(trigger).toBeDisabled();
    expect(screen.getByTitle('Only editors can move meetings')).toBeInTheDocument();
    await user.click(trigger);
    expect(screen.queryByRole('grid')).not.toBeInTheDocument();
  });

  it('错误状态写入 aria-invalid 并用 alert 播报', () => {
    render(
      <DateTimeInput
        label="Meeting time"
        value={null}
        onValueChange={() => {}}
        status={{ type: 'error', message: 'Pick a time inside office hours.' }}
      />,
    );
    expect(screen.getByRole('button', { name: /^Meeting time/ })).toHaveAttribute(
      'aria-invalid',
      'true',
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Pick a time inside office hours.');
  });

  it('keeps the date and time in the name only, not repeated in the description', () => {
    render(
      <DateTimeInput
        label="Meeting time"
        value={initial()}
        onValueChange={() => {}}
        description="Office hours only."
      />,
    );
    const trigger = screen.getByRole('button', {
      name: 'Meeting time Mar 12, 2024 14:30',
    });
    // 日期时间由 aria-labelledby 进入名称；描述只放真正的说明，避免读屏读两遍。
    expect(trigger).toHaveAccessibleDescription('Office hours only.');
  });

  it('清除按钮的命中区不小于 24px', () => {
    render(
      <DateTimeInput label="Meeting time" value={initial()} onValueChange={() => {}} hasClear />,
    );
    expect(screen.getByRole('button', { name: 'Clear date and time' })).toHaveClass('k:size-6');
  });
});
