import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { NavMenu, NavMenuItem } from './NavMenu';

describe('NavMenu', () => {
  it('触发按钮取可访问名，菜单打开后带同名 aria-label', async () => {
    const user = userEvent.setup();
    render(
      <NavMenu label="Workspace menu">
        <NavMenuItem label="Acme" />
      </NavMenu>,
    );

    const trigger = screen.getByRole('button', { name: 'Workspace menu' });
    expect(trigger).toHaveClass('kynthos-nav-menu-trigger');
    trigger.focus();
    await user.click(trigger);
    const menu = await screen.findByRole('menu');
    expect(menu).toHaveAccessibleName('Workspace menu');
    expect(menu).toHaveClass('kynthos-nav-menu');
  });

  it('行渲染标签与描述，选择执行回调', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <NavMenu label="Account menu">
        <NavMenuItem description="ada@acme.test" label="Ada Lovelace" onClick={onClick} />
      </NavMenu>,
    );

    const trigger = screen.getByRole('button', { name: 'Account menu' });
    trigger.focus();
    await user.click(trigger);
    const item = await screen.findByRole('menuitem', { name: /Ada Lovelace/ });
    expect(item).toHaveTextContent('ada@acme.test');
    await user.click(item);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('isSelected 写 aria-current，isDisabled 行不触发回调', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <NavMenu label="Workspace menu">
        <NavMenuItem isSelected label="Current workspace" />
        <NavMenuItem isDisabled label="Locked workspace" onClick={onClick} />
      </NavMenu>,
    );

    const trigger = screen.getByRole('button', { name: 'Workspace menu' });
    trigger.focus();
    await user.click(trigger);
    expect(await screen.findByRole('menuitem', { name: 'Current workspace' })).toHaveAttribute(
      'aria-current',
      'true',
    );
    const locked = screen.getByRole('menuitem', { name: 'Locked workspace' });
    expect(locked).toHaveAttribute('aria-disabled', 'true');
    await user.click(locked);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('href 行渲染为链接并保留选中标记', async () => {
    const user = userEvent.setup();
    render(
      <NavMenu label="Workspace menu">
        <NavMenuItem href="/spaces/design" isSelected label="Design" />
      </NavMenu>,
    );

    const trigger = screen.getByRole('button', { name: 'Workspace menu' });
    trigger.focus();
    await user.click(trigger);
    const link = await screen.findByRole('menuitem', { name: 'Design' });
    expect(link.tagName).toBe('A');
    expect(link).toHaveAttribute('href', '/spaces/design');
    expect(link).toHaveAttribute('aria-current', 'true');
    expect(link).toHaveAttribute('data-selected', 'true');
  });

  it('自定义触发内容与方向键在行间移动，Escape 关闭并回焦', async () => {
    const user = userEvent.setup();
    render(
      <NavMenu label="Product menu" trigger="Product">
        <NavMenuItem label="Overview" />
        <NavMenuItem label="Changelog" />
      </NavMenu>,
    );

    const trigger = screen.getByRole('button', { name: /Product menu/ });
    expect(trigger).toHaveTextContent('Product');
    trigger.focus();
    await user.click(trigger);
    await screen.findByRole('menu');

    await user.keyboard('{ArrowDown}');
    await waitFor(() =>
      expect(screen.getByRole('menuitem', { name: 'Overview' })).toHaveFocus(),
    );
    await user.keyboard('{ArrowDown}');
    await waitFor(() =>
      expect(screen.getByRole('menuitem', { name: 'Changelog' })).toHaveFocus(),
    );

    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
    expect(trigger).toHaveFocus();
  });
});
