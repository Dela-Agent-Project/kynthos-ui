import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { NumberStepper } from './NumberStepper';
import type { NumberStepperProps } from './NumberStepper';

// 受控组件的测试脚手架：把 value 放进本地 state，让点击与键盘能看到值的变化。
function Harness({
  initial = 3,
  ...props
}: Omit<NumberStepperProps, 'value' | 'onValueChange'> & { initial?: number }) {
  const [value, setValue] = useState(initial);
  return <NumberStepper {...props} value={value} onValueChange={setValue} />;
}

describe('NumberStepper', () => {
  it('渲染 group、spinbutton 与两个具名按钮，并带稳定类名与 ARIA 边界', () => {
    render(<Harness label="Seats" min={1} max={8} />);

    const group = screen.getByRole('group', { name: 'Seats' });
    expect(group).toHaveClass('kynthos-number-stepper', 'k:h-control-md', 'k:bg-field', 'k:shadow-hairline');
    expect(group).toHaveAttribute('data-slot', 'number-stepper');
    expect(group).not.toHaveAttribute('data-disabled');

    const input = screen.getByRole('spinbutton', { name: 'Seats' });
    expect(input).toHaveAttribute('aria-valuemin', '1');
    expect(input).toHaveAttribute('aria-valuemax', '8');
    expect(input).toHaveAttribute('aria-valuenow', '3');
    expect(input).not.toHaveAttribute('aria-valuetext');
    expect(input).toHaveValue('3');

    expect(screen.getByRole('button', { name: 'Decrease Seats' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Increase Seats' })).toBeEnabled();
  });

  it('点击按钮按一档步进，并同步 aria-valuenow', async () => {
    const user = userEvent.setup();
    render(<Harness label="Seats" min={1} max={8} />);
    const input = screen.getByRole('spinbutton', { name: 'Seats' });

    await user.click(screen.getByRole('button', { name: 'Increase Seats' }));
    expect(input).toHaveValue('4');
    expect(input).toHaveAttribute('aria-valuenow', '4');

    await user.click(screen.getByRole('button', { name: 'Decrease Seats' }));
    await user.click(screen.getByRole('button', { name: 'Decrease Seats' }));
    expect(input).toHaveValue('2');
    expect(input).toHaveAttribute('aria-valuenow', '2');
  });

  it('到达 min/max 时对应按钮禁用，回调不会越界', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { rerender } = render(
      <NumberStepper label="Seats" value={1} min={1} max={8} onValueChange={onValueChange} />,
    );

    expect(screen.getByRole('button', { name: 'Decrease Seats' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Increase Seats' }));
    expect(onValueChange).toHaveBeenCalledWith(2);

    rerender(<NumberStepper label="Seats" value={8} min={1} max={8} onValueChange={onValueChange} />);
    expect(screen.getByRole('button', { name: 'Increase Seats' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Decrease Seats' }));
    expect(onValueChange).toHaveBeenLastCalledWith(7);
  });

  it('遵守 step，并在边界处停住', async () => {
    const user = userEvent.setup();
    render(<Harness label="Session length" initial={10} min={0} max={20} step={5} />);
    const input = screen.getByRole('spinbutton', { name: 'Session length' });

    await user.click(screen.getByRole('button', { name: 'Increase Session length' }));
    expect(input).toHaveAttribute('aria-valuenow', '15');
    await user.click(screen.getByRole('button', { name: 'Increase Session length' }));
    expect(input).toHaveAttribute('aria-valuenow', '20');
    expect(screen.getByRole('button', { name: 'Increase Session length' })).toBeDisabled();
  });

  it('键盘：方向键一档，Page 键十档，Home/End 到两端', async () => {
    const user = userEvent.setup();
    render(<Harness label="Seats" min={0} max={100} />);
    const input = screen.getByRole('spinbutton', { name: 'Seats' });
    await user.click(input);

    await user.keyboard('{ArrowUp}');
    expect(input).toHaveAttribute('aria-valuenow', '4');
    await user.keyboard('{ArrowDown}');
    expect(input).toHaveAttribute('aria-valuenow', '3');
    await user.keyboard('{PageUp}');
    expect(input).toHaveAttribute('aria-valuenow', '13');
    await user.keyboard('{PageDown}');
    expect(input).toHaveAttribute('aria-valuenow', '3');
    await user.keyboard('{Home}');
    expect(input).toHaveAttribute('aria-valuenow', '0');
    await user.keyboard('{End}');
    expect(input).toHaveAttribute('aria-valuenow', '100');
  });

  it('方向键、Page、Home、End 都调用 preventDefault，避免页面滚动', () => {
    render(<Harness label="Seats" min={0} max={100} />);
    const input = screen.getByRole('spinbutton', { name: 'Seats' });

    for (const key of ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End']) {
      expect(fireEvent.keyDown(input, { key })).toBe(false);
    }
  });

  it('输入合法数字后按 Enter 提交，失焦也会提交', async () => {
    const user = userEvent.setup();
    render(<Harness label="Seats" min={1} max={8} />);
    const input = screen.getByRole('spinbutton', { name: 'Seats' });

    await user.click(input);
    await user.clear(input);
    await user.type(input, '7{Enter}');
    expect(input).toHaveValue('7');
    expect(input).toHaveAttribute('aria-valuenow', '7');

    await user.clear(input);
    await user.type(input, '5');
    await user.tab();
    expect(input).toHaveValue('5');
    expect(input).toHaveAttribute('aria-valuenow', '5');
  });

  it('输入越界或小数时四舍五入并 clamp 到边界', async () => {
    const user = userEvent.setup();
    render(<Harness label="Seats" min={1} max={8} />);
    const input = screen.getByRole('spinbutton', { name: 'Seats' });

    await user.click(input);
    await user.clear(input);
    await user.type(input, '99{Enter}');
    expect(input).toHaveValue('8');

    await user.clear(input);
    await user.type(input, '-4{Enter}');
    expect(input).toHaveValue('1');

    await user.clear(input);
    await user.type(input, '4.6{Enter}');
    expect(input).toHaveValue('5');
  });

  it('空串或非数字在提交时回退当前值，不触发回调', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<NumberStepper label="Seats" value={3} min={1} max={8} onValueChange={onValueChange} />);
    const input = screen.getByRole('spinbutton', { name: 'Seats' });

    await user.click(input);
    await user.clear(input);
    await user.keyboard('{Enter}');
    expect(input).toHaveValue('3');
    expect(onValueChange).not.toHaveBeenCalled();

    await user.clear(input);
    await user.type(input, 'abc{Enter}');
    expect(input).toHaveValue('3');
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('Esc 放弃草稿，回到当前值且不触发回调', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<NumberStepper label="Seats" value={3} min={1} max={8} onValueChange={onValueChange} />);
    const input = screen.getByRole('spinbutton', { name: 'Seats' });

    await user.click(input);
    await user.clear(input);
    await user.type(input, '9');
    expect(input).toHaveValue('9');

    await user.keyboard('{Escape}');
    expect(input).toHaveValue('3');
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('disabled 时按钮与输入都禁用，点击与输入不改变值', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <NumberStepper
        label="Attendees"
        value={3}
        min={1}
        max={8}
        onValueChange={onValueChange}
        disabled
      />,
    );

    const group = screen.getByRole('group', { name: 'Attendees' });
    const input = screen.getByRole('spinbutton', { name: 'Attendees' });
    expect(group).toHaveAttribute('data-disabled', 'true');
    expect(input).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Decrease Attendees' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Increase Attendees' })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'Increase Attendees' }));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('有 unit 时 aria-valuetext 带单位，单位文字对读屏隐藏', () => {
    render(<Harness label="Session length" initial={30} min={15} max={60} step={15} unit="min" />);

    const input = screen.getByRole('spinbutton', { name: 'Session length' });
    expect(input).toHaveAttribute('aria-valuetext', '30 min');

    const unit = screen.getByText('min');
    expect(unit).toHaveAttribute('data-slot', 'number-stepper-unit');
    expect(unit).toHaveAttribute('aria-hidden', 'true');
    expect(unit).toHaveClass('k:text-ink-3');
  });

  it('受控值越界或 step 非法时回退为安全值', () => {
    render(
      <NumberStepper label="Seats" value={200} min={0} max={100} step={0} onValueChange={() => {}} />,
    );

    const input = screen.getByRole('spinbutton', { name: 'Seats' });
    expect(input).toHaveAttribute('aria-valuenow', '100');
    expect(input).toHaveValue('100');

    expect(screen.getByRole('button', { name: 'Decrease Seats' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Increase Seats' })).toBeDisabled();
  });

  it('className 合并与 div 属性透传', () => {
    render(<Harness label="Seats" className="k:mt-2" data-testid="stepper" />);

    const group = screen.getByTestId('stepper');
    expect(group).toHaveClass('kynthos-number-stepper', 'k:mt-2');
    expect(group).toHaveAttribute('role', 'group');
  });
});
