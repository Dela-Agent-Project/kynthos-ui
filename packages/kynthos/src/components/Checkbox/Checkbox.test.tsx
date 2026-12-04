import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Checkbox } from './Checkbox';

describe('Checkbox', () => {
  it('默认渲染未选中，带稳定类名与 data 反射', () => {
    render(<Checkbox label="Email notifications" />);
    const checkbox = screen.getByRole('checkbox', { name: 'Email notifications' });
    expect(checkbox).toHaveClass('kynthos-checkbox');
    expect(checkbox).toHaveAttribute('data-slot', 'checkbox');
    expect(checkbox).toHaveAttribute('aria-checked', 'false');
    expect(checkbox).not.toHaveAttribute('data-indeterminate');
  });

  it('点击切换未受控状态', async () => {
    render(<Checkbox label="Email notifications" />);
    const checkbox = screen.getByRole('checkbox', { name: 'Email notifications' });
    await userEvent.click(checkbox);
    expect(checkbox).toHaveAttribute('aria-checked', 'true');
    await userEvent.click(checkbox);
    expect(checkbox).toHaveAttribute('aria-checked', 'false');
  });

  it('受控模式只发 onCheckedChange，不自行改变状态', async () => {
    const onCheckedChange = vi.fn();
    render(
      <Checkbox label="Email notifications" checked={false} onCheckedChange={onCheckedChange} />,
    );
    const checkbox = screen.getByRole('checkbox', { name: 'Email notifications' });
    await userEvent.click(checkbox);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(checkbox).toHaveAttribute('aria-checked', 'false');
  });

  it('indeterminate 走 aria-checked="mixed"，并挂 data-indeterminate', async () => {
    const onCheckedChange = vi.fn();
    const { container } = render(
      <Checkbox label="Select all" indeterminate onCheckedChange={onCheckedChange} />,
    );
    const checkbox = screen.getByRole('checkbox', { name: 'Select all' });
    expect(checkbox).toHaveAttribute('aria-checked', 'mixed');
    expect(checkbox).toHaveAttribute('data-indeterminate', 'true');
    // mixed 显示减号而不是勾。
    expect(container.querySelector('.lucide-minus')).not.toBeNull();
    expect(container.querySelector('.lucide-check')).toBeNull();
    // mixed 被激活时提案的下一态是选中（Radix 约定）。
    await userEvent.click(checkbox);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it('disabled 时不可切换', async () => {
    const onCheckedChange = vi.fn();
    render(<Checkbox label="Managed by admin" disabled onCheckedChange={onCheckedChange} />);
    const checkbox = screen.getByRole('checkbox', { name: 'Managed by admin' });
    expect(checkbox).toBeDisabled();
    await userEvent.click(checkbox);
    expect(checkbox).toHaveAttribute('aria-checked', 'false');
    expect(onCheckedChange).not.toHaveBeenCalled();
  });

  it('点击标签切换，并把 description 关联为可访问描述', async () => {
    render(<Checkbox label="Accept terms" description="You can change this later." />);
    const checkbox = screen.getByRole('checkbox', { name: 'Accept terms' });
    expect(checkbox).toHaveAccessibleDescription('You can change this later.');
    // 控件始终有 id，label 与控件同级并用 htmlFor 指向它。
    expect(checkbox.id).not.toBe('');
    const label = screen.getByText('Accept terms');
    expect(label.tagName).toBe('LABEL');
    expect(label).toHaveAttribute('for', checkbox.id);
    await userEvent.click(label);
    expect(checkbox).toHaveAttribute('aria-checked', 'true');
  });

  it('16px 方框外有 26px 透明热区，点击热区也能切换', async () => {
    render(<Checkbox label="Email notifications" />);
    const checkbox = screen.getByRole('checkbox', { name: 'Email notifications' });
    const hitArea = checkbox.querySelector('[data-slot="checkbox-hit-area"]');
    expect(hitArea).not.toBeNull();
    expect(hitArea).toHaveAttribute('aria-hidden', 'true');
    expect(hitArea).toHaveClass('k:absolute', 'k:-inset-1.5');
    await userEvent.click(hitArea as HTMLElement);
    expect(checkbox).toHaveAttribute('aria-checked', 'true');
  });

  it('键盘 Space 切换', async () => {
    render(<Checkbox label="Subscribe" />);
    const checkbox = screen.getByRole('checkbox', { name: 'Subscribe' });
    checkbox.focus();
    await userEvent.keyboard(' ');
    expect(checkbox).toHaveAttribute('aria-checked', 'true');
  });

  it('无 label 时由 aria-label 提供可访问名', () => {
    render(<Checkbox aria-label="Select row" defaultChecked />);
    const checkbox = screen.getByRole('checkbox', { name: 'Select row' });
    expect(checkbox).toHaveAttribute('aria-checked', 'true');
    expect(checkbox).toHaveClass('kynthos-checkbox');
  });
});
