import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { AlertDialog } from './AlertDialog';

function Harness({
  onAction = () => {},
  isActionLoading = false,
}: {
  onAction?: () => void;
  isActionLoading?: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Delete project
      </button>
      <AlertDialog
        open={open}
        onOpenChange={setOpen}
        title="Delete project?"
        description="The project and its 12 documents will be removed for everyone."
        actionLabel="Delete project"
        onAction={onAction}
        isActionLoading={isActionLoading}
      />
    </>
  );
}

async function openDialog(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: 'Delete project' }));
  return screen.findByRole('alertdialog');
}

describe('AlertDialog', () => {
  it('渲染 alertdialog，标题与描述通过 aria-* 关联', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const dialog = await openDialog(user);
    expect(dialog).toHaveAccessibleName('Delete project?');
    expect(dialog).toHaveAccessibleDescription(
      'The project and its 12 documents will be removed for everyone.',
    );
  });

  it('打开后焦点落在 Cancel，且不渲染右上角关闭按钮', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await openDialog(user);
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus();
    expect(screen.queryByRole('button', { name: 'Close' })).not.toBeInTheDocument();
  });

  it('Cancel 与 Escape 都关闭对话框', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await openDialog(user);
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();

    await openDialog(user);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('点击遮罩不关闭', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await openDialog(user);
    const overlay = document.querySelector('[data-slot="dialog-overlay"]');
    expect(overlay).not.toBeNull();
    await user.pointer({ keys: '[MouseLeft]', target: overlay as Element });
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
  });

  it('确认动作被调用且不自动关闭', async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    render(<Harness onAction={onAction} />);
    const dialog = await openDialog(user);
    await user.click(within(dialog).getByRole('button', { name: 'Delete project' }));
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
  });

  it('isActionLoading 时确认按钮 aria-busy 且重复点击不触发', async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    render(<Harness onAction={onAction} isActionLoading />);
    const dialog = await openDialog(user);
    const confirm = within(dialog).getByRole('button', { name: /Delete project/ });
    expect(confirm).toHaveAttribute('aria-busy', 'true');
    await user.click(confirm);
    expect(onAction).not.toHaveBeenCalled();
  });

  it('面板宽度按 min(width, 100vw - 32px) 收窄，并带 aria-modal', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const dialog = await openDialog(user);
    expect(dialog.style.width).toContain('min(400px');
    expect(dialog.style.width).toContain('100vw');
    expect(dialog.style.maxWidth).toBe('calc(100vw - 32px)');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
  });

  it('Escape 与 Cancel 关闭后焦点都回到打开它的按钮', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const opener = screen.getByRole('button', { name: 'Delete project' });

    await user.click(opener);
    await screen.findByRole('alertdialog');
    await user.keyboard('{Escape}');
    await waitFor(() => expect(opener).toHaveFocus());

    await user.click(opener);
    await screen.findByRole('alertdialog');
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(opener).toHaveFocus());
  });
});
