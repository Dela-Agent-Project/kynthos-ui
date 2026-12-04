import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DatePicker } from './DatePicker';

// 固定日期，避免依赖运行时的「今天」。2024-05-10 是周五。
const may = (day: number, hour = 0, minute = 0) =>
  new Date(2024, 4, day, hour, minute);

function renderPicker(options: {
  value?: Date | null;
  placeholder?: string;
  disabled?: boolean;
} = {}) {
  const onValueChange = vi.fn<(date: Date) => void>();
  render(
    <DatePicker
      value={options.value === undefined ? may(10) : options.value}
      onValueChange={onValueChange}
      placeholder={options.placeholder}
      disabled={options.disabled}
    />,
  );
  return { onValueChange };
}

describe('DatePicker', () => {
  it('点击 trigger 打开 dialog，焦点进入日历的选中日', async () => {
    renderPicker({ value: may(10) });
    const trigger = screen.getByRole('button', { name: 'May 10, 2024' });
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await userEvent.click(trigger);

    expect(
      await screen.findByRole('dialog', { name: 'Choose a date' }),
    ).toBeInTheDocument();
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await waitFor(() =>
      expect(screen.getByRole('gridcell', { name: /May 10, 2024/ })).toHaveFocus(),
    );
  });

  it('选择日期后调用 onValueChange 并关闭，时分沿用原 value', async () => {
    const { onValueChange } = renderPicker({ value: may(10, 14, 30) });
    await userEvent.click(screen.getByRole('button', { name: 'May 10, 2024' }));
    await screen.findByRole('dialog', { name: 'Choose a date' });

    await userEvent.click(screen.getByRole('gridcell', { name: /May 15, 2024/ }));

    expect(onValueChange).toHaveBeenCalledTimes(1);
    const picked = onValueChange.mock.calls[0]?.[0] as Date;
    expect([
      picked.getFullYear(),
      picked.getMonth(),
      picked.getDate(),
      picked.getHours(),
      picked.getMinutes(),
    ]).toEqual([2024, 4, 15, 14, 30]);
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    );
  });

  it('未选时显示 placeholder，并作为触发器的可访问名', () => {
    renderPicker({ value: null, placeholder: 'Pick a date' });
    const trigger = screen.getByRole('button', { name: 'Pick a date' });
    expect(trigger).toHaveTextContent('Pick a date');
    expect(trigger).toHaveAttribute('data-empty', 'true');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('Esc 关闭浮层并把焦点还给 trigger', async () => {
    renderPicker({ value: may(10) });
    const trigger = screen.getByRole('button', { name: 'May 10, 2024' });
    await userEvent.click(trigger);
    await screen.findByRole('dialog', { name: 'Choose a date' });

    await userEvent.keyboard('{Escape}');

    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    );
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it('disabled 时是原生禁用按钮，点击不打开浮层', async () => {
    renderPicker({ value: null, placeholder: 'Pick a date', disabled: true });
    const trigger = screen.getByRole('button', { name: 'Pick a date' });
    expect(trigger).toBeDisabled();

    await userEvent.click(trigger);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('转发 id 与 aria 关联到触发按钮', () => {
    render(
      <DatePicker
        value={may(10)}
        onValueChange={() => {}}
        id="deadline"
        aria-describedby="deadline-hint"
        aria-invalid
      />,
    );
    const trigger = screen.getByRole('button', { name: 'May 10, 2024' });
    expect(trigger).toHaveAttribute('data-slot', 'date-picker');
    expect(trigger).toHaveAttribute('id', 'deadline');
    expect(trigger).toHaveAttribute('aria-describedby', 'deadline-hint');
    expect(trigger).toHaveAttribute('aria-invalid', 'true');
    // 原生 button 的 name 不参与表单提交，所以组件不暴露这个容易误导的 prop。
    expect(trigger).not.toHaveAttribute('name');
  });

  it('size 档位反映成 data-size 与控件高度', () => {
    const { rerender } = render(<DatePicker value={may(10)} onValueChange={() => {}} />);
    let trigger = screen.getByRole('button', { name: 'May 10, 2024' });
    expect(trigger).toHaveAttribute('data-size', 'md');
    expect(trigger).toHaveClass('k:h-control-md');

    rerender(<DatePicker value={may(10)} onValueChange={() => {}} size="sm" />);
    trigger = screen.getByRole('button', { name: 'May 10, 2024' });
    expect(trigger).toHaveAttribute('data-size', 'sm');
    expect(trigger).toHaveClass('k:h-control-sm');

    rerender(<DatePicker value={may(10)} onValueChange={() => {}} size="lg" />);
    trigger = screen.getByRole('button', { name: 'May 10, 2024' });
    expect(trigger).toHaveAttribute('data-size', 'lg');
    expect(trigger).toHaveClass('k:h-control-lg');
  });

  it('禁用态用 token 化的底色与描边，不叠整体透明度', () => {
    render(<DatePicker value={may(10)} onValueChange={() => {}} disabled />);
    const trigger = screen.getByRole('button', { name: 'May 10, 2024' });
    expect(trigger).toHaveClass('k:disabled:bg-inset', 'k:disabled:border-line');
    expect(trigger).not.toHaveClass('k:disabled:opacity-50');
  });
});
