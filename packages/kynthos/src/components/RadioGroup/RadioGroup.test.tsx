import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { act, useState } from 'react';
import type * as React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Field } from '../Field/Field';
import { RadioGroup, RadioGroupItem } from './RadioGroup';

function ThreeOptions({
  groupProps,
}: {
  groupProps?: React.ComponentProps<typeof RadioGroup>;
}) {
  return (
    <RadioGroup aria-label="Study time" {...groupProps}>
      <RadioGroupItem value="morning" aria-label="Morning" />
      <RadioGroupItem value="afternoon" aria-label="Afternoon" />
      <RadioGroupItem value="evening" aria-label="Evening" />
    </RadioGroup>
  );
}

// 真实键盘是按住方向键后焦点才移动（Radix 在焦点落定时补一次 click 来选中），
// 所以测试用 {Key>} 按住、等焦点到位、再 {/Key} 松开，而不是一次按到底。
async function pressArrow(
  user: ReturnType<typeof userEvent.setup>,
  key: 'ArrowDown' | 'ArrowUp',
  target: HTMLElement,
) {
  await user.keyboard(`{${key}>}`);
  await waitFor(() => expect(target).toHaveFocus());
  await user.keyboard(`{/${key}}`);
}

describe('RadioGroup', () => {
  it('点击选中一项，根与 Item 带稳定类名和 data-slot', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<ThreeOptions groupProps={{ onValueChange }} />);

    const group = screen.getByRole('radiogroup', { name: 'Study time' });
    expect(group).toHaveClass('kynthos-radio-group');
    expect(group).toHaveAttribute('data-slot', 'radio-group');
    expect(group).toHaveAttribute('data-orientation', 'vertical');
    expect(group).toHaveAttribute('aria-orientation', 'vertical');

    const afternoon = screen.getByRole('radio', { name: 'Afternoon' });
    expect(afternoon).toHaveClass('kynthos-radio');
    expect(afternoon).toHaveAttribute('data-slot', 'radio-group-item');
    expect(afternoon).toHaveAttribute('aria-checked', 'false');

    await user.click(afternoon);

    expect(afternoon).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('radio', { name: 'Morning' })).toHaveAttribute(
      'aria-checked',
      'false',
    );
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenCalledWith('afternoon');
  });

  it('受控：父组件的 value 决定选中项，变更经 onValueChange 上报', async () => {
    const user = userEvent.setup();

    function Controlled() {
      const [value, setValue] = useState('morning');
      return (
        <RadioGroup aria-label="Study time" value={value} onValueChange={setValue}>
          <RadioGroupItem value="morning" aria-label="Morning" />
          <RadioGroupItem value="afternoon" aria-label="Afternoon" />
        </RadioGroup>
      );
    }

    render(<Controlled />);
    const morning = screen.getByRole('radio', { name: 'Morning' });
    const afternoon = screen.getByRole('radio', { name: 'Afternoon' });
    expect(morning).toHaveAttribute('aria-checked', 'true');

    await user.click(afternoon);

    expect(afternoon).toHaveAttribute('aria-checked', 'true');
    expect(morning).toHaveAttribute('aria-checked', 'false');
  });

  it('方向键移动焦点并选中，loop 默认 true 时从末项绕回首项', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<ThreeOptions groupProps={{ onValueChange }} />);

    const first = screen.getByRole('radio', { name: 'Morning' });
    const second = screen.getByRole('radio', { name: 'Afternoon' });
    const third = screen.getByRole('radio', { name: 'Evening' });

    // Tab 进入组：未选中时落在第一个可用项。
    await user.tab();
    expect(first).toHaveFocus();

    await pressArrow(user, 'ArrowDown', second);
    expect(second).toHaveAttribute('aria-checked', 'true');
    expect(onValueChange).toHaveBeenLastCalledWith('afternoon');

    await pressArrow(user, 'ArrowDown', third);
    expect(third).toHaveAttribute('aria-checked', 'true');

    // 末项继续向下：loop=true 绕回首项，焦点与选中一起回到 Morning。
    await pressArrow(user, 'ArrowDown', first);
    expect(first).toHaveAttribute('aria-checked', 'true');
    expect(onValueChange).toHaveBeenLastCalledWith('morning');

    // 首项向上：绕回末项。
    await pressArrow(user, 'ArrowUp', third);
    expect(third).toHaveAttribute('aria-checked', 'true');
  });

  it('loop=false 时方向键停在两端，不绕回', async () => {
    const user = userEvent.setup();
    render(<ThreeOptions groupProps={{ loop: false }} />);

    const first = screen.getByRole('radio', { name: 'Morning' });
    const third = screen.getByRole('radio', { name: 'Evening' });

    await user.tab();
    expect(first).toHaveFocus();

    await pressArrow(user, 'ArrowUp', first);
    expect(first).toHaveFocus();

    await pressArrow(user, 'ArrowDown', screen.getByRole('radio', { name: 'Afternoon' }));
    await pressArrow(user, 'ArrowDown', third);
    expect(third).toHaveFocus();

    await pressArrow(user, 'ArrowDown', third);
    expect(third).toHaveFocus();
  });

  it('方向键跳过 disabled 项，点击 disabled 项不改变选中', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <RadioGroup aria-label="Study time" onValueChange={onValueChange}>
        <RadioGroupItem value="morning" aria-label="Morning" />
        <RadioGroupItem value="afternoon" aria-label="Afternoon" disabled />
        <RadioGroupItem value="evening" aria-label="Evening" />
      </RadioGroup>,
    );

    const first = screen.getByRole('radio', { name: 'Morning' });
    const skipped = screen.getByRole('radio', { name: 'Afternoon' });
    const third = screen.getByRole('radio', { name: 'Evening' });
    expect(skipped).toBeDisabled();

    await user.tab();
    expect(first).toHaveFocus();

    await pressArrow(user, 'ArrowDown', third);
    expect(third).toHaveAttribute('aria-checked', 'true');
    expect(skipped).toHaveAttribute('aria-checked', 'false');
    expect(onValueChange).not.toHaveBeenCalledWith('afternoon');

    await user.click(skipped);
    expect(skipped).toHaveAttribute('aria-checked', 'false');
    expect(onValueChange).not.toHaveBeenCalledWith('afternoon');
  });

  it('整组 disabled 时每一项都禁用且不可选', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <RadioGroup
        aria-label="Locked group"
        defaultValue="morning"
        disabled
        onValueChange={onValueChange}
      >
        <RadioGroupItem value="morning" aria-label="Morning" />
        <RadioGroupItem value="afternoon" aria-label="Afternoon" />
      </RadioGroup>,
    );

    const group = screen.getByRole('radiogroup', { name: 'Locked group' });
    expect(group).toHaveAttribute('data-disabled');
    for (const radio of screen.getAllByRole('radio')) {
      expect(radio).toBeDisabled();
    }

    await user.click(screen.getByRole('radio', { name: 'Afternoon' }));
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole('radio', { name: 'Morning' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
  });

  it('16px 圆点外有 26px 透明热区，点击热区也能选中', async () => {
    const user = userEvent.setup();
    render(<ThreeOptions />);

    const radio = screen.getByRole('radio', { name: 'Morning' });
    const hitArea = radio.querySelector('[data-slot="radio-group-hit-area"]');
    expect(hitArea).not.toBeNull();
    expect(hitArea).toHaveAttribute('aria-hidden', 'true');
    expect(hitArea).toHaveClass('k:absolute', 'k:-inset-1.5');

    await user.click(hitArea as HTMLElement);

    expect(radio).toHaveAttribute('aria-checked', 'true');
  });

  it('Field 注入的可访问名、描述与错误落到 radiogroup 上', () => {
    render(
      <Field label="Study time" hint="Choose one block" error="Pick a study time">
        <RadioGroup name="study-time">
          <RadioGroupItem value="morning" aria-label="Morning" />
          <RadioGroupItem value="afternoon" aria-label="Afternoon" />
        </RadioGroup>
      </Field>,
    );

    const group = screen.getByRole('radiogroup', { name: 'Study time' });
    expect(group).toHaveAttribute('aria-invalid', 'true');
    expect(group).toHaveAccessibleDescription('Choose one block Pick a study time');
    expect(screen.getByRole('radio', { name: 'Morning' })).toHaveClass(
      'k:group-aria-invalid/radio-group:border-danger-ink',
      'k:group-aria-invalid/radio-group:aria-checked:border-danger-ink',
    );
  });

  it('Space 选中当前焦点项', async () => {
    const user = userEvent.setup();
    render(<ThreeOptions />);

    const second = screen.getByRole('radio', { name: 'Afternoon' });
    act(() => second.focus());
    await user.keyboard(' ');

    expect(second).toHaveAttribute('aria-checked', 'true');
  });

  it('原生 label 扩大点击区域，aria-labelledby 提供可访问名', async () => {
    const user = userEvent.setup();
    render(
      <RadioGroup aria-label="Study time">
        <label htmlFor="rg-morning" id="rg-morning-label" className="k:py-1.5">
          <RadioGroupItem
            id="rg-morning"
            value="morning"
            aria-labelledby="rg-morning-label"
          />
          Morning
        </label>
      </RadioGroup>,
    );

    const radio = screen.getByRole('radio', { name: 'Morning' });
    await user.click(screen.getByText('Morning'));

    expect(radio).toHaveAttribute('aria-checked', 'true');
  });

  it('radiogroup 通过 aria-labelledby 获得可访问名', () => {
    render(
      <>
        <span id="slot-label">Preferred study slot</span>
        <RadioGroup aria-labelledby="slot-label">
          <RadioGroupItem value="morning" aria-label="Morning" />
        </RadioGroup>
      </>,
    );

    expect(
      screen.getByRole('radiogroup', { name: 'Preferred study slot' }),
    ).toBeInTheDocument();
  });

  it('horizontal 方向反映到 aria/data 属性并横向排布', () => {
    render(<ThreeOptions groupProps={{ orientation: 'horizontal' }} />);
    const group = screen.getByRole('radiogroup', { name: 'Study time' });
    expect(group).toHaveAttribute('aria-orientation', 'horizontal');
    expect(group).toHaveAttribute('data-orientation', 'horizontal');
    expect(group).toHaveClass('k:flex');
  });
});
