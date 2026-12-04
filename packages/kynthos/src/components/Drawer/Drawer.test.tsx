import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Drawer, DrawerClose, DrawerContent, DrawerHeader, DrawerTrigger } from './Drawer';

function renderDrawer(overrides: Partial<React.ComponentProps<typeof DrawerContent>> = {}) {
  return render(
    <Drawer>
      <DrawerTrigger>Open details</DrawerTrigger>
      <DrawerContent {...overrides}>
        <DrawerHeader subtitle="Inspect the selected row" title="Details" />
        <p>Body content</p>
      </DrawerContent>
    </Drawer>,
  );
}

describe('Drawer', () => {
  it('打开后渲染模态对话框，标题提供可访问名并落在正确的边', async () => {
    const user = userEvent.setup();
    renderDrawer();

    await user.click(screen.getByRole('button', { name: 'Open details' }));

    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveAccessibleName('Details');
    expect(dialog).toHaveAttribute('data-side', 'end');
    expect(dialog).toHaveAttribute('data-slot', 'drawer-content');
    expect(dialog).toHaveClass('kynthos-drawer');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(document.querySelector('[data-slot="drawer-overlay"]')).not.toBeNull();
  });

  it('side="start" 与自定义宽度落到内联样式', async () => {
    const user = userEvent.setup();
    renderDrawer({ side: 'start', width: '32rem' });

    await user.click(screen.getByRole('button', { name: 'Open details' }));
    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveAttribute('data-side', 'start');
    expect(dialog.style.width).toBe('32rem');
  });

  it('padding 与关闭按钮开关生效', async () => {
    const user = userEvent.setup();
    renderDrawer({ hasCloseButton: false, padding: 'lg' });

    await user.click(screen.getByRole('button', { name: 'Open details' }));
    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveClass('k:p-6');
    expect(screen.queryByRole('button', { name: 'Close' })).toBeNull();
  });

  it('关闭按钮、Esc 与 DrawerClose 都能关闭，且焦点回到触发器', async () => {
    const user = userEvent.setup();
    render(
      <Drawer>
        <DrawerTrigger>Open</DrawerTrigger>
        <DrawerContent>
          <DrawerHeader title="Panel" />
          <DrawerClose>Dismiss</DrawerClose>
        </DrawerContent>
      </Drawer>,
    );

    const trigger = screen.getByRole('button', { name: 'Open' });
    await user.click(trigger);
    await screen.findByRole('dialog');
    await user.click(screen.getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(trigger).toHaveFocus();

    await user.click(trigger);
    await screen.findByRole('dialog');
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(trigger).toHaveFocus();

    await user.click(trigger);
    await screen.findByRole('dialog');
    await user.click(screen.getByRole('button', { name: 'Dismiss' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('打开时焦点进入内容并被限制在对话框内', async () => {
    const user = userEvent.setup();
    render(
      <Drawer>
        <DrawerTrigger>Open</DrawerTrigger>
        <DrawerContent>
          <DrawerHeader title="Panel" />
          <button type="button">First action</button>
        </DrawerContent>
      </Drawer>,
    );

    await user.click(screen.getByRole('button', { name: 'Open' }));
    await screen.findByRole('dialog');
    await waitFor(() => {
      expect(screen.getByRole('dialog').contains(document.activeElement)).toBe(true);
    });
  });

  it('hasScrim=false 时保留透明 Overlay 以锁定背景，只去掉遮罩底色', async () => {
    const user = userEvent.setup();
    renderDrawer({ hasScrim: false });

    await user.click(screen.getByRole('button', { name: 'Open details' }));
    await screen.findByRole('dialog');

    const overlay = document.querySelector('[data-slot="drawer-overlay"]');
    expect(overlay).not.toBeNull();
    expect(overlay).toHaveAttribute('data-scrim', 'false');
    expect(overlay).not.toHaveClass('k:bg-scrim');
    // Radix 的滚动锁挂在 Overlay 上；Overlay 仍在并且接收指针事件，
    // 背景就不会跟着滚动或被点击。
    expect((overlay as HTMLElement).style.pointerEvents).toBe('auto');
    await waitFor(() => expect(document.body).toHaveAttribute('data-scroll-locked'));

    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(document.body).not.toHaveAttribute('data-scroll-locked'));
  });

  it('默认使用 24px 内边距和与 Dialog 一致的标题排版', async () => {
    const user = userEvent.setup();
    renderDrawer();

    await user.click(screen.getByRole('button', { name: 'Open details' }));
    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveClass('k:p-6');

    const title = screen.getByRole('heading', { name: 'Details' });
    expect(title).toHaveClass('k:text-lg', 'k:font-medium');
  });

  it('受控 open 保持打开，关闭请求通过 onOpenChange(false) 报告', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <Drawer onOpenChange={onOpenChange} open>
        <DrawerContent>
          <DrawerHeader title="Controlled" />
        </DrawerContent>
      </Drawer>,
    );
    expect(await screen.findByRole('dialog')).toHaveAccessibleName('Controlled');
    await user.keyboard('{Escape}');
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});
