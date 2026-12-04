import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button } from '../Button/Button';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from './DropdownMenu';

interface MenuHandlers {
  onRename?: () => void;
  onDuplicate?: () => void;
  onDelete?: () => void;
}

// 测试用的菜单固定三行：中间一行禁用，用来验证方向键跳过与不可触发。
function renderMenu(handlers: MenuHandlers = {}) {
  render(
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button>File actions</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>File</DropdownMenuLabel>
        <DropdownMenuItem onSelect={handlers.onRename}>Rename</DropdownMenuItem>
        <DropdownMenuItem disabled onSelect={handlers.onDuplicate}>
          Duplicate
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={handlers.onDelete}>Delete</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>,
  );
  const trigger = screen.getByRole('button', { name: 'File actions' });
  // jsdom 在文档尚未获得焦点时，第一次 focus 会在 window 上冒发 blur；
  // Radix 的 Menu 监听 window blur 并关闭菜单。先把焦点放到触发按钮上，
  // 让后续菜单内容的 focus 不再触发这个环境噪音。
  trigger.focus();
  return trigger;
}

describe('DropdownMenu', () => {
  it('点击触发按钮打开菜单：role=menu、menuitem 数量、Label 与 Separator', async () => {
    const user = userEvent.setup();
    const trigger = renderMenu();

    expect(trigger).toHaveAttribute('aria-haspopup', 'menu');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');

    await user.click(trigger);

    const menu = await screen.findByRole('menu', { name: 'File actions' });
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(menu).toHaveClass('kynthos-dropdown-menu');
    expect(menu).toHaveAttribute('data-slot', 'dropdown-menu-content');
    expect(menu).toHaveClass('k:overflow-y-auto');
    expect(menu.style.maxHeight).toBe(
      'var(--radix-dropdown-menu-content-available-height)',
    );
    expect(screen.getAllByRole('menuitem')).toHaveLength(3);
    expect(screen.getByText('File')).toHaveAttribute('data-slot', 'dropdown-menu-label');
    expect(document.querySelector('[data-slot="dropdown-menu-separator"]')).toBeInTheDocument();
  });

  it('点击 item 触发 onSelect 并关闭菜单', async () => {
    const user = userEvent.setup();
    const onRename = vi.fn();
    const trigger = renderMenu({ onRename });

    await user.click(trigger);
    await user.click(await screen.findByRole('menuitem', { name: 'Rename' }));

    expect(onRename).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
  });

  it('ArrowDown / ArrowUp 在可用行之间移动并跳过禁用行', async () => {
    const user = userEvent.setup();
    const trigger = renderMenu();

    await user.click(trigger);
    await screen.findByRole('menu');

    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'Rename' })).toHaveFocus();
    expect(screen.getByRole('menuitem', { name: 'Rename' })).toHaveAttribute(
      'data-highlighted',
    );

    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'Delete' })).toHaveFocus();

    await user.keyboard('{ArrowUp}');
    expect(screen.getByRole('menuitem', { name: 'Rename' })).toHaveFocus();
  });

  it('typeahead 按文字定位，跳过禁用行', async () => {
    const user = userEvent.setup();
    const trigger = renderMenu();

    await user.click(trigger);
    await screen.findByRole('menu');

    await user.keyboard('d');
    expect(screen.getByRole('menuitem', { name: 'Delete' })).toHaveFocus();
  });

  it('Esc 关闭菜单并把焦点还给触发按钮', async () => {
    const user = userEvent.setup();
    const trigger = renderMenu();

    await user.click(trigger);
    await screen.findByRole('menu');

    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
  });

  it('禁用的 item 不触发 onSelect，菜单保持打开', async () => {
    const user = userEvent.setup();
    const onDuplicate = vi.fn();
    const trigger = renderMenu({ onDuplicate });

    await user.click(trigger);
    const disabledItem = await screen.findByRole('menuitem', { name: 'Duplicate' });
    expect(disabledItem).toHaveAttribute('aria-disabled', 'true');
    expect(disabledItem).toHaveAttribute('data-disabled');

    await user.click(disabledItem);

    expect(onDuplicate).not.toHaveBeenCalled();
    expect(screen.getByRole('menu')).toBeInTheDocument();
  });
});

describe('DropdownMenu depth', () => {
  it('checkbox item 报告 aria-checked，选中后显示指示器', async () => {
    const user = userEvent.setup();
    render(
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button>View options</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuCheckboxItem checked>Show grid</DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem checked={false}>Show rulers</DropdownMenuCheckboxItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    const trigger = screen.getByRole('button', { name: 'View options' });
    trigger.focus();
    await user.click(trigger);
    const grid = await screen.findByRole('menuitemcheckbox', { name: 'Show grid' });
    expect(grid).toHaveAttribute('aria-checked', 'true');
    expect(grid.querySelector('svg')).not.toBeNull();
    const rulers = screen.getByRole('menuitemcheckbox', { name: 'Show rulers' });
    expect(rulers).toHaveAttribute('aria-checked', 'false');
    expect(rulers.querySelector('svg')).toBeNull();
  });

  it('radio group 报告选中值', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button>Sort</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuRadioGroup value="name" onValueChange={onValueChange}>
            <DropdownMenuRadioItem value="name">Name</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="date">Date</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    const trigger = screen.getByRole('button', { name: 'Sort' });
    trigger.focus();
    await user.click(trigger);
    const name = await screen.findByRole('menuitemradio', { name: 'Name' });
    expect(name).toHaveAttribute('aria-checked', 'true');
    await user.click(screen.getByRole('menuitemradio', { name: 'Date' }));
    expect(onValueChange).toHaveBeenCalledWith('date');
  });

  it('子菜单用方向键右开、左关，子项可聚焦', async () => {
    const user = userEvent.setup();
    render(
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button>Export</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>Export as</DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuItem>PDF</DropdownMenuItem>
              <DropdownMenuItem>CSV</DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    const trigger = screen.getByRole('button', { name: 'Export' });
    trigger.focus();
    await user.click(trigger);
    await user.keyboard('{ArrowDown}');
    await waitFor(() =>
      expect(screen.getByRole('menuitem', { name: 'Export as' })).toHaveFocus(),
    );
    await user.keyboard('{ArrowRight}');
    expect(await screen.findByRole('menuitem', { name: 'PDF' })).toBeInTheDocument();
    await user.keyboard('{ArrowLeft}');
    await waitFor(() =>
      expect(screen.getByRole('menuitem', { name: 'Export as' })).toHaveFocus(),
    );
  });

  it('danger 变体写入 data-variant 并使用 danger 文字色', async () => {
    const user = userEvent.setup();
    render(
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button>File</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem variant="danger">Delete project</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    const trigger = screen.getByRole('button', { name: 'File' });
    trigger.focus();
    await user.click(trigger);
    const item = await screen.findByRole('menuitem', { name: 'Delete project' });
    expect(item).toHaveAttribute('data-variant', 'danger');
    expect(item.className).toContain('k:text-danger-ink');
  });

  it('分组把 Label 关联为组名', async () => {
    const user = userEvent.setup();
    render(
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button>Edit</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuGroup label="Clipboard">
            <DropdownMenuItem>Cut</DropdownMenuItem>
            <DropdownMenuItem>Copy</DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    const trigger = screen.getByRole('button', { name: 'Edit' });
    trigger.focus();
    await user.click(trigger);
    const group = await screen.findByRole('group', { name: 'Clipboard' });
    expect(group).toHaveAttribute('aria-labelledby');
  });
});
