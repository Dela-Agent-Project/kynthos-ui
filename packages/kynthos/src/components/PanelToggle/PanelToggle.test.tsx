import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { PanelToggle } from './PanelToggle';

function renderToggle(
  props: Partial<Omit<Parameters<typeof PanelToggle>[0], 'onToggle'>> = {},
) {
  const onToggle = vi.fn();
  const { rerender } = render(
    <PanelToggle
      collapsed={false}
      onToggle={onToggle}
      label="Filters panel"
      controlsId="filters-panel"
      {...props}
    />,
  );
  const button = screen.getByRole('button');
  return { button, onToggle, rerender };
}

describe('PanelToggle', () => {
  it('渲染 contents 外壳与真实按钮，展开态带正确名字、状态与控件关联', () => {
    const { button } = renderToggle();
    const wrapper = button.closest('[data-slot="panel-toggle"]');

    expect(wrapper).not.toBeNull();
    expect(wrapper?.tagName).toBe('SPAN');
    expect(wrapper).toHaveClass('k:contents');
    expect(wrapper).toHaveAttribute('data-collapsed', 'false');

    expect(button.tagName).toBe('BUTTON');
    expect(button).toHaveClass('kynthos-panel-toggle');
    expect(button).toHaveAttribute('data-slot', 'button');
    expect(button).toHaveAttribute('data-variant', 'ghost');
    expect(button).toHaveAttribute('data-size', 'icon-sm');
    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(button).toHaveAttribute('aria-controls', 'filters-panel');
    expect(button).toHaveAttribute('aria-label', 'Collapse Filters panel');
    expect(button).toHaveAttribute('title', 'Collapse Filters panel');
    expect(button).toHaveClass('k:size-control-sm');
  });

  it('折叠态切换名字、aria-expanded、data-collapsed 与图标', () => {
    const { button, rerender } = renderToggle();
    expect(button.querySelector('svg')).toHaveClass('lucide-panel-left-close');

    rerender(
      <PanelToggle
        collapsed
        onToggle={() => undefined}
        label="Filters panel"
        controlsId="filters-panel"
      />,
    );

    const collapsedButton = screen.getByRole('button');
    expect(collapsedButton).toHaveAttribute('aria-expanded', 'false');
    expect(collapsedButton).toHaveAttribute('aria-label', 'Expand Filters panel');
    expect(collapsedButton).toHaveAttribute('title', 'Expand Filters panel');
    expect(collapsedButton.closest('[data-slot="panel-toggle"]')).toHaveAttribute(
      'data-collapsed',
      'true',
    );
    expect(collapsedButton.querySelector('svg')).toHaveClass('lucide-panel-left-open');
    expect(collapsedButton.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('点击调用 onToggle，不自行改变受控状态', async () => {
    const user = userEvent.setup();
    const { button, onToggle } = renderToggle();

    await user.click(button);

    expect(onToggle).toHaveBeenCalledTimes(1);
    expect(button).toHaveAttribute('aria-expanded', 'true');
  });

  it('键盘 Enter 与 Space 各触发一次 onToggle', async () => {
    const user = userEvent.setup();
    const { button, onToggle } = renderToggle();

    button.focus();
    await user.keyboard('{Enter}');
    await user.keyboard(' ');

    expect(onToggle).toHaveBeenCalledTimes(2);
  });

  it('disabled 时不触发 onToggle，并保留名字与 tooltip', async () => {
    const user = userEvent.setup();
    const { button, onToggle } = renderToggle({ disabled: true });

    expect(button).toBeDisabled();
    await user.click(button);
    expect(onToggle).not.toHaveBeenCalled();
    expect(button).toHaveAttribute('aria-label', 'Collapse Filters panel');
    expect(button).toHaveAttribute('title', 'Collapse Filters panel');
  });

  it('controlsId 省略时不写空的 aria-controls', () => {
    const { button } = renderToggle({ controlsId: undefined });

    expect(button).not.toHaveAttribute('aria-controls');
    expect(button).toHaveAttribute('aria-expanded', 'true');
  });

  it('className 合并到按钮，按钮属性透传', () => {
    const { button } = renderToggle({
      className: 'k:ml-2',
      id: 'filters-toggle',
      'aria-describedby': 'filters-hint',
    });

    expect(button).toHaveClass('kynthos-panel-toggle', 'k:ml-2');
    expect(button).toHaveAttribute('id', 'filters-toggle');
    expect(button).toHaveAttribute('aria-describedby', 'filters-hint');
  });

  it('外壳没有额外盒子也不进 Tab 顺序', () => {
    const { button } = renderToggle();
    const wrapper = button.closest('[data-slot="panel-toggle"]');

    expect(wrapper).not.toHaveAttribute('tabindex');
    expect(wrapper).not.toHaveAttribute('role');
  });
});
