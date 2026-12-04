import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { act, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Field } from '../Field/Field';
import { Slider } from './Slider';

function getThumb(label = 'Volume') {
  return screen.getByRole('slider', { name: label });
}

describe('Slider', () => {
  it('渲染单值 thumb：稳定类名、data-slot 与 ARIA 值域', () => {
    render(<Slider aria-label="Volume" defaultValue={40} />);

    const thumb = getThumb();
    expect(thumb).toHaveAttribute('data-slot', 'slider-thumb');
    expect(thumb).toHaveClass('kynthos-slider-thumb', 'k:size-6', 'k:bg-accent-ink', 'k:border-surface');
    expect(thumb).toHaveAttribute('aria-valuenow', '40');
    expect(thumb).toHaveAttribute('aria-valuemin', '0');
    expect(thumb).toHaveAttribute('aria-valuemax', '100');
    expect(thumb).toHaveAttribute('aria-orientation', 'horizontal');

    const root = thumb.closest('[data-slot="slider"]');
    expect(root).toHaveClass('kynthos-slider');
    expect(root).toHaveAttribute('data-orientation', 'horizontal');

    const track = root?.querySelector('[data-slot="slider-track"]');
    expect(track).toHaveClass('kynthos-slider-track', 'k:bg-line', 'k:outline-line-control');
    const range = root?.querySelector('[data-slot="slider-range"]');
    expect(range).toHaveClass('kynthos-slider-range', 'k:bg-accent');
  });

  it('方向键按 step 步进，并在两端夹住', async () => {
    const user = userEvent.setup();
    render(<Slider aria-label="Volume" defaultValue={40} min={0} max={100} step={5} />);
    const thumb = getThumb();
    act(() => thumb.focus());

    await user.keyboard('{ArrowRight}');
    expect(thumb).toHaveAttribute('aria-valuenow', '45');

    await user.keyboard('{ArrowUp}');
    expect(thumb).toHaveAttribute('aria-valuenow', '50');

    await user.keyboard('{ArrowLeft}');
    expect(thumb).toHaveAttribute('aria-valuenow', '45');

    await user.keyboard('{ArrowDown}');
    expect(thumb).toHaveAttribute('aria-valuenow', '40');
  });

  it('步进越过边界时停在 min / max，不再改变', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Slider
        aria-label="Volume"
        defaultValue={98}
        min={0}
        max={100}
        step={5}
        onValueChange={onValueChange}
      />,
    );
    const thumb = getThumb();
    act(() => thumb.focus());

    await user.keyboard('{ArrowUp}');
    expect(thumb).toHaveAttribute('aria-valuenow', '100');
    expect(onValueChange).toHaveBeenLastCalledWith(100);

    await user.keyboard('{ArrowUp}');
    expect(thumb).toHaveAttribute('aria-valuenow', '100');
    expect(onValueChange).toHaveBeenCalledTimes(1);
  });

  it('Home / End 跳到 min / max', async () => {
    const user = userEvent.setup();
    render(<Slider aria-label="Volume" defaultValue={40} min={10} max={90} step={5} />);
    const thumb = getThumb();
    act(() => thumb.focus());

    await user.keyboard('{Home}');
    expect(thumb).toHaveAttribute('aria-valuenow', '10');

    await user.keyboard('{End}');
    expect(thumb).toHaveAttribute('aria-valuenow', '90');
  });

  it('PageUp / PageDown 与 Shift+方向键一次走十步', async () => {
    const user = userEvent.setup();
    render(<Slider aria-label="Volume" defaultValue={40} min={0} max={100} step={5} />);
    const thumb = getThumb();
    act(() => thumb.focus());

    await user.keyboard('{PageUp}');
    expect(thumb).toHaveAttribute('aria-valuenow', '90');

    await user.keyboard('{PageUp}');
    expect(thumb).toHaveAttribute('aria-valuenow', '100');

    await user.keyboard('{PageDown}');
    expect(thumb).toHaveAttribute('aria-valuenow', '50');

    await user.keyboard('{Shift>}{ArrowRight}{/Shift}');
    expect(thumb).toHaveAttribute('aria-valuenow', '100');
  });

  it('dir=rtl 时水平方向键跟随轨道方向翻转', async () => {
    const user = userEvent.setup();
    render(<Slider aria-label="Volume" defaultValue={40} step={5} dir="rtl" />);
    const thumb = getThumb();
    act(() => thumb.focus());

    await user.keyboard('{ArrowLeft}');
    expect(thumb).toHaveAttribute('aria-valuenow', '45');

    await user.keyboard('{ArrowRight}');
    expect(thumb).toHaveAttribute('aria-valuenow', '40');
  });

  it('disabled：thumb 离开 Tab 顺序，键盘与指针都不改值', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Slider
        aria-label="Volume"
        defaultValue={40}
        disabled
        onValueChange={onValueChange}
      />,
    );
    const thumb = getThumb();
    const root = thumb.closest('[data-slot="slider"]');

    expect(root).toHaveAttribute('data-disabled');
    expect(thumb).toHaveAttribute('data-disabled');
    expect(thumb).toHaveAttribute('aria-disabled', 'true');
    expect(thumb).not.toHaveAttribute('tabindex');

    act(() => thumb.focus());
    expect(thumb).not.toHaveFocus();

    await user.keyboard('{ArrowRight}');
    expect(thumb).toHaveAttribute('aria-valuenow', '40');
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('受控：value 决定显示值，onValueChange 上报数字且不可自行翻转', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { rerender } = render(
      <Slider aria-label="Volume" value={30} onValueChange={onValueChange} />,
    );
    const thumb = getThumb();
    act(() => thumb.focus());

    await user.keyboard('{ArrowRight}');
    expect(onValueChange).toHaveBeenCalledWith(31);
    // 父组件还没把新值传回来，thumb 必须停在 30。
    expect(thumb).toHaveAttribute('aria-valuenow', '30');

    rerender(
      <Slider aria-label="Volume" value={31} onValueChange={onValueChange} />,
    );
    expect(getThumb()).toHaveAttribute('aria-valuenow', '31');
  });

  it('键盘步进结束触发一次 onValueCommit', async () => {
    const user = userEvent.setup();
    const onValueCommit = vi.fn();
    render(
      <Slider
        aria-label="Volume"
        defaultValue={40}
        step={5}
        onValueCommit={onValueCommit}
      />,
    );
    const thumb = getThumb();
    act(() => thumb.focus());

    await user.keyboard('{ArrowRight}');
    expect(onValueCommit).toHaveBeenCalledTimes(1);
    expect(onValueCommit).toHaveBeenCalledWith(45);
  });

  it('受控值先夹到 min..max，非有限数回退到 min', () => {
    const { rerender } = render(
      <Slider aria-label="Volume" value={150} min={0} max={100} />,
    );
    expect(getThumb()).toHaveAttribute('aria-valuenow', '100');

    rerender(<Slider aria-label="Volume" value={-20} min={0} max={100} />);
    expect(getThumb()).toHaveAttribute('aria-valuenow', '0');

    rerender(<Slider aria-label="Volume" value={Number.NaN} min={0} max={100} />);
    expect(getThumb()).toHaveAttribute('aria-valuenow', '0');
  });

  it('Field 注入的 label、hint 与 error 落到 thumb 上', () => {
    render(
      <Field
        label="Daily study goal"
        hint="Minutes of focused study."
        error="Choose a goal to continue."
      >
        <Slider defaultValue={90} min={0} max={240} step={15} />
      </Field>,
    );

    const thumb = getThumb('Daily study goal');
    expect(thumb).toHaveAccessibleDescription(
      'Minutes of focused study. Choose a goal to continue.',
    );
    expect(thumb).toHaveAttribute('aria-invalid', 'true');
    expect(thumb).toHaveClass('k:group-aria-invalid/slider:bg-danger-ink');

    const root = thumb.closest('[data-slot="slider"]');
    expect(root).toHaveAttribute('aria-invalid', 'true');
    expect(root?.querySelector('[data-slot="slider-range"]')).toHaveClass(
      'k:group-aria-invalid/slider:bg-danger',
    );
  });

  it('点击 Field 的 label 会把焦点交给滑块 thumb', async () => {
    const user = userEvent.setup();
    render(
      <Field label="Daily study goal">
        <Slider defaultValue={90} min={0} max={240} step={15} />
      </Field>,
    );
    const thumb = getThumb('Daily study goal');
    // label 的 htmlFor 指向 thumb；thumb 是可聚焦的原生 button，所以点击
    // 标签会真正聚焦滑块，而不是停在一个不可聚焦的 span 上。
    await user.click(screen.getByText('Daily study goal'));
    expect(thumb).toHaveFocus();
  });

  it('外部 aria-labelledby 命名 thumb，aria-valuetext 原样透传', () => {
    render(
      <>
        <span id="volume-label">Playback volume</span>
        <Slider
          aria-labelledby="volume-label"
          aria-valuetext="20 percent"
          aria-required
          aria-errormessage="volume-error"
          defaultValue={20}
        />
      </>,
    );

    const thumb = getThumb('Playback volume');
    expect(thumb).toHaveAttribute('aria-valuetext', '20 percent');
    expect(thumb).toHaveAttribute('aria-required', 'true');
    expect(thumb).toHaveAttribute('aria-errormessage', 'volume-error');
    expect(thumb).toHaveAttribute('aria-valuenow', '20');
  });

  it('name 透传到表单：表单内渲染携带当前值的隐藏 input', () => {
    const { container } = render(
      <form>
        <Slider aria-label="Volume" name="volume" defaultValue={40} />
      </form>,
    );

    const input = container.querySelector('input[name="volume"]');
    expect(input).not.toBeNull();
    expect(input).toHaveValue('40');
  });

  it('受控 demo 的可见数值随 onValueChange 更新', async () => {
    const user = userEvent.setup();

    function Controlled() {
      const [value, setValue] = useState(32);
      return (
        <>
          <Slider
            aria-label="Font size"
            value={value}
            onValueChange={setValue}
            min={12}
            max={48}
            step={2}
          />
          <output data-testid="value">{value} px</output>
        </>
      );
    }

    render(<Controlled />);
    const thumb = getThumb('Font size');
    act(() => thumb.focus());

    await user.keyboard('{ArrowRight}');
    expect(screen.getByTestId('value')).toHaveTextContent('34 px');
    expect(thumb).toHaveAttribute('aria-valuenow', '34');
  });
});
