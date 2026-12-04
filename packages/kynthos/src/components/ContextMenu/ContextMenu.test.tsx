import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from './ContextMenu';

interface MenuHandlers {
  onOpen?: () => void;
  onRename?: () => void;
  onDelete?: () => void;
}

// 右键区域是一个带 tabIndex 的 div，既验证右键打开，也验证键盘入口。
function renderArea(handlers: MenuHandlers = {}) {
  render(
    <ContextMenu>
      <ContextMenuTrigger asChild>
        <div tabIndex={0} data-testid="area">
          Right click this card
        </div>
      </ContextMenuTrigger>
      <ContextMenuContent aria-label="Card actions">
        <ContextMenuLabel>Card</ContextMenuLabel>
        <ContextMenuItem onSelect={handlers.onOpen}>Open</ContextMenuItem>
        <ContextMenuItem disabled onSelect={handlers.onRename}>
          Rename
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem onSelect={handlers.onDelete}>Delete</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>,
  );
  const area = screen.getByTestId('area');
  // jsdom 在文档尚未获得焦点时，第一次 focus 会在 window 上冒发 blur；
  // Radix 的 Menu 监听 window blur 并关闭菜单。先让区域获得焦点再打开，
  // 避免测试环境噪音把刚打开的菜单关掉。
  area.focus();
  return area;
}

describe('ContextMenu', () => {  it('右键打开菜单：role=menu、menuitem 数量、Label 与 Separator', async () => {
    const area = renderArea();

    fireEvent.contextMenu(area);

    const menu = await screen.findByRole('menu', { name: 'Card actions' });
    expect(menu).toHaveClass('kynthos-context-menu');
    expect(menu).toHaveAttribute('data-slot', 'context-menu-content');
    expect(screen.getAllByRole('menuitem')).toHaveLength(3);
    expect(screen.getByText('Card')).toHaveAttribute('data-slot', 'context-menu-label');
    expect(document.querySelector('[data-slot="context-menu-separator"]')).toBeInTheDocument();
  });

  it('点击 item 触发 onSelect 并关闭菜单', async () => {
    const user = userEvent.setup();
    const onOpen = vi.fn();
    const area = renderArea({ onOpen });

    fireEvent.contextMenu(area);
    await user.click(await screen.findByRole('menuitem', { name: 'Open' }));

    expect(onOpen).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
  });

  it('ArrowDown / ArrowUp 在可用行之间移动并跳过禁用行', async () => {
    const user = userEvent.setup();
    const area = renderArea();

    fireEvent.contextMenu(area);
    await screen.findByRole('menu');

    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'Open' })).toHaveFocus();
    expect(screen.getByRole('menuitem', { name: 'Open' })).toHaveAttribute('data-highlighted');

    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'Delete' })).toHaveFocus();

    await user.keyboard('{ArrowUp}');
    expect(screen.getByRole('menuitem', { name: 'Open' })).toHaveFocus();
  });

  it('Esc 关闭菜单并把焦点还给触发区域', async () => {
    const user = userEvent.setup();
    const area = renderArea();
    area.focus();

    fireEvent.contextMenu(area);
    await screen.findByRole('menu');

    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
    expect(area).toHaveFocus();
  });

  it('禁用的 item 不触发 onSelect，菜单保持打开', async () => {
    const user = userEvent.setup();
    const onRename = vi.fn();
    const area = renderArea({ onRename });

    fireEvent.contextMenu(area);
    const disabledItem = await screen.findByRole('menuitem', { name: 'Rename' });
    expect(disabledItem).toHaveAttribute('aria-disabled', 'true');
    expect(disabledItem).toHaveAttribute('data-disabled');

    await user.click(disabledItem);

    expect(onRename).not.toHaveBeenCalled();
    expect(screen.getByRole('menu')).toBeInTheDocument();
  });

  it('Shift+F10 从键盘在触发区域打开菜单', async () => {
    const area = renderArea();
    area.focus();

    fireEvent.keyDown(area, { key: 'F10', shiftKey: true });

    const menu = await screen.findByRole('menu');
    expect(menu).toHaveAttribute('data-slot', 'context-menu-content');
  });
});
