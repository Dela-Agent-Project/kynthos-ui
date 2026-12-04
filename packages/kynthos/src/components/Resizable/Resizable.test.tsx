import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Resizable, type ResizableProps } from './Resizable';

function noop() {}

// 受控组件没有内部值：测试里用一个小的受控壳把 onValueChange 写回 state，
// 这样才能验证 aria-valuenow 与可见数字随键盘 / 指针更新。
type HarnessProps = Partial<Omit<ResizableProps, 'value' | 'onValueChange'>> & {
  initial?: number;
  onValueChange?: (value: number) => void;
};

function Harness({ initial = 240, onValueChange, ...overrides }: HarnessProps) {
  const [value, setValue] = useState(initial);

  return (
    <>
      <Resizable
        controlsId="panel"
        label="Resize sidebar"
        min={160}
        max={360}
        {...overrides}
        value={value}
        onValueChange={(next) => {
          setValue(next);
          onValueChange?.(next);
        }}
      />
      <div id="panel" />
      <output data-testid="value">{value}</output>
    </>
  );
}

function getHandle(name = 'Resize sidebar') {
  return screen.getByRole('separator', { name });
}

describe('Resizable', () => {
  it('渲染 separator 语义、稳定类名与 data 反射，越界值对外报告 clamp 值', () => {
    render(
      <Resizable
        controlsId="panel"
        label="Resize sidebar"
        value={999}
        min={160}
        max={360}
        onValueChange={noop}
      />,
    );

    const handle = getHandle();
    expect(handle).toHaveAttribute('tabindex', '0');
    expect(handle).toHaveAttribute('aria-orientation', 'vertical');
    expect(handle).toHaveAttribute('aria-controls', 'panel');
    expect(handle).toHaveAttribute('aria-valuemin', '160');
    expect(handle).toHaveAttribute('aria-valuemax', '360');
    expect(handle).toHaveAttribute('aria-valuenow', '360');
    expect(handle).toHaveAttribute('aria-valuetext', '360 pixels');
    expect(handle).not.toHaveAttribute('aria-disabled');
    expect(handle).toHaveAttribute('data-slot', 'resizable');
    expect(handle).toHaveAttribute('data-orientation', 'vertical');
    expect(handle).not.toHaveAttribute('data-disabled');
    expect(handle).not.toHaveAttribute('data-resizing');
    expect(handle).toHaveClass(
      'kynthos-resizable',
      'k:w-6',
      'k:cursor-col-resize',
      'k:touch-none',
    );

    const line = handle.querySelector('[data-slot="resizable-line"]');
    expect(line).toHaveAttribute('aria-hidden', 'true');
    expect(line).toHaveClass('k:bg-line-control', 'k:w-px', 'k:h-full');
  });

  it('horizontal 方向：aria-orientation、data 反射与 cursor 一起切换', () => {
    render(
      <Resizable
        controlsId="panel"
        label="Resize preview panel"
        orientation="horizontal"
        value={160}
        min={100}
        max={260}
        onValueChange={noop}
      />,
    );

    const handle = getHandle('Resize preview panel');
    expect(handle).toHaveAttribute('aria-orientation', 'horizontal');
    expect(handle).toHaveAttribute('data-orientation', 'horizontal');
    expect(handle).toHaveAttribute('aria-valuenow', '160');
    expect(handle).toHaveClass('k:h-6', 'k:cursor-row-resize');
    expect(
      handle.querySelector('[data-slot="resizable-line"]'),
    ).toHaveClass('k:h-px', 'k:w-full');
  });

  it('低于 min 与非有限值回退，非整数原样朗读', () => {
    const { rerender } = render(
      <Resizable
        controlsId="panel"
        label="Resize sidebar"
        value={-20}
        min={160}
        max={360}
        onValueChange={noop}
      />,
    );

    const handle = getHandle();
    expect(handle).toHaveAttribute('aria-valuenow', '160');
    expect(handle).toHaveAttribute('aria-valuetext', '160 pixels');

    rerender(
      <Resizable
        controlsId="panel"
        label="Resize sidebar"
        value={Number.NaN}
        min={160}
        max={360}
        onValueChange={noop}
      />,
    );
    expect(handle).toHaveAttribute('aria-valuenow', '160');

    rerender(
      <Resizable
        controlsId="panel"
        label="Resize sidebar"
        value={240.5}
        min={160}
        max={360}
        onValueChange={noop}
      />,
    );
    expect(handle).toHaveAttribute('aria-valuenow', '240.5');
    expect(handle).toHaveAttribute('aria-valuetext', '240.5 pixels');
  });

  it('竖向键盘：左右方向键按 step 步进，上下方向键不改值', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Harness step={20} onValueChange={onValueChange} />);

    const handle = getHandle();
    act(() => handle.focus());

    await user.keyboard('{ArrowRight}');
    expect(screen.getByTestId('value').textContent).toBe('260');
    expect(handle).toHaveAttribute('aria-valuenow', '260');

    await user.keyboard('{ArrowLeft}');
    expect(screen.getByTestId('value').textContent).toBe('240');

    await user.keyboard('{ArrowUp}{ArrowDown}');
    expect(onValueChange).toHaveBeenCalledTimes(2);
    expect(screen.getByTestId('value').textContent).toBe('240');
  });

  it('横向键盘：上下方向键改高度，左右方向键不改值', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Harness
        orientation="horizontal"
        initial={160}
        min={100}
        max={260}
        onValueChange={onValueChange}
      />,
    );

    const handle = getHandle();
    act(() => handle.focus());

    await user.keyboard('{ArrowDown}');
    expect(screen.getByTestId('value').textContent).toBe('180');

    await user.keyboard('{ArrowUp}');
    expect(screen.getByTestId('value').textContent).toBe('160');

    await user.keyboard('{ArrowLeft}{ArrowRight}');
    expect(onValueChange).toHaveBeenCalledTimes(2);
    expect(screen.getByTestId('value').textContent).toBe('160');
  });

  it('Home / End 跳到 min / max', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const handle = getHandle();
    act(() => handle.focus());

    await user.keyboard('{Home}');
    expect(screen.getByTestId('value').textContent).toBe('160');
    expect(handle).toHaveAttribute('aria-valuenow', '160');

    await user.keyboard('{End}');
    expect(screen.getByTestId('value').textContent).toBe('360');
    expect(handle).toHaveAttribute('aria-valuenow', '360');
  });

  it('PageUp / PageDown 一次走十步，并在边界夹住', async () => {
    const user = userEvent.setup();
    render(<Harness step={10} />);
    const handle = getHandle();
    act(() => handle.focus());

    await user.keyboard('{PageUp}');
    expect(screen.getByTestId('value').textContent).toBe('340');

    await user.keyboard('{PageUp}');
    expect(screen.getByTestId('value').textContent).toBe('360');

    await user.keyboard('{PageDown}');
    expect(screen.getByTestId('value').textContent).toBe('260');
  });

  it('step 非正或非有限时回退到 20，键盘不会变成无操作', async () => {
    const user = userEvent.setup();
    render(<Harness step={0} />);
    const handle = getHandle();
    act(() => handle.focus());

    await user.keyboard('{ArrowRight}');
    expect(screen.getByTestId('value').textContent).toBe('260');
  });

  it('双击回到 resetValue 并 clamp；没有 resetValue 时双击不做事', () => {
    const onValueChange = vi.fn();
    const { rerender } = render(
      <Resizable
        controlsId="panel"
        label="Resize sidebar"
        value={240}
        min={160}
        max={360}
        resetValue={240}
        onValueChange={onValueChange}
      />,
    );

    const handle = getHandle();
    fireEvent.doubleClick(handle);
    expect(onValueChange).toHaveBeenLastCalledWith(240);

    rerender(
      <Resizable
        controlsId="panel"
        label="Resize sidebar"
        value={240}
        min={160}
        max={360}
        resetValue={100}
        onValueChange={onValueChange}
      />,
    );
    fireEvent.doubleClick(handle);
    expect(onValueChange).toHaveBeenLastCalledWith(160);

    rerender(
      <Resizable
        controlsId="panel"
        label="Resize sidebar"
        value={240}
        min={160}
        max={360}
        onValueChange={onValueChange}
      />,
    );
    onValueChange.mockClear();
    fireEvent.doubleClick(handle);
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('disabled：保留 Tab 焦点与 aria-disabled，指针、键盘、双击都不改值', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const onResizingChange = vi.fn();
    render(
      <Resizable
        controlsId="panel"
        label="Resize sidebar"
        value={240}
        min={160}
        max={360}
        resetValue={240}
        disabled
        onValueChange={onValueChange}
        onResizingChange={onResizingChange}
      />,
    );

    const handle = getHandle();
    expect(handle).toHaveAttribute('tabindex', '0');
    expect(handle).toHaveAttribute('aria-disabled', 'true');
    expect(handle).toHaveAttribute('data-disabled', 'true');
    expect(handle).toHaveClass('k:cursor-not-allowed');

    act(() => handle.focus());
    expect(handle).toHaveFocus();

    await user.keyboard('{ArrowRight}{PageUp}{Home}{End}');
    fireEvent.doubleClick(handle);
    fireEvent.pointerDown(handle, {
      pointerId: 3,
      pointerType: 'mouse',
      isPrimary: true,
      button: 0,
      clientX: 100,
    });
    fireEvent.pointerMove(handle, {
      pointerId: 3,
      pointerType: 'mouse',
      isPrimary: true,
      clientX: 200,
    });
    fireEvent.pointerUp(handle, {
      pointerId: 3,
      pointerType: 'mouse',
      isPrimary: true,
      clientX: 200,
    });

    expect(onValueChange).not.toHaveBeenCalled();
    expect(onResizingChange).not.toHaveBeenCalled();
    expect(handle).not.toHaveAttribute('data-resizing');
  });

  it('指针拖拽：只认 primary 主键，按 delta 回报并 clamp，结束只回调一次', () => {
    const onValueChange = vi.fn();
    const onResizingChange = vi.fn();
    render(
      <Resizable
        controlsId="panel"
        label="Resize sidebar"
        value={240}
        min={160}
        max={360}
        onValueChange={onValueChange}
        onResizingChange={onResizingChange}
      />,
    );

    const handle = getHandle();
    const setPointerCapture = vi.spyOn(Element.prototype, 'setPointerCapture');

    // 非主键、非 primary 指针都不开始拖拽。
    fireEvent.pointerDown(handle, {
      pointerId: 8,
      pointerType: 'mouse',
      isPrimary: true,
      button: 1,
      clientX: 100,
    });
    fireEvent.pointerDown(handle, {
      pointerId: 9,
      pointerType: 'touch',
      isPrimary: false,
      button: 0,
      clientX: 100,
    });
    expect(onResizingChange).not.toHaveBeenCalled();

    fireEvent.pointerDown(handle, {
      pointerId: 7,
      pointerType: 'mouse',
      isPrimary: true,
      button: 0,
      clientX: 100,
    });
    expect(setPointerCapture).toHaveBeenCalledWith(7);
    expect(onResizingChange).toHaveBeenCalledWith(true);
    expect(handle).toHaveAttribute('data-resizing', 'true');

    fireEvent.pointerMove(handle, {
      pointerId: 7,
      pointerType: 'mouse',
      isPrimary: true,
      clientX: 140,
    });
    expect(onValueChange).toHaveBeenLastCalledWith(280);

    fireEvent.pointerMove(handle, {
      pointerId: 7,
      pointerType: 'mouse',
      isPrimary: true,
      clientX: 900,
    });
    expect(onValueChange).toHaveBeenLastCalledWith(360);

    fireEvent.pointerUp(handle, {
      pointerId: 7,
      pointerType: 'mouse',
      isPrimary: true,
      clientX: 900,
    });
    expect(onResizingChange).toHaveBeenLastCalledWith(false);
    expect(onResizingChange).toHaveBeenCalledTimes(2);
    expect(handle).not.toHaveAttribute('data-resizing');

    // pointerup 之后的 lostpointercapture 不能再次结束拖拽。
    fireEvent.lostPointerCapture(handle, {
      pointerId: 7,
      pointerType: 'mouse',
    });
    expect(onResizingChange).toHaveBeenCalledTimes(2);

    // 松手后指针移动不再改值。
    onValueChange.mockClear();
    fireEvent.pointerMove(handle, {
      pointerId: 7,
      pointerType: 'mouse',
      isPrimary: true,
      clientX: 500,
    });
    expect(onValueChange).not.toHaveBeenCalled();

    // pointercancel 也要正常结束拖拽。
    fireEvent.pointerDown(handle, {
      pointerId: 11,
      pointerType: 'touch',
      isPrimary: true,
      button: 0,
      clientX: 200,
    });
    expect(onResizingChange).toHaveBeenCalledTimes(3);
    fireEvent.pointerCancel(handle, {
      pointerId: 11,
      pointerType: 'touch',
    });
    expect(onResizingChange).toHaveBeenLastCalledWith(false);
    expect(onResizingChange).toHaveBeenCalledTimes(4);

    setPointerCapture.mockRestore();
  });

  it('受控值越界时，拖拽从 clamp 后的值继续', () => {
    const onValueChange = vi.fn();
    render(
      <Resizable
        controlsId="panel"
        label="Resize sidebar"
        value={999}
        min={160}
        max={360}
        onValueChange={onValueChange}
      />,
    );

    const handle = getHandle();
    fireEvent.pointerDown(handle, {
      pointerId: 5,
      pointerType: 'mouse',
      isPrimary: true,
      button: 0,
      clientX: 100,
    });
    fireEvent.pointerMove(handle, {
      pointerId: 5,
      pointerType: 'mouse',
      isPrimary: true,
      clientX: 60,
    });
    expect(onValueChange).toHaveBeenLastCalledWith(320);

    fireEvent.pointerUp(handle, {
      pointerId: 5,
      pointerType: 'mouse',
      isPrimary: true,
    });
  });

  it('aria-controls 指向真实存在的主面板', () => {
    render(
      <>
        <div id="primary-panel">Panel</div>
        <Resizable
          controlsId="primary-panel"
          label="Resize sidebar"
          value={240}
          min={160}
          max={360}
          onValueChange={noop}
        />
      </>,
    );

    const handle = getHandle();
    expect(handle).toHaveAttribute('aria-controls', 'primary-panel');
    expect(document.getElementById('primary-panel')).not.toBeNull();
  });

  it('转发 className 与 props，组件自有语义属性写在调用方属性之后', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <Resizable
        ref={ref}
        controlsId="panel"
        label="Resize sidebar"
        value={240}
        min={160}
        max={360}
        onValueChange={noop}
        className="k:max-w-md"
        id="splitter"
        data-testid="handle"
        aria-describedby="splitter-hint"
        role="button"
        tabIndex={-1}
        aria-controls="other-panel"
        aria-valuenow={5}
        data-orientation="horizontal"
        data-disabled="true"
        data-resizing="true"
      />,
    );

    const handle = screen.getByTestId('handle');
    expect(handle).toBe(ref.current);
    expect(handle).toHaveClass('kynthos-resizable', 'k:max-w-md');
    expect(handle).toHaveAttribute('id', 'splitter');
    expect(handle).toHaveAttribute('aria-describedby', 'splitter-hint');
    expect(handle).toHaveAttribute('role', 'separator');
    expect(handle).toHaveAttribute('tabindex', '0');
    expect(handle).toHaveAttribute('aria-controls', 'panel');
    expect(handle).toHaveAttribute('aria-valuenow', '240');
    expect(handle).toHaveAttribute('data-orientation', 'vertical');
    expect(handle).not.toHaveAttribute('data-disabled');
    expect(handle).not.toHaveAttribute('data-resizing');
  });
});
