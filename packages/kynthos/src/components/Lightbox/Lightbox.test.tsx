import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Lightbox } from './Lightbox';

const src = '/study-board.svg';

function Preview({ caption }: { caption?: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button type="button" onClick={() => setOpen(true)}>
        Open preview
      </button>
      <Lightbox
        open={open}
        onOpenChange={setOpen}
        src={src}
        alt="Illustration of a weekly study board"
        caption={caption}
      />
    </div>
  );
}

describe('Lightbox', () => {
  it('打开后显示命名对话框、图片 alt 与 caption，并带稳定类名与 data-slot', async () => {
    const user = userEvent.setup();
    render(<Preview caption="Readings on Monday and a lab on Wednesday." />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Open preview' }));

    const dialog = await screen.findByRole('dialog', { name: 'Image preview' });
    expect(dialog).toHaveAttribute('data-slot', 'lightbox-content');
    expect(dialog).toHaveClass('kynthos-lightbox');
    expect(dialog).toHaveAttribute('data-state', 'open');
    expect(dialog).toHaveAttribute('aria-modal', 'true');

    const image = screen.getByRole('img', { name: 'Illustration of a weekly study board' });
    expect(image).toHaveAttribute('src', src);
    expect(image).toHaveAttribute('data-slot', 'lightbox-image');

    expect(screen.getByText('Readings on Monday and a lab on Wednesday.')).toBeVisible();
    const close = screen.getByRole('button', { name: 'Close' });
    expect(close).toHaveClass('kynthos-lightbox-close');
    expect(close).toHaveAttribute('data-slot', 'lightbox-close');
  });

  it('打开时锁定背景滚动，关闭后恢复', async () => {
    const user = userEvent.setup();
    render(<Preview />);
    expect(document.body).not.toHaveAttribute('data-scroll-locked');

    await user.click(screen.getByRole('button', { name: 'Open preview' }));
    await screen.findByRole('dialog', { name: 'Image preview' });

    // Radix 把 RemoveScroll 挂在 Overlay 上；只渲染 Content 时这里不会出现锁标记。
    // jsdom 没有真实滚动条，内联 overflow 由浏览器路径的 visual-check 断言。
    await waitFor(() => expect(document.body).toHaveAttribute('data-scroll-locked'));

    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => expect(document.body).not.toHaveAttribute('data-scroll-locked'));
  });

  it('caption 作为 description 关联到 aria-describedby', async () => {
    const user = userEvent.setup();
    render(<Preview caption="Readings on Monday and a lab on Wednesday." />);
    await user.click(screen.getByRole('button', { name: 'Open preview' }));

    const dialog = await screen.findByRole('dialog', { name: 'Image preview' });
    const caption = screen.getByText('Readings on Monday and a lab on Wednesday.');
    expect(caption).toHaveAttribute('data-slot', 'lightbox-caption');
    expect(dialog.getAttribute('aria-describedby')).toBe(caption.id);
    expect(screen.getByRole('heading', { name: 'Image preview' })).toHaveAttribute(
      'data-slot',
      'lightbox-title',
    );
  });

  it('没有 caption 时不留 aria-describedby，也不触发缺描述警告', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const user = userEvent.setup();
    render(<Preview />);

    await user.click(screen.getByRole('button', { name: 'Open preview' }));
    const dialog = await screen.findByRole('dialog', { name: 'Image preview' });

    expect(dialog).not.toHaveAttribute('aria-describedby');
    expect(warn.mock.calls.some((args) => String(args[0]).includes('Missing `Description`'))).toBe(
      false,
    );
    warn.mockRestore();
  });

  it('打开后焦点进入内容（关闭按钮是唯一的 Tab 停靠点）', async () => {
    const user = userEvent.setup();
    render(<Preview />);
    await user.click(screen.getByRole('button', { name: 'Open preview' }));
    const dialog = await screen.findByRole('dialog', { name: 'Image preview' });

    const close = screen.getByRole('button', { name: 'Close' });
    await waitFor(() => expect(close).toHaveFocus());
    expect(dialog.contains(document.activeElement)).toBe(true);
  });

  it('Tab 与 Shift+Tab 留在对话框内', async () => {
    const user = userEvent.setup();
    render(<Preview />);
    await user.click(screen.getByRole('button', { name: 'Open preview' }));
    const dialog = await screen.findByRole('dialog', { name: 'Image preview' });
    const close = screen.getByRole('button', { name: 'Close' });
    await waitFor(() => expect(close).toHaveFocus());

    await user.tab();
    expect(dialog.contains(document.activeElement)).toBe(true);
    await user.tab({ shift: true });
    expect(dialog.contains(document.activeElement)).toBe(true);
  });

  it('Esc 关闭，焦点回到打开它的按钮', async () => {
    const user = userEvent.setup();
    render(<Preview />);
    const opener = screen.getByRole('button', { name: 'Open preview' });
    await user.click(opener);
    await screen.findByRole('dialog', { name: 'Image preview' });

    await user.keyboard('{Escape}');

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => expect(opener).toHaveFocus());
  });

  it('点击空白媒体区关闭', async () => {
    const user = userEvent.setup();
    render(<Preview />);
    await user.click(screen.getByRole('button', { name: 'Open preview' }));
    const dialog = await screen.findByRole('dialog', { name: 'Image preview' });

    await user.click(dialog);

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('点击图片不关闭', async () => {
    const user = userEvent.setup();
    render(<Preview caption="Readings on Monday." />);
    await user.click(screen.getByRole('button', { name: 'Open preview' }));
    const dialog = await screen.findByRole('dialog', { name: 'Image preview' });

    await user.click(screen.getByRole('img', { name: 'Illustration of a weekly study board' }));

    expect(dialog).toBeInTheDocument();
  });

  it('点击 caption 不关闭', async () => {
    const user = userEvent.setup();
    render(<Preview caption="Readings on Monday." />);
    await user.click(screen.getByRole('button', { name: 'Open preview' }));
    const dialog = await screen.findByRole('dialog', { name: 'Image preview' });

    await user.click(screen.getByText('Readings on Monday.'));

    expect(dialog).toBeInTheDocument();
  });

  it('点击关闭按钮关闭', async () => {
    const user = userEvent.setup();
    render(<Preview />);
    await user.click(screen.getByRole('button', { name: 'Open preview' }));
    await screen.findByRole('dialog', { name: 'Image preview' });

    await user.click(screen.getByRole('button', { name: 'Close' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });
});
