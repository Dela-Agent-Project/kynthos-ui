import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { MobileNav } from './MobileNav';

function Harness({ onOpenChange }: { onOpenChange?: (open: boolean) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)} type="button">
        Open navigation
      </button>
      <MobileNav
        header="Navigation"
        open={open}
        onOpenChange={(next) => {
          onOpenChange?.(next);
          setOpen(next);
        }}
      >
        <a href="#inbox">Inbox</a>
      </MobileNav>
    </>
  );
}

describe('MobileNav', () => {
  it('关闭时不渲染对话框，打开后提供命名的模态抽屉', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    expect(screen.queryByRole('dialog')).toBeNull();

    await user.click(screen.getByRole('button', { name: 'Open navigation' }));
    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveAccessibleName('Navigation');
    expect(dialog).toHaveAttribute('data-side', 'start');
    expect(dialog.querySelector('.kynthos-mobile-nav')).not.toBeNull();
    expect(dialog.querySelector('[data-slot="mobile-nav"]')).not.toBeNull();
    expect(screen.getByRole('link', { name: 'Inbox' })).toBeInTheDocument();
  });

  it('只有一层滚动容器，id 等其余属性透传给抽屉内容层', async () => {
    render(
      <MobileNav header="Navigation" id="app-shell-mobile-nav" onOpenChange={() => {}} open>
        <a href="#inbox">Inbox</a>
      </MobileNav>,
    );

    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveAttribute('id', 'app-shell-mobile-nav');
    // Drawer 自带的滚动层必须关掉，只留 mobile-nav-content 一层。
    expect(dialog.querySelector('[data-slot="drawer-scroll"]')).toBeNull();
    const scrollers = dialog.querySelectorAll('[data-slot="mobile-nav-content"]');
    expect(scrollers).toHaveLength(1);
  });

  it('关闭按钮报告 onOpenChange(false) 并归还焦点', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(<Harness onOpenChange={onOpenChange} />);

    const trigger = screen.getByRole('button', { name: 'Open navigation' });
    await user.click(trigger);
    await screen.findByRole('dialog');
    await user.click(screen.getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(onOpenChange).toHaveBeenCalledWith(false);
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it('对象 header 与自定义 label、宽度、边与关闭名生效', async () => {
    const user = userEvent.setup();
    function Custom() {
      const [open, setOpen] = useState(true);
      return (
        <MobileNav
          closeLabel="Dismiss menu"
          header={<span data-testid="custom-header">Workspace</span>}
          label="Workspace navigation"
          onOpenChange={setOpen}
          open={open}
          side="end"
          width={280}
        >
          <p>Content</p>
        </MobileNav>
      );
    }
    render(<Custom />);

    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveAccessibleName('Workspace navigation');
    expect(dialog).toHaveAttribute('data-side', 'end');
    expect(dialog).toHaveStyle({ width: '280px' });
    expect(screen.getByTestId('custom-header')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Dismiss menu' })).toBeInTheDocument();

    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });
});
