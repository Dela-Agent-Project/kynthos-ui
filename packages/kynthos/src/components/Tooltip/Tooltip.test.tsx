import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { Tooltip } from './Tooltip';

describe('Tooltip', () => {
  it('悬停打开 role=tooltip，并带稳定类名与 data-slot', async () => {
    render(
      <Tooltip content="Refresh the list" delay={0}>
        <button type="button" aria-label="Refresh">
          R
        </button>
      </Tooltip>,
    );

    await userEvent.hover(screen.getByRole('button', { name: 'Refresh' }));

    const tooltip = await screen.findByRole('tooltip');
    expect(tooltip).toHaveTextContent('Refresh the list');
    expect(tooltip).toHaveClass('kynthos-tooltip');
    expect(tooltip).toHaveAttribute('data-slot', 'tooltip-content');
  });

  it('键盘焦点在滚动落定后打开，并把触发元素关联为描述', async () => {
    render(
      <Tooltip content="Refresh the list" delay={0}>
        <button type="button" aria-label="Refresh">
          R
        </button>
      </Tooltip>,
    );

    await userEvent.tab();

    const tooltip = await screen.findByRole('tooltip');
    const trigger = screen.getByRole('button', { name: 'Refresh' });
    expect(tooltip).toHaveTextContent('Refresh the list');
    expect(tooltip.id).not.toBe('');
    expect(trigger).toHaveAttribute('aria-describedby', tooltip.id);
  });

  it('聚焦打开先等滚动落定，失焦会取消待打开', async () => {
    render(
      <Tooltip content="Refresh the list" delay={0}>
        <button type="button" aria-label="Refresh">
          R
        </button>
      </Tooltip>,
    );

    const trigger = screen.getByRole('button', { name: 'Refresh' });
    fireEvent.focus(trigger);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    fireEvent.click(trigger);
    await new Promise((resolve) => setTimeout(resolve, 150));
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

    fireEvent.focus(trigger);
    fireEvent.blur(trigger);
    await new Promise((resolve) => setTimeout(resolve, 150));
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

    fireEvent.focus(trigger);
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Refresh the list');
  });

  it('Esc 关闭已打开的 Tooltip', async () => {
    render(
      <Tooltip content="Refresh the list" delay={0}>
        <button type="button" aria-label="Refresh">
          R
        </button>
      </Tooltip>,
    );

    await userEvent.hover(screen.getByRole('button', { name: 'Refresh' }));
    await screen.findByRole('tooltip');

    await userEvent.keyboard('{Escape}');

    await waitFor(() => expect(screen.queryByRole('tooltip')).not.toBeInTheDocument());
  });

  it('isEnabled=false 时不挂载浮层，悬停不打开', async () => {
    render(
      <Tooltip content="Refresh the list" delay={0} isEnabled={false}>
        <button type="button" aria-label="Refresh">
          R
        </button>
      </Tooltip>,
    );

    const trigger = screen.getByRole('button', { name: 'Refresh' });
    expect(trigger).not.toHaveAttribute('aria-describedby');
    await userEvent.hover(trigger);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('受控 open 由消费方状态驱动，Esc 报告关闭请求', async () => {
    function ControlledTooltip() {
      const [open, setOpen] = useState(false);
      return (
        <Tooltip content="Refresh the list" delay={0} open={open} onOpenChange={setOpen}>
          <button type="button" aria-label="Refresh">
            R
          </button>
        </Tooltip>
      );
    }

    render(<ControlledTooltip />);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

    await userEvent.hover(screen.getByRole('button', { name: 'Refresh' }));
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Refresh the list');

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('tooltip')).not.toBeInTheDocument());
  });
});

describe('Tooltip depth', () => {
  it('hideDelay 让指针离开后的关闭延后', async () => {
    render(
      <Tooltip content="Refresh the list" delay={0} hideDelay={200}>
        <button type="button" aria-label="Refresh">
          R
        </button>
      </Tooltip>,
    );
    const trigger = screen.getByRole('button', { name: 'Refresh' });
    // jsdom 的 getBoundingClientRect 全是 0，Radix 的 grace area 会退化成
    // 一个点；给触发元素一个真实尺寸，pointermove 才能落到区域外。
    trigger.getBoundingClientRect = () => ({
      x: 0,
      y: 0,
      width: 100,
      height: 32,
      top: 0,
      left: 0,
      right: 100,
      bottom: 32,
      toJSON: () => ({}),
    });
    await userEvent.hover(trigger);
    await screen.findByRole('tooltip');
    await userEvent.unhover(trigger);
    // Radix 的 grace area 用 document pointermove 判定离开，jsdom 不会自带这些事件。
    fireEvent.pointerMove(document.body, { clientX: 900, clientY: 900 });
    await new Promise((resolve) => setTimeout(resolve, 120));
    expect(screen.queryByRole('tooltip')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('tooltip')).not.toBeInTheDocument(), {
      timeout: 600,
    });
  });

  it('focusTrigger="never" 时聚焦不打开', async () => {
    render(
      <Tooltip content="Refresh the list" delay={0} focusTrigger="never">
        <button type="button" aria-label="Refresh">
          R
        </button>
      </Tooltip>,
    );
    await userEvent.tab();
    await new Promise((resolve) => setTimeout(resolve, 150));
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('touchTrigger="tap" 时触屏点按打开', async () => {
    render(
      <Tooltip content="Refresh the list" delay={0} touchTrigger="tap">
        <button type="button" aria-label="Refresh">
          R
        </button>
      </Tooltip>,
    );
    fireEvent.pointerUp(screen.getByRole('button', { name: 'Refresh' }), {
      pointerType: 'touch',
    });
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Refresh the list');
  });

  it('真实触摸序列 pointerdown→pointerup→pointerleave→click 后 Tooltip 仍保持打开', async () => {
    render(
      <Tooltip content="Refresh the list" delay={0} touchTrigger="tap">
        <button type="button" aria-label="Refresh">
          R
        </button>
      </Tooltip>,
    );
    const trigger = screen.getByRole('button', { name: 'Refresh' });

    fireEvent.pointerDown(trigger, { pointerType: 'touch' });
    fireEvent.pointerUp(trigger, { pointerType: 'touch' });
    const tooltip = await screen.findByRole('tooltip');
    // 浏览器在 pointerup 后会补发这两件事；Radix 的 click 处理器会请求关闭。
    fireEvent.pointerLeave(trigger, { pointerType: 'touch' });
    fireEvent.click(trigger);

    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(tooltip).toBeInTheDocument();
    expect(screen.getByRole('tooltip')).toHaveTextContent('Refresh the list');
  });

  it('触摸打开后 Escape 仍关闭', async () => {
    render(
      <Tooltip content="Refresh the list" delay={0} touchTrigger="tap">
        <button type="button" aria-label="Refresh">
          R
        </button>
      </Tooltip>,
    );
    const trigger = screen.getByRole('button', { name: 'Refresh' });
    fireEvent.pointerUp(trigger, { pointerType: 'touch' });
    await screen.findByRole('tooltip');

    await userEvent.keyboard('{Escape}');

    await waitFor(() => expect(screen.queryByRole('tooltip')).not.toBeInTheDocument());
  });

  it('触摸打开后点外部仍关闭', async () => {
    render(
      <Tooltip content="Refresh the list" delay={0} touchTrigger="tap">
        <button type="button" aria-label="Refresh">
          R
        </button>
      </Tooltip>,
    );
    const trigger = screen.getByRole('button', { name: 'Refresh' });
    fireEvent.pointerUp(trigger, { pointerType: 'touch' });
    await screen.findByRole('tooltip');

    fireEvent.pointerDown(document.body);

    await waitFor(() => expect(screen.queryByRole('tooltip')).not.toBeInTheDocument());
  });

  it('触摸打开后失焦仍关闭', async () => {
    render(
      <Tooltip content="Refresh the list" delay={0} touchTrigger="tap">
        <button type="button" aria-label="Refresh">
          R
        </button>
      </Tooltip>,
    );
    const trigger = screen.getByRole('button', { name: 'Refresh' });
    fireEvent.pointerUp(trigger, { pointerType: 'touch' });
    await screen.findByRole('tooltip');

    fireEvent.blur(trigger);

    await waitFor(() => expect(screen.queryByRole('tooltip')).not.toBeInTheDocument());
  });

  it('hasHoverIndication 给触发元素加虚线下划线', () => {
    render(
      <Tooltip content="More detail" delay={0} hasHoverIndication>
        <button type="button" className="custom-button">
          Details
        </button>
      </Tooltip>,
    );
    const trigger = screen.getByRole('button', { name: 'Details' });
    expect(trigger.className).toContain('kynthos-tooltip-trigger-hint');
    expect(trigger.className).toContain('custom-button');
  });

  it('只有 isEnabled 一个开关：false 时悬停不打开', async () => {
    render(
      <Tooltip content="Refresh the list" delay={0} isEnabled={false}>
        <button type="button" aria-label="Refresh">
          R
        </button>
      </Tooltip>,
    );
    await userEvent.hover(screen.getByRole('button', { name: 'Refresh' }));
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });
});
