import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button } from '../Button/Button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from './Dialog';

function ProfileDialog({ onOpenChange }: { onOpenChange?: (open: boolean) => void }) {
  return (
    <Dialog onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button>Edit profile</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>Edit profile</DialogTitle>
        <DialogDescription>Review the account details below.</DialogDescription>
        <p className="k:text-sm k:text-ink-2">changyo@example.com</p>
        <DialogClose asChild>
          <Button variant="outline">Cancel</Button>
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}

describe('Dialog', () => {
  it('点击 trigger 打开 role=dialog，并带稳定类名与 data-slot', async () => {
    const user = userEvent.setup();
    render(<ProfileDialog />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Edit profile' }));

    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveAttribute('data-slot', 'dialog-content');
    expect(dialog).toHaveClass('kynthos-dialog-content');
    expect(dialog).toHaveAttribute('data-state', 'open');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(document.querySelector('[data-slot="dialog-overlay"]')).not.toBeNull();

    const close = screen.getByRole('button', { name: 'Close' });
    expect(close).toHaveAttribute('data-slot', 'dialog-close');
    expect(close).toHaveClass('kynthos-dialog-close');
    // 触摸命中区至少 40×40；图标本身仍是 size-4。
    expect(close).toHaveClass('k:size-control-lg');
    expect(close.querySelector('svg')).toHaveClass('k:size-4');
    // 关闭按钮不在滚动容器里，长内容滚动后仍留在面板右上角。
    const scroll = document.querySelector('[data-slot="dialog-scroll"]');
    expect(scroll).not.toBeNull();
    expect(scroll).toContainElement(screen.getByRole('heading', { name: 'Edit profile' }));
    expect(scroll).not.toContainElement(close);
    expect(scroll).toHaveClass('k:overflow-y-auto');
  });

  it('Title 与 Description 由 Radix 关联到 aria-labelledby / aria-describedby', async () => {
    const user = userEvent.setup();
    render(<ProfileDialog />);
    await user.click(screen.getByRole('button', { name: 'Edit profile' }));

    const dialog = await screen.findByRole('dialog');
    const title = screen.getByRole('heading', { name: 'Edit profile' });
    const description = screen.getByText('Review the account details below.');

    expect(dialog).toHaveAttribute('aria-labelledby', title.id);
    expect(dialog.getAttribute('aria-describedby')).toBe(description.id);
    expect(title).toHaveAttribute('data-slot', 'dialog-title');
    expect(description).toHaveAttribute('data-slot', 'dialog-description');
  });

  it('Esc 关闭对话框', async () => {
    const user = userEvent.setup();
    render(<ProfileDialog />);
    await user.click(screen.getByRole('button', { name: 'Edit profile' }));
    await screen.findByRole('dialog');

    await user.keyboard('{Escape}');

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('点击内置 Close 按钮关闭', async () => {
    const user = userEvent.setup();
    render(<ProfileDialog />);
    await user.click(screen.getByRole('button', { name: 'Edit profile' }));

    await user.click(await screen.findByRole('button', { name: 'Close' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('DialogClose asChild 的按钮关闭对话框', async () => {
    const user = userEvent.setup();
    render(<ProfileDialog />);
    await user.click(screen.getByRole('button', { name: 'Edit profile' }));

    await user.click(await screen.findByRole('button', { name: 'Cancel' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('关闭后焦点回到 trigger', async () => {
    const user = userEvent.setup();
    render(<ProfileDialog />);
    const trigger = screen.getByRole('button', { name: 'Edit profile' });
    await user.click(trigger);
    await screen.findByRole('dialog');

    await user.keyboard('{Escape}');

    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it('open/onOpenChange 受控：Esc 只请求关闭，父组件不改状态时保持打开', async () => {
    const onOpenChange = vi.fn();
    const user = userEvent.setup();
    render(
      <Dialog open onOpenChange={onOpenChange}>
        <DialogContent>
          <DialogTitle>Controlled</DialogTitle>
          <DialogDescription>Stays open until the parent reacts.</DialogDescription>
        </DialogContent>
      </Dialog>,
    );
    expect(await screen.findByRole('dialog')).toBeInTheDocument();

    await user.keyboard('{Escape}');

    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('coarse pointer 打开时不自动聚焦文本框，焦点落在内容容器', async () => {
    const user = userEvent.setup();
    const matchMedia = vi.spyOn(window, 'matchMedia').mockImplementation(
      (query: string) =>
        ({
          matches: query === '(pointer: coarse)',
          media: query,
          onchange: null,
          addListener: () => {},
          removeListener: () => {},
          addEventListener: () => {},
          removeEventListener: () => {},
          dispatchEvent: () => false,
        }) as MediaQueryList,
    );

    try {
      render(
        <Dialog>
          <DialogTrigger asChild>
            <Button>Open form</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogTitle>Profile form</DialogTitle>
            <DialogDescription>Fill in the details.</DialogDescription>
            <input aria-label="Display name" />
          </DialogContent>
        </Dialog>,
      );

      await user.click(screen.getByRole('button', { name: 'Open form' }));
      const dialog = await screen.findByRole('dialog');

      await waitFor(() => expect(dialog).toHaveFocus());
      expect(screen.getByLabelText('Display name')).not.toHaveFocus();
      expect(document.activeElement?.tagName).not.toBe('INPUT');
      expect(dialog).toHaveAttribute('tabindex', '-1');
    } finally {
      matchMedia.mockRestore();
    }
  });

  it('onEscapeKeyDown 的 preventDefault 阻止 Esc 关闭', async () => {
    const user = userEvent.setup();
    render(
      <Dialog>
        <DialogTrigger asChild>
          <Button>Open guarded</Button>
        </DialogTrigger>
        <DialogContent onEscapeKeyDown={(event) => event.preventDefault()}>
          <DialogTitle>Guarded</DialogTitle>
          <DialogDescription>Escape is blocked on purpose.</DialogDescription>
        </DialogContent>
      </Dialog>,
    );
    await user.click(screen.getByRole('button', { name: 'Open guarded' }));
    await screen.findByRole('dialog');

    await user.keyboard('{Escape}');

    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});
