import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { CommandPalette } from './CommandPalette';
import type { CommandPaletteItem } from './CommandPalette';

const ITEMS: CommandPaletteItem[] = [
  {
    id: 'new-file',
    label: 'New file',
    group: 'Create',
    shortcut: 'N',
  },
  {
    id: 'new-folder',
    label: 'New folder',
    group: 'Create',
    shortcut: 'F',
  },
  {
    id: 'open-settings',
    label: 'Open settings',
    description: 'Preferences and keybindings',
    group: 'Navigate',
    keywords: ['preferences'],
  },
  {
    id: 'delete-workspace',
    label: 'Delete workspace',
    group: 'Danger',
    isDisabled: true,
  },
];

function Harness({
  onSelect = () => {},
  items = ITEMS,
}: {
  onSelect?: (item: CommandPaletteItem) => void;
  items?: CommandPaletteItem[];
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Open palette
      </button>
      <CommandPalette open={open} onOpenChange={setOpen} items={items} onSelect={onSelect} />
    </>
  );
}

async function openPalette(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: 'Open palette' }));
  return screen.findByRole('combobox', { name: 'Command palette' });
}

describe('CommandPalette', () => {
  it('打开后输入框获得焦点并列出全部分组', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const input = await openPalette(user);
    await waitFor(() => expect(input).toHaveFocus());
    expect(screen.getByRole('option', { name: /New file/ })).toBeInTheDocument();
    expect(screen.getByText('Create')).toBeInTheDocument();
    expect(screen.getByText('Navigate')).toBeInTheDocument();
    expect(screen.getAllByRole('group')).toHaveLength(3);
  });

  it('输入查询按 label、description 与 keywords 过滤', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const input = await openPalette(user);
    await user.type(input, 'preferences');
    expect(screen.getByRole('option', { name: /Open settings/ })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: /New file/ })).not.toBeInTheDocument();
  });

  it('精确命中 label 的结果排在只命中描述的结果前', async () => {
    const user = userEvent.setup();
    const items: CommandPaletteItem[] = [
      { id: 'alpha', label: 'Alpha', description: 'A stable choice', group: 'Items' },
      { id: 'table', label: 'Table', group: 'Items' },
    ];
    render(<Harness items={items} />);
    const input = await openPalette(user);
    await user.type(input, 'table');

    // “stable” 包含子串 “table”；label 精确命中的 Table 必须排第一，
    // 否则用户输入完整名称后按 Enter 会执行错误项。
    expect(screen.getAllByRole('option')[0]).toHaveTextContent('Table');
  });

  it('ArrowDown/ArrowUp 移动高亮并跳过禁用项', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const input = await openPalette(user);
    await user.keyboard('{ArrowDown}');
    expect(input).toHaveAttribute(
      'aria-activedescendant',
      screen.getByRole('option', { name: /New folder/ }).id,
    );
    await user.keyboard('{ArrowUp}');
    expect(input).toHaveAttribute(
      'aria-activedescendant',
      screen.getByRole('option', { name: /New file/ }).id,
    );
    await user.keyboard('{ArrowDown}{ArrowDown}');
    expect(input).toHaveAttribute(
      'aria-activedescendant',
      screen.getByRole('option', { name: /Open settings/ }).id,
    );
    // 从最后一项继续向下：跳过禁用的 Delete workspace，回到第一项。
    await user.keyboard('{ArrowDown}');
    expect(input).toHaveAttribute(
      'aria-activedescendant',
      screen.getByRole('option', { name: /New file/ }).id,
    );
  });

  it('Enter 执行高亮项并关闭面板', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<Harness onSelect={onSelect} />);
    const input = await openPalette(user);
    await user.type(input, 'folder');
    await user.keyboard('{Enter}');
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: 'new-folder' }));
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    );
  });

  it('点击选项执行并关闭；禁用项不可执行', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<Harness onSelect={onSelect} />);
    await openPalette(user);
    await user.click(screen.getByRole('option', { name: /Delete workspace/ }));
    expect(onSelect).not.toHaveBeenCalled();
    await user.click(screen.getByRole('option', { name: /New file/ }));
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: 'new-file' }));
  });

  it('没有匹配结果时显示空态并以 aria-live 播报', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const input = await openPalette(user);
    await user.type(input, 'zzzz');
    expect(screen.getByRole('status')).toHaveTextContent('No results');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(input).not.toHaveAttribute('aria-activedescendant');
  });

  it('Escape 关闭面板', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await openPalette(user);
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('清空按钮只在有查询时出现', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const input = await openPalette(user);
    expect(screen.queryByRole('button', { name: 'Clear search' })).not.toBeInTheDocument();
    await user.type(input, 'new');
    await user.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(input).toHaveValue('');
    expect(screen.getByRole('option', { name: /Delete workspace/ })).toBeInTheDocument();
  });

  it('item.onSelect 在面板回调之前执行', async () => {
    const user = userEvent.setup();
    const calls: string[] = [];
    const items: CommandPaletteItem[] = [
      {
        id: 'only',
        label: 'Only command',
        onSelect: () => calls.push('item'),
      },
    ];
    render(
      <Harness
        items={items}
        onSelect={() => {
          calls.push('palette');
        }}
      />,
    );
    await openPalette(user);
    await user.keyboard('{Enter}');
    expect(calls).toEqual(['item', 'palette']);
  });

  it('面板宽高按视口 clamp，并带 aria-modal', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const input = await openPalette(user);
    const panel = screen.getByRole('dialog');
    expect(panel.style.width).toContain('min(640px');
    expect(panel.style.width).toContain('100vw');
    expect(panel.style.maxWidth).toBe('calc(100vw - 32px)');
    expect(panel.style.maxHeight).toContain('min(480px');
    // 扣除定位容器的上下 padding（32px）与 mt-20（80px），矮视口下
    // footer 不会被裁掉。
    expect(panel.style.maxHeight).toContain('100dvh - 112px');
    expect(panel).toHaveAttribute('aria-modal', 'true');
    expect(input).toHaveFocus();
    expect(input).toHaveClass('k:pointer-coarse:text-base');
  });

  it('触屏提供可见关闭按钮，关闭后焦点回到 opener', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const opener = screen.getByRole('button', { name: 'Open palette' });
    await user.click(opener);
    await screen.findByRole('combobox', { name: 'Command palette' });

    const close = screen.getByRole('button', { name: 'Close search' });
    expect(close).toHaveAttribute('data-slot', 'command-palette-close');
    expect(close).toHaveClass('k:hidden', 'k:pointer-coarse:inline-flex');

    await user.click(close);
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => expect(opener).toHaveFocus());
  });

  it('Escape 与执行命令关闭后焦点都回到打开它的按钮', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const opener = screen.getByRole('button', { name: 'Open palette' });

    await user.click(opener);
    await screen.findByRole('combobox', { name: 'Command palette' });
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => expect(opener).toHaveFocus());

    await user.click(opener);
    await screen.findByRole('combobox', { name: 'Command palette' });
    await user.keyboard('{Enter}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => expect(opener).toHaveFocus());
  });
});
