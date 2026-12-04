import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { MoreMenu } from './MoreMenu';

describe('MoreMenu', () => {
  it('渲染具名图标触发按钮，默认未打开', () => {
    render(<MoreMenu items={[{ id: 'edit', label: 'Edit' }]} />);
    const trigger = screen.getByRole('button', { name: 'More options' });
    expect(trigger).toHaveClass('kynthos-more-menu');
    expect(trigger).toHaveAttribute('aria-haspopup', 'menu');
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('打开后渲染动作行、分组标题与分隔线，选择后调用回调并关闭', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <MoreMenu
        items={[
          { type: 'label', label: 'Manage' },
          { id: 'edit', label: 'Edit', onSelect },
          { type: 'separator' },
          { id: 'delete', label: 'Delete', variant: 'danger' },
        ]}
        label="Row actions"
      />,
    );

    const trigger = screen.getByRole('button', { name: 'Row actions' });
    trigger.focus();
    await user.click(trigger);
    expect(await screen.findByRole('menu')).toBeInTheDocument();
    expect(screen.getByText('Manage')).toBeInTheDocument();

    const edit = screen.getByRole('menuitem', { name: 'Edit' });
    await user.click(edit);
    expect(onSelect).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
  });

  it('禁用行保留在菜单中、读作 disabled 且不触发回调', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<MoreMenu items={[{ id: 'archive', isDisabled: true, label: 'Archive', onSelect }]} />);

    const trigger = screen.getByRole('button', { name: 'More options' });
    trigger.focus();
    await user.click(trigger);
    const item = await screen.findByRole('menuitem', { name: 'Archive' });
    expect(item).toHaveAttribute('aria-disabled', 'true');
    await user.click(item);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('href 行动作渲染为链接', async () => {
    const user = userEvent.setup();
    render(<MoreMenu items={[{ href: '/settings', id: 'settings', label: 'Settings' }]} />);

    const trigger = screen.getByRole('button', { name: 'More options' });
    trigger.focus();
    await user.click(trigger);
    const link = await screen.findByRole('menuitem', { name: 'Settings' });
    expect(link.tagName).toBe('A');
    expect(link).toHaveAttribute('href', '/settings');
  });

  it('受控打开状态与 onOpenChange 生效', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <MoreMenu
        items={[{ id: 'edit', label: 'Edit' }]}
        onOpenChange={onOpenChange}
        open
      />,
    );

    expect(await screen.findByRole('menu')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('触发按钮与菜单都带稳定类名，data-slot 与其余属性到位', async () => {
    render(<MoreMenu id="row-actions" items={[{ id: 'edit', label: 'Edit' }]} open />);

    // Radix 的模态菜单打开时会把触发按钮移出无障碍树（hideOthers），所以要带 hidden。
    const trigger = screen.getByRole('button', { name: 'More options', hidden: true });
    expect(trigger).toHaveClass('kynthos-more-menu');
    // Button 自己固定写 data-slot="button"，这里只断言组件级类名与透传属性。
    expect(trigger).toHaveAttribute('data-slot', 'button');
    expect(trigger).toHaveAttribute('id', 'row-actions');

    const menu = await screen.findByRole('menu');
    expect(menu).toHaveAttribute('data-slot', 'more-menu-content');
    expect(menu).toHaveClass('kynthos-more-menu-content');
  });

  it('自定义图标与尺寸档生效', () => {
    render(
      <MoreMenu icon={<span data-testid="custom-icon" />} items={[]} size="sm" />,
    );
    expect(screen.getByTestId('custom-icon')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'More options' })).toHaveAttribute(
      'data-size',
      'icon-sm',
    );
  });
});
