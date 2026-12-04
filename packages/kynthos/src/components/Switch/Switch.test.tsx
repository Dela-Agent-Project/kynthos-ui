import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Switch } from './Switch';

describe('Switch', () => {
  it('默认渲染 md：稳定类名、role=switch 与 aria-checked', () => {
    render(<Switch label="Notifications" />);
    const control = screen.getByRole('switch', { name: 'Notifications' });
    expect(control).toHaveClass('kynthos-switch');
    expect(control).toHaveAttribute('data-slot', 'switch');
    expect(control).toHaveAttribute('data-size', 'md');
    expect(control).toHaveAttribute('type', 'button');
    expect(control).toHaveAttribute('aria-checked', 'false');
    expect(control).toHaveClass(
      'k:h-5',
      'k:w-9',
      'k:bg-line-control',
      'k:aria-checked:bg-accent',
      'k:not-disabled:hover:bg-ink-3',
    );
    const thumb = control.querySelector('.kynthos-switch-thumb');
    expect(thumb).not.toBeNull();
    expect(thumb).toHaveClass(
      'k:size-4',
      'k:bg-surface',
      'k:group-aria-checked:translate-x-4',
    );
    expect(control.closest('[data-slot="switch-field"]')).toHaveClass(
      'kynthos-switch-field',
    );
  });

  it('点击切换未受控开关', async () => {
    render(<Switch label="Notifications" />);
    const control = screen.getByRole('switch', { name: 'Notifications' });

    await userEvent.click(control);
    expect(control).toHaveAttribute('aria-checked', 'true');

    await userEvent.click(control);
    expect(control).toHaveAttribute('aria-checked', 'false');
  });

  it('受控时只上报变化，状态由 checked 决定', async () => {
    const onCheckedChange = vi.fn();
    const { rerender } = render(
      <Switch
        label="Notifications"
        checked={false}
        onCheckedChange={onCheckedChange}
      />,
    );
    const control = screen.getByRole('switch', { name: 'Notifications' });

    await userEvent.click(control);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    // 受控：调用方没有更新 checked，视口状态不能自己翻转。
    expect(control).toHaveAttribute('aria-checked', 'false');

    rerender(
      <Switch
        label="Notifications"
        checked
        onCheckedChange={onCheckedChange}
      />,
    );
    expect(
      screen.getByRole('switch', { name: 'Notifications' }),
    ).toHaveAttribute('aria-checked', 'true');
    await userEvent.click(
      screen.getByRole('switch', { name: 'Notifications' }),
    );
    expect(onCheckedChange).toHaveBeenLastCalledWith(false);
  });

  it('Space 键切换', async () => {
    render(<Switch label="Notifications" />);
    const control = screen.getByRole('switch', { name: 'Notifications' });
    control.focus();
    expect(control).toHaveFocus();

    await userEvent.keyboard(' ');
    expect(control).toHaveAttribute('aria-checked', 'true');

    await userEvent.keyboard(' ');
    expect(control).toHaveAttribute('aria-checked', 'false');
  });

  it('禁用时不响应点击、标签点击与键盘', async () => {
    const onCheckedChange = vi.fn();
    render(
      <Switch
        label="Notifications"
        description="Managed by your organization."
        disabled
        onCheckedChange={onCheckedChange}
      />,
    );
    const control = screen.getByRole('switch', { name: 'Notifications' });
    expect(control).toBeDisabled();
    expect(control).toHaveAttribute('data-disabled');

    await userEvent.click(control);
    await userEvent.click(screen.getByText('Notifications'));
    await userEvent.click(screen.getByText('Managed by your organization.'));
    expect(onCheckedChange).not.toHaveBeenCalled();
    expect(control).toHaveAttribute('aria-checked', 'false');
  });

  it('点击标签文字切换，且可访问名只包含标签、描述单独关联', async () => {
    render(
      <Switch
        label="Notifications"
        description="Sends a summary email each morning."
      />,
    );
    const control = screen.getByRole('switch', { name: 'Notifications' });
    expect(control).toHaveAccessibleName('Notifications');
    expect(control).toHaveAccessibleDescription(
      'Sends a summary email each morning.',
    );

    await userEvent.click(screen.getByText('Notifications'));
    expect(control).toHaveAttribute('aria-checked', 'true');
  });

  it('无可见标签时由 aria-label 命名，并合并外部与内部描述', () => {
    render(
      <>
        <span id="external-hint">Managed by your organization.</span>
        <Switch
          aria-label="Automatic updates"
          description="Runs nightly."
          aria-describedby="external-hint"
        />
      </>,
    );
    const control = screen.getByRole('switch', { name: 'Automatic updates' });
    const ids = (control.getAttribute('aria-describedby') ?? '').split(' ');
    expect(ids).toContain('external-hint');
    expect(ids).toHaveLength(2);
    expect(screen.getByText('Runs nightly.')).toHaveAttribute(
      'id',
      ids.find((id) => id !== 'external-hint'),
    );
  });

  it('required 只暴露 aria-required，不给隐藏 input 原生 required', () => {
    const { container } = render(
      <form>
        <Switch label="Accept terms" name="terms" required />
      </form>,
    );
    const control = screen.getByRole('switch', { name: 'Accept terms' });
    expect(control).toHaveAttribute('aria-required', 'true');
    const hiddenInput = container.querySelector('input');
    expect(hiddenInput).not.toBeNull();
    expect(hiddenInput).not.toHaveAttribute('required');
    expect((container.querySelector('form') as HTMLFormElement).checkValidity()).toBe(true);
  });

  it('size=sm 反射到 data-size 与轨道尺寸类', () => {
    render(<Switch label="Compact" size="sm" />);
    const control = screen.getByRole('switch', { name: 'Compact' });
    expect(control).toHaveAttribute('data-size', 'sm');
    expect(control).toHaveClass('k:h-4', 'k:w-7');
  });
});
