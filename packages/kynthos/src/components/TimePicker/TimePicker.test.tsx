import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Field } from '../Field/Field';
import { TimePicker } from './TimePicker';

// 固定日期与时间，不依赖运行时的「今天」。2024-05-10 是周五。
const at = (hour: number, minute: number, second = 0, millisecond = 0) =>
  new Date(2024, 4, 10, hour, minute, second, millisecond);

/** 受控包装：把 onValueChange 写回 value，用来验证连续按键与触发器实时文字。 */
function ControlledPicker({
  initial,
  onValueChange,
}: {
  initial: Date;
  onValueChange?: (date: Date) => void;
}) {
  const [value, setValue] = useState(initial);
  return (
    <TimePicker
      value={value}
      onValueChange={(next) => {
        setValue(next);
        onValueChange?.(next);
      }}
    />
  );
}

async function openPicker(label: string) {
  await userEvent.click(screen.getByRole('button', { name: label }));
  const dialog = await screen.findByRole('dialog', { name: 'Choose a time' });
  const hours = within(dialog).getByRole('spinbutton', { name: 'Hours' });
  const minutes = within(dialog).getByRole('spinbutton', { name: 'Minutes' });
  await waitFor(() => expect(hours).toHaveFocus());
  return { dialog, hours, minutes };
}

describe('TimePicker', () => {
  it('触发器显示补零的 24 小时制 HH:MM，并带稳定类名与结构标记', () => {
    render(<TimePicker value={at(9, 5)} onValueChange={() => {}} />);
    const trigger = screen.getByRole('button', { name: '09:05' });

    expect(trigger).toHaveTextContent('09:05');
    expect(trigger).toHaveAttribute('type', 'button');
    expect(trigger).toHaveAttribute('data-slot', 'time-picker');
    expect(trigger).toHaveClass('kynthos-time-picker');
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).not.toHaveAttribute('data-empty');

    const icon = trigger.querySelector('svg');
    expect(icon).not.toBeNull();
    expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect(icon).toHaveClass('k:text-ink-3');
  });

  it('点击打开 dialog，两列名为 Hours / Minutes 并暴露当前值', async () => {
    render(<ControlledPicker initial={at(9, 5)} />);
    const trigger = screen.getByRole('button', { name: '09:05' });

    await userEvent.click(trigger);

    const dialog = await screen.findByRole('dialog', { name: 'Choose a time' });
    const hours = within(dialog).getByRole('spinbutton', { name: 'Hours' });
    const minutes = within(dialog).getByRole('spinbutton', { name: 'Minutes' });

    expect(hours).toHaveAttribute('aria-valuemin', '0');
    expect(hours).toHaveAttribute('aria-valuemax', '23');
    expect(hours).toHaveAttribute('aria-valuenow', '9');
    expect(hours).toHaveAttribute('aria-valuetext', '09');
    expect(minutes).toHaveAttribute('aria-valuemin', '0');
    expect(minutes).toHaveAttribute('aria-valuemax', '59');
    expect(minutes).toHaveAttribute('aria-valuenow', '5');
    expect(minutes).toHaveAttribute('aria-valuetext', '05');
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await waitFor(() => expect(hours).toHaveFocus());

    // 行是指针快捷方式：每列 7 行、全部 aria-hidden，且列内没有嵌套可聚焦控件。
    const rows = hours.querySelectorAll('[data-slot="time-row"]');
    expect(rows).toHaveLength(7);
    for (const row of rows) expect(row).toHaveAttribute('aria-hidden', 'true');
    expect(hours.querySelectorAll('[tabindex]')).toHaveLength(0);
  });

  it('ArrowUp 增加小时：23 回绕到 00，其他字段不动，浮层不关闭', async () => {
    const onValueChange = vi.fn<(date: Date) => void>();
    render(<ControlledPicker initial={at(23, 59)} onValueChange={onValueChange} />);
    const { dialog, hours } = await openPicker('23:59');

    await userEvent.keyboard('{ArrowUp}');

    expect(onValueChange).toHaveBeenLastCalledWith(at(0, 59));
    expect(screen.getByRole('button', { name: '00:59' })).toBeInTheDocument();
    expect(hours).toHaveAttribute('aria-valuenow', '0');
    expect(dialog).toBeInTheDocument();
    expect(hours).toHaveFocus();
  });

  it('ArrowDown 减少分钟：00 回绕到 59', async () => {
    const onValueChange = vi.fn<(date: Date) => void>();
    render(<ControlledPicker initial={at(23, 0)} onValueChange={onValueChange} />);
    const { minutes } = await openPicker('23:00');

    minutes.focus();
    await userEvent.keyboard('{ArrowDown}');

    expect(onValueChange).toHaveBeenLastCalledWith(at(23, 59));
    expect(screen.getByRole('button', { name: '23:59' })).toBeInTheDocument();
    expect(minutes).toHaveAttribute('aria-valuenow', '59');
  });

  it('PageUp 增加 5 格、PageDown 减少 5 格，Home / End 到两端', async () => {
    render(<ControlledPicker initial={at(5, 30)} />);
    const { hours, minutes } = await openPicker('05:30');

    await userEvent.keyboard('{PageUp}');
    expect(screen.getByRole('button', { name: '10:30' })).toBeInTheDocument();

    await userEvent.keyboard('{PageDown}');
    expect(screen.getByRole('button', { name: '05:30' })).toBeInTheDocument();

    await userEvent.keyboard('{End}');
    expect(screen.getByRole('button', { name: '23:30' })).toBeInTheDocument();

    await userEvent.keyboard('{Home}');
    expect(screen.getByRole('button', { name: '00:30' })).toBeInTheDocument();

    minutes.focus();
    await userEvent.keyboard('{End}');
    expect(screen.getByRole('button', { name: '00:59' })).toBeInTheDocument();

    await userEvent.keyboard('{PageDown}');
    expect(screen.getByRole('button', { name: '00:54' })).toBeInTheDocument();

    await userEvent.keyboard('{Home}');
    expect(screen.getByRole('button', { name: '00:00' })).toBeInTheDocument();
    expect(hours).toHaveAttribute('aria-valuenow', '0');
  });

  it('点击某行改值且不关闭浮层，焦点留在该列', async () => {
    const onValueChange = vi.fn<(date: Date) => void>();
    render(<ControlledPicker initial={at(10, 20)} onValueChange={onValueChange} />);
    const { hours, minutes } = await openPicker('10:20');

    await userEvent.click(within(hours).getByText('13'));

    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenLastCalledWith(at(13, 20));
    expect(screen.getByRole('dialog', { name: 'Choose a time' })).toBeInTheDocument();
    expect(hours).toHaveFocus();

    await userEvent.click(within(minutes).getByText('23'));

    expect(onValueChange).toHaveBeenCalledTimes(2);
    expect(onValueChange).toHaveBeenLastCalledWith(at(13, 23));
    expect(screen.getByRole('button', { name: '13:23' })).toBeInTheDocument();
    expect(minutes).toHaveFocus();
    expect(screen.getByRole('dialog', { name: 'Choose a time' })).toBeInTheDocument();
  });

  it('滚轮按 100px 一格累积，余数保留', async () => {
    const onValueChange = vi.fn<(date: Date) => void>();
    render(<ControlledPicker initial={at(21, 58)} onValueChange={onValueChange} />);
    const { minutes } = await openPicker('21:58');

    // 向上滚 deltaY 为负，与 ArrowUp 一样增加值。
    fireEvent.wheel(minutes, { deltaY: -100 });
    expect(onValueChange).toHaveBeenLastCalledWith(at(21, 59));

    // 60px 不够一格，不回调；再补 40px 才走一格，并保留 0 余数。
    fireEvent.wheel(minutes, { deltaY: -60 });
    expect(onValueChange).toHaveBeenCalledTimes(1);
    fireEvent.wheel(minutes, { deltaY: -40 });
    expect(onValueChange).toHaveBeenCalledTimes(2);
    expect(onValueChange).toHaveBeenLastCalledWith(at(21, 0));
  });

  it('只改时分：日期、秒、毫秒全部保留', async () => {
    const initial = at(21, 45, 30, 250);
    const onValueChange = vi.fn<(date: Date) => void>();
    render(<TimePicker value={initial} onValueChange={onValueChange} />);
    const { hours } = await openPicker('21:45');

    await userEvent.keyboard('{ArrowUp}');

    expect(onValueChange).toHaveBeenCalledTimes(1);
    const next = onValueChange.mock.calls[0]?.[0] as Date;
    expect(next).not.toBe(initial);
    expect([next.getFullYear(), next.getMonth(), next.getDate()]).toEqual([2024, 4, 10]);
    expect([
      next.getHours(),
      next.getMinutes(),
      next.getSeconds(),
      next.getMilliseconds(),
    ]).toEqual([22, 45, 30, 250]);
    // 受控值没变，列仍显示原值。
    expect(hours).toHaveAttribute('aria-valuenow', '21');
  });

  it('disabled 时是原生禁用按钮，点击不打开浮层', async () => {
    const onValueChange = vi.fn();
    render(
      <TimePicker value={at(9, 0)} onValueChange={onValueChange} disabled />,
    );
    const trigger = screen.getByRole('button', { name: '09:00' });
    expect(trigger).toBeDisabled();

    await userEvent.click(trigger);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('Field 的 label / hint 关联到触发按钮', () => {
    render(
      <Field label="Start time" hint="Doors open 15 minutes earlier.">
        <TimePicker value={at(9, 0)} onValueChange={() => {}} />
      </Field>,
    );
    const trigger = screen.getByRole('button', { name: /^Start time/ });
    const hint = screen.getByText('Doors open 15 minutes earlier.');

    expect(trigger).toHaveAttribute('id');
    expect(trigger).toHaveAttribute('aria-labelledby');
    expect(trigger.getAttribute('aria-describedby')).toContain(hint.id);
  });

  it('Esc 关闭浮层并把焦点还给 trigger', async () => {
    render(<ControlledPicker initial={at(9, 0)} />);
    const trigger = screen.getByRole('button', { name: '09:00' });
    await openPicker('09:00');

    await userEvent.keyboard('{Escape}');

    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    );
    await waitFor(() => expect(trigger).toHaveFocus());
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('转发 button props 与 className 到触发按钮', async () => {
    const onClick = vi.fn();
    render(
      <TimePicker
        value={at(9, 0)}
        onValueChange={() => {}}
        id="session-start"
        className="k:max-w-xs"
        aria-describedby="session-hint"
        aria-invalid
        title="Session start"
        onClick={onClick}
      />,
    );
    const trigger = screen.getByRole('button', { name: '09:00' });

    expect(trigger).toHaveAttribute('id', 'session-start');
    expect(trigger).toHaveAttribute('title', 'Session start');
    expect(trigger).toHaveAttribute('aria-describedby', 'session-hint');
    expect(trigger).toHaveAttribute('aria-invalid', 'true');
    expect(trigger).toHaveAttribute('type', 'button');
    expect(trigger).toHaveClass('kynthos-time-picker');
    expect(trigger).toHaveClass('k:max-w-xs');

    await userEvent.click(trigger);

    expect(onClick).toHaveBeenCalledTimes(1);
    expect(
      await screen.findByRole('dialog', { name: 'Choose a time' }),
    ).toBeInTheDocument();
  });

  it('size 档位反映成 data-size 与控件高度，禁用态用 token 化样式', () => {
    const { rerender } = render(<TimePicker value={at(9, 0)} onValueChange={() => {}} />);
    let trigger = screen.getByRole('button', { name: '09:00' });
    expect(trigger).toHaveAttribute('data-size', 'md');
    expect(trigger).toHaveClass('k:h-control-md');
    expect(trigger).not.toHaveClass('k:disabled:opacity-50');

    rerender(<TimePicker value={at(9, 0)} onValueChange={() => {}} size="sm" />);
    trigger = screen.getByRole('button', { name: '09:00' });
    expect(trigger).toHaveAttribute('data-size', 'sm');
    expect(trigger).toHaveClass('k:h-control-sm');

    rerender(<TimePicker value={at(9, 0)} onValueChange={() => {}} size="lg" disabled />);
    trigger = screen.getByRole('button', { name: '09:00' });
    expect(trigger).toHaveAttribute('data-size', 'lg');
    expect(trigger).toHaveClass('k:h-control-lg', 'k:disabled:bg-inset', 'k:disabled:border-line');
  });
});
