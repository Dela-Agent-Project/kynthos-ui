import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LayoutGrid } from 'lucide-react';
import { useState } from 'react';
import type * as React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Field } from '../Field/Field';
import { SegmentedControl } from './SegmentedControl';
import type { SegmentedControlProps } from './SegmentedControl';

const rangeOptions = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
] as const;

function Range(props: Omit<Partial<SegmentedControlProps>, 'options'>) {
  return <SegmentedControl aria-label="Calendar range" options={rangeOptions} {...props} />;
}

// Radix 的 roving focus 在 keydown 里用 setTimeout 移动焦点，所以按一次键后
// 要等焦点落定，再断言选中值。
async function pressKey(
  user: ReturnType<typeof userEvent.setup>,
  key: 'ArrowLeft' | 'ArrowRight' | 'Home' | 'End',
) {
  await user.keyboard(`{${key}}`);
}

describe('SegmentedControl', () => {
  it('渲染 radiogroup/radio 语义与稳定类名，点击选中并上报值', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Range defaultValue="day" onValueChange={onValueChange} />);

    const group = screen.getByRole('radiogroup', { name: 'Calendar range' });
    expect(group).toHaveClass('kynthos-segmented-control');
    expect(group).toHaveAttribute('data-slot', 'segmented-control');
    expect(group).toHaveAttribute('data-size', 'md');
    expect(group).toHaveAttribute('aria-orientation', 'horizontal');
    expect(group).toHaveAttribute('data-orientation', 'horizontal');

    const day = screen.getByRole('radio', { name: 'Day' });
    const week = screen.getByRole('radio', { name: 'Week' });
    expect(screen.getAllByRole('radio')).toHaveLength(3);
    expect(day).toHaveClass('kynthos-segmented-control-item');
    expect(day).toHaveAttribute('data-slot', 'segmented-control-item');
    expect(day).toHaveAttribute('data-value', 'day');
    expect(day).toHaveAttribute('aria-checked', 'true');
    expect(day).not.toHaveAttribute('aria-pressed');
    expect(day).toHaveClass('k:focus-visible:outline-2', 'k:focus-visible:outline-accent');

    await user.click(week);

    expect(week).toHaveAttribute('aria-checked', 'true');
    expect(day).toHaveAttribute('aria-checked', 'false');
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenCalledWith('week');
  });

  it('点击已选中的段不会取消选中，也不触发回调', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Range defaultValue="day" onValueChange={onValueChange} />);

    const day = screen.getByRole('radio', { name: 'Day' });
    await user.click(day);

    expect(day).toHaveAttribute('aria-checked', 'true');
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('方向键移动焦点并选中，默认 loop 在首尾绕回', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Range defaultValue="day" onValueChange={onValueChange} />);

    const day = screen.getByRole('radio', { name: 'Day' });
    const week = screen.getByRole('radio', { name: 'Week' });
    const month = screen.getByRole('radio', { name: 'Month' });

    await user.tab();
    await waitFor(() => expect(day).toHaveFocus());
    expect(day).toHaveAttribute('aria-checked', 'true');

    await pressKey(user, 'ArrowRight');
    await waitFor(() => expect(week).toHaveFocus());
    expect(week).toHaveAttribute('aria-checked', 'true');

    await pressKey(user, 'ArrowRight');
    await waitFor(() => expect(month).toHaveFocus());
    expect(month).toHaveAttribute('aria-checked', 'true');

    // 末项继续向右：绕回首项。
    await pressKey(user, 'ArrowRight');
    await waitFor(() => expect(day).toHaveFocus());
    expect(day).toHaveAttribute('aria-checked', 'true');

    // 首项向左：绕回末项。
    await pressKey(user, 'ArrowLeft');
    await waitFor(() => expect(month).toHaveFocus());
    expect(month).toHaveAttribute('aria-checked', 'true');

    expect(onValueChange.mock.calls.map(([value]) => value)).toEqual([
      'week',
      'month',
      'day',
      'month',
    ]);
  });

  it('loop=false 时方向键停在两端，不绕回', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Range defaultValue="day" loop={false} onValueChange={onValueChange} />);

    const day = screen.getByRole('radio', { name: 'Day' });
    const week = screen.getByRole('radio', { name: 'Week' });
    const month = screen.getByRole('radio', { name: 'Month' });

    await user.tab();
    await waitFor(() => expect(day).toHaveFocus());

    await pressKey(user, 'ArrowLeft');
    expect(day).toHaveFocus();

    await pressKey(user, 'ArrowRight');
    await waitFor(() => expect(week).toHaveFocus());
    await pressKey(user, 'ArrowRight');
    await waitFor(() => expect(month).toHaveFocus());

    // 末项继续向右：停住，不回到首项。
    await pressKey(user, 'ArrowRight');
    expect(month).toHaveFocus();
    expect(month).toHaveAttribute('aria-checked', 'true');
    expect(onValueChange.mock.calls.map(([value]) => value)).toEqual(['week', 'month']);
  });

  it('Home/End 跳到首末可用段并选中', async () => {
    const user = userEvent.setup();
    render(<Range defaultValue="week" />);

    const day = screen.getByRole('radio', { name: 'Day' });
    const week = screen.getByRole('radio', { name: 'Week' });
    const month = screen.getByRole('radio', { name: 'Month' });

    await user.tab();
    await waitFor(() => expect(week).toHaveFocus());

    await pressKey(user, 'End');
    await waitFor(() => expect(month).toHaveFocus());
    expect(month).toHaveAttribute('aria-checked', 'true');

    await pressKey(user, 'Home');
    await waitFor(() => expect(day).toHaveFocus());
    expect(day).toHaveAttribute('aria-checked', 'true');
  });

  it('上下方向键不动作：控件是水平单选组', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Range defaultValue="day" onValueChange={onValueChange} />);

    const day = screen.getByRole('radio', { name: 'Day' });
    await user.tab();
    await waitFor(() => expect(day).toHaveFocus());

    await user.keyboard('{ArrowDown}');
    await user.keyboard('{ArrowUp}');

    expect(day).toHaveFocus();
    expect(day).toHaveAttribute('aria-checked', 'true');
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('Tab 进入只移动焦点，不改变空值或未匹配的值', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Range onValueChange={onValueChange} />);

    await user.tab();
    const day = screen.getByRole('radio', { name: 'Day' });
    await waitFor(() => expect(day).toHaveFocus());
    expect(day).toHaveAttribute('aria-checked', 'false');
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('Tab 进入有选中值的组时保持原值，焦点落在选中段', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Range defaultValue="week" onValueChange={onValueChange} />);

    const week = screen.getByRole('radio', { name: 'Week' });
    await user.tab();
    await waitFor(() => expect(week).toHaveFocus());
    expect(week).toHaveAttribute('aria-checked', 'true');
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('受控模式：value 决定选中项，onValueChange 交给父组件', async () => {
    const user = userEvent.setup();

    function Controlled() {
      const [value, setValue] = useState('day');
      return <Range value={value} onValueChange={setValue} />;
    }

    render(<Controlled />);
    const day = screen.getByRole('radio', { name: 'Day' });
    const month = screen.getByRole('radio', { name: 'Month' });
    expect(day).toHaveAttribute('aria-checked', 'true');

    await user.click(month);

    expect(month).toHaveAttribute('aria-checked', 'true');
    expect(day).toHaveAttribute('aria-checked', 'false');
  });

  it('受控模式：父组件不更新 value 时选中状态不自行变化', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Range value="day" onValueChange={onValueChange} />);

    await user.click(screen.getByRole('radio', { name: 'Month' }));

    expect(onValueChange).toHaveBeenCalledWith('month');
    expect(screen.getByRole('radio', { name: 'Day' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
    expect(screen.getByRole('radio', { name: 'Month' })).toHaveAttribute(
      'aria-checked',
      'false',
    );
  });

  it('非受控模式：defaultValue 起步，点击后在内部维护值', async () => {
    const user = userEvent.setup();
    render(<Range defaultValue="week" />);

    const week = screen.getByRole('radio', { name: 'Week' });
    const month = screen.getByRole('radio', { name: 'Month' });
    expect(week).toHaveAttribute('aria-checked', 'true');

    await user.click(month);

    expect(month).toHaveAttribute('aria-checked', 'true');
    expect(week).toHaveAttribute('aria-checked', 'false');
  });

  it('整组 disabled：每段原生禁用、带原因描述，点击不改变选中', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Range
        defaultValue="week"
        disabled
        disabledMessage="The term is locked until grades are published."
        onValueChange={onValueChange}
      />,
    );

    const group = screen.getByRole('radiogroup', { name: 'Calendar range' });
    expect(group).toHaveAttribute('data-disabled', 'true');
    expect(group).toHaveAttribute('title', 'The term is locked until grades are published.');
    expect(group).toHaveAccessibleDescription(
      'The term is locked until grades are published.',
    );
    for (const radio of screen.getAllByRole('radio')) {
      expect(radio).toBeDisabled();
    }

    await user.click(screen.getByRole('radio', { name: 'Month' }));

    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole('radio', { name: 'Week' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
  });

  it('单个 disabled 选项被方向键跳过，也不会被点击选中', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <SegmentedControl
        aria-label="Calendar range"
        defaultValue="day"
        onValueChange={onValueChange}
        options={[
          { value: 'day', label: 'Day' },
          { value: 'week', label: 'Week', disabled: true },
          { value: 'month', label: 'Month' },
        ]}
      />,
    );

    const day = screen.getByRole('radio', { name: 'Day' });
    const skipped = screen.getByRole('radio', { name: 'Week' });
    const month = screen.getByRole('radio', { name: 'Month' });
    expect(skipped).toBeDisabled();
    expect(skipped).toHaveClass('k:disabled:opacity-50');

    await user.tab();
    await waitFor(() => expect(day).toHaveFocus());

    await pressKey(user, 'ArrowRight');
    await waitFor(() => expect(month).toHaveFocus());
    expect(month).toHaveAttribute('aria-checked', 'true');
    expect(skipped).toHaveAttribute('aria-checked', 'false');

    await user.click(skipped);
    expect(skipped).toHaveAttribute('aria-checked', 'false');
    expect(onValueChange.mock.calls.map(([value]) => value)).toEqual(['month']);
  });

  it('Field 注入标签、描述与错误：aria-invalid 传到组和每个段', () => {
    render(
      <Field
        label="Calendar range"
        hint="Choose how much the calendar shows at once."
        error="Pick a range before saving."
      >
        <SegmentedControl defaultValue="week" options={rangeOptions} />
      </Field>,
    );

    const group = screen.getByRole('radiogroup', { name: 'Calendar range' });
    expect(group).toHaveAttribute('aria-invalid', 'true');
    expect(group).toHaveAccessibleDescription(
      'Choose how much the calendar shows at once. Pick a range before saving.',
    );

    const week = screen.getByRole('radio', { name: 'Week' });
    expect(week).toHaveAttribute('aria-checked', 'true');
    expect(week).toHaveClass(
      'k:group-aria-invalid/segmented-control:border-danger-ink',
      'k:group-aria-invalid/segmented-control:aria-checked:border-danger-ink',
    );
  });

  it('每段都有可访问名：可见文字命名，纯图标段由 aria-label 命名', () => {
    render(
      <>
        <Range defaultValue="day" />
        <SegmentedControl
          aria-label="Workspace view"
          options={[{ value: 'grid', icon: LayoutGrid, 'aria-label': 'Grid view' }]}
        />
      </>,
    );

    expect(screen.getByRole('radio', { name: 'Day' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Week' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Month' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Grid view' })).toBeInTheDocument();
  });

  it('整组只有一个 Tab stop，Tab 离开时直接到下一个可聚焦元素', async () => {
    const user = userEvent.setup();
    render(
      <>
        <Range defaultValue="week" />
        <button type="button">After</button>
      </>,
    );

    const week = screen.getByRole('radio', { name: 'Week' });
    await user.tab();
    await waitFor(() => expect(week).toHaveFocus());

    await user.tab();
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
  });

  it('Space 选中当前焦点段（Tab 进入后仍可键盘选择）', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Range onValueChange={onValueChange} />);

    const day = screen.getByRole('radio', { name: 'Day' });
    await user.tab();
    await waitFor(() => expect(day).toHaveFocus());

    await user.keyboard(' ');

    expect(day).toHaveAttribute('aria-checked', 'true');
    expect(onValueChange).toHaveBeenCalledWith('day');
  });

  it('Enter 不会提交所在表单：每段都是 type=button', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Range defaultValue="day" />
      </form>,
    );

    const day = screen.getByRole('radio', { name: 'Day' });
    await user.tab();
    await waitFor(() => expect(day).toHaveFocus());
    await user.keyboard('{Enter}');

    expect(onSubmit).not.toHaveBeenCalled();
  });
});
