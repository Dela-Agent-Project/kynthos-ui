import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DropdownMenuItem } from '../DropdownMenu/DropdownMenu';
import { SplitButton, type SplitButtonProps } from './SplitButton';

function renderSplit(
  props: Omit<Partial<SplitButtonProps>, 'children'> = {},
  handlers: { onAction?: () => void; onDraft?: () => void; onDelete?: () => void } = {},
) {
  const onAction = handlers.onAction ?? vi.fn();
  const onDraft = handlers.onDraft ?? vi.fn();
  const onDelete = handlers.onDelete ?? vi.fn();
  const { unmount } = render(
    <SplitButton label="Save" menuLabel="More save options" onAction={onAction} {...props}>
      <DropdownMenuItem onSelect={onDraft}>Save as draft</DropdownMenuItem>
      <DropdownMenuItem onSelect={onDelete}>Delete</DropdownMenuItem>
    </SplitButton>,
  );
  const action = screen.getByRole('button', { name: 'Save' });
  const trigger = screen.getByRole('button', { name: 'More save options' });
  // jsdom 在文档尚未获得焦点时，第一次 focus 会在 window 上冒发 blur；
  // Radix 的 Menu 监听 window blur 并关闭菜单。先聚焦触发器，消除环境噪音。
  trigger.focus();
  return { action, trigger, onAction, onDraft, onDelete, unmount };
}

describe('SplitButton', () => {
  it('默认渲染 primary/md，两个半边带结构标记、稳定类名与 data 反射', () => {
    const { action, trigger } = renderSplit();
    const root = action.closest('[data-slot="split-button"]');

    expect(root).toHaveClass('kynthos-split-button');
    expect(root).toHaveAttribute('data-variant', 'primary');
    expect(root).toHaveAttribute('data-size', 'md');

    expect(action).toHaveClass('kynthos-split-button-action');
    expect(action).toHaveClass('k:h-control-md');
    expect(action).toHaveClass('k:rounded-r-none');
    expect(action.closest('[data-slot="split-button-action"]')).not.toBeNull();

    expect(trigger).toHaveClass('kynthos-split-button-menu');
    expect(trigger).toHaveClass('k:size-control-md');
    expect(trigger).toHaveClass('k:rounded-l-none');
    expect(trigger).toHaveClass('k:border-l');
    expect(trigger).toHaveAttribute('aria-haspopup', 'menu');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger.closest('[data-slot="split-button-menu"]')).not.toBeNull();
  });

  it('点击主按钮只调用 onAction，不打开菜单', async () => {
    const user = userEvent.setup();
    const { action, onAction } = renderSplit();

    await user.click(action);

    expect(onAction).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('打开菜单后选中项触发 onSelect 并关闭菜单', async () => {
    const user = userEvent.setup();
    const { trigger, onDraft } = renderSplit();

    await user.click(trigger);

    const menu = await screen.findByRole('menu', { name: 'More save options' });
    expect(menu).toHaveClass('kynthos-dropdown-menu');
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getAllByRole('menuitem')).toHaveLength(2);

    await user.click(screen.getByRole('menuitem', { name: 'Save as draft' }));

    expect(onDraft).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
  });

  it('键盘：Enter 打开菜单，方向键移动，Esc 关闭并把焦点还给触发器', async () => {
    const user = userEvent.setup();
    const { trigger } = renderSplit();

    trigger.focus();
    await user.keyboard('{Enter}');
    await screen.findByRole('menu', { name: 'More save options' });
    expect(screen.getByRole('menuitem', { name: 'Save as draft' })).toHaveFocus();

    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'Delete' })).toHaveFocus();

    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
  });

  it('Tab 顺序是主按钮在前、菜单触发器在后', async () => {
    const user = userEvent.setup();
    const { action, trigger } = renderSplit();

    action.focus();
    await user.tab();

    expect(trigger).toHaveFocus();
  });

  it('disabled 只禁用主操作，菜单仍可打开', async () => {
    const user = userEvent.setup();
    const { action, trigger, onAction } = renderSplit({ disabled: true });

    expect(action).toBeDisabled();
    await user.click(action);
    expect(onAction).not.toHaveBeenCalled();

    await user.click(trigger);
    expect(
      await screen.findByRole('menu', { name: 'More save options' }),
    ).toBeInTheDocument();
  });

  it('menuDisabled 只禁用菜单触发器，主操作仍可点击', async () => {
    const user = userEvent.setup();
    const { action, trigger, onAction } = renderSplit({ menuDisabled: true });

    expect(trigger).toBeDisabled();
    await user.click(trigger);
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();

    await user.click(action);
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it('menuDisabledMessage 同时进入 title 与可访问描述', () => {
    const { trigger } = renderSplit({
      menuDisabled: true,
      menuDisabledMessage: 'You need editor access',
    });

    expect(trigger).toHaveAttribute('title', 'You need editor access');
    expect(trigger).toHaveAccessibleDescription('You need editor access');
    expect(screen.getByText('You need editor access')).toHaveAttribute('id');
  });

  it('每个变体都有可见的 token 分隔线，outline 去掉内层重复外轮廓', () => {
    const cases = [
      { variant: 'primary', divider: 'k:border-on-accent' },
      { variant: 'secondary', divider: 'k:border-ink-3' },
      { variant: 'outline', divider: 'k:border-line-control' },
      { variant: 'ghost', divider: 'k:border-line-control' },
      { variant: 'danger', divider: 'k:border-on-danger' },
    ] as const;

    for (const { variant, divider } of cases) {
      const view = renderSplit({ variant });
      expect(view.trigger).toHaveClass('k:border-l');
      expect(view.trigger).toHaveClass(divider);
      if (variant === 'outline') {
        expect(view.action).toHaveClass('k:shadow-none');
        expect(view.trigger).toHaveClass('k:shadow-none');
      }
      view.unmount();
    }
  });

  it('每个尺寸档的两边高度类一致（h-control-* 对 size-control-*）', () => {
    for (const size of ['2xs', 'xs', 'sm', 'md', 'lg', 'xl'] as const) {
      const view = renderSplit({ size });
      expect(view.action).toHaveClass(`k:h-control-${size}`);
      expect(view.trigger).toHaveClass(`k:size-control-${size}`);
      view.unmount();
    }
  });

  it('根元素转发 div props，className 与组件类合并', () => {
    const { action } = renderSplit({ id: 'save-split', className: 'k:w-full' });
    const root = action.closest('[data-slot="split-button"]');

    expect(root).toHaveAttribute('id', 'save-split');
    expect(root).toHaveClass('kynthos-split-button');
    expect(root).toHaveClass('k:w-full');
  });
});
