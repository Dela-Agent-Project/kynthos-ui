import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from './Sheet';

function SettingsSheet({ withDescription = true }: { withDescription?: boolean }) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <button type="button">Open settings</button>
      </SheetTrigger>
      <SheetContent>
        <SheetTitle>Course settings</SheetTitle>
        {withDescription ? (
          <SheetDescription>Adjust the weekly course settings.</SheetDescription>
        ) : null}
        <input aria-label="Course name" />
        <SheetClose asChild>
          <button type="button">Cancel</button>
        </SheetClose>
      </SheetContent>
    </Sheet>
  );
}

describe('Sheet', () => {
  it('点击 trigger 打开底部面板，并带稳定类名与 data-slot', async () => {
    const user = userEvent.setup();
    render(<SettingsSheet />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Open settings' }));

    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveAttribute('data-slot', 'sheet-content');
    expect(dialog).toHaveClass('kynthos-sheet');
    expect(dialog).toHaveAttribute('data-state', 'open');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(document.querySelector('[data-slot="sheet-overlay"]')).not.toBeNull();

    const close = screen.getByRole('button', { name: 'Close' });
    expect(close).toHaveAttribute('data-slot', 'sheet-close');
    expect(close).toHaveClass('kynthos-sheet-close');
    expect(close).toHaveClass('k:size-control-lg');
    expect(close.querySelector('svg')).toHaveClass('k:size-4');
    // 关闭按钮在滚动容器之外，长内容滚动时不会跟着滚出视口。
    const scroll = document.querySelector('[data-slot="sheet-scroll"]');
    expect(scroll).not.toBeNull();
    expect(scroll).toContainElement(screen.getByRole('heading', { name: 'Course settings' }));
    expect(scroll).not.toContainElement(close);
    expect(scroll).toHaveClass('k:overflow-y-auto');
  });

  it('Title 与 Description 由 Radix 关联到 aria-labelledby / aria-describedby', async () => {
    const user = userEvent.setup();
    render(<SettingsSheet />);
    await user.click(screen.getByRole('button', { name: 'Open settings' }));

    const dialog = await screen.findByRole('dialog');
    const title = screen.getByRole('heading', { name: 'Course settings' });
    const description = screen.getByText('Adjust the weekly course settings.');

    expect(dialog).toHaveAttribute('aria-labelledby', title.id);
    expect(dialog.getAttribute('aria-describedby')).toBe(description.id);
    expect(title).toHaveAttribute('data-slot', 'sheet-title');
    expect(description).toHaveAttribute('data-slot', 'sheet-description');
  });

  it('没有 SheetDescription 时不留下 aria-describedby，也不触发缺描述警告', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const user = userEvent.setup();
    render(<SettingsSheet withDescription={false} />);

    await user.click(screen.getByRole('button', { name: 'Open settings' }));
    const dialog = await screen.findByRole('dialog');

    expect(dialog).not.toHaveAttribute('aria-describedby');
    expect(warn.mock.calls.some((args) => String(args[0]).includes('Missing `Description`'))).toBe(
      false,
    );
    warn.mockRestore();
  });

  it('打开后焦点进入内容里的第一个可聚焦元素', async () => {
    const user = userEvent.setup();
    render(<SettingsSheet />);
    await user.click(screen.getByRole('button', { name: 'Open settings' }));
    const dialog = await screen.findByRole('dialog');

    await waitFor(() => expect(screen.getByLabelText('Course name')).toHaveFocus());
    expect(dialog.contains(document.activeElement)).toBe(true);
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
      render(<SettingsSheet />);
      await user.click(screen.getByRole('button', { name: 'Open settings' }));
      const dialog = await screen.findByRole('dialog');

      await waitFor(() => expect(dialog).toHaveFocus());
      expect(screen.getByLabelText('Course name')).not.toHaveFocus();
      expect(document.activeElement?.tagName).not.toBe('INPUT');
      expect(dialog).toHaveAttribute('tabindex', '-1');
    } finally {
      matchMedia.mockRestore();
    }
  });

  it('Tab 与 Shift+Tab 在内容内循环，不逃到页面', async () => {
    const user = userEvent.setup();
    render(<SettingsSheet />);
    await user.click(screen.getByRole('button', { name: 'Open settings' }));
    const dialog = await screen.findByRole('dialog');
    await waitFor(() => expect(screen.getByLabelText('Course name')).toHaveFocus());

    await user.tab();
    expect(dialog.contains(document.activeElement)).toBe(true);
    await user.tab();
    expect(dialog.contains(document.activeElement)).toBe(true);
    await user.tab();
    expect(dialog.contains(document.activeElement)).toBe(true);

    await user.tab({ shift: true });
    expect(dialog.contains(document.activeElement)).toBe(true);
  });

  it('Esc 关闭面板', async () => {
    const user = userEvent.setup();
    render(<SettingsSheet />);
    await user.click(screen.getByRole('button', { name: 'Open settings' }));
    await screen.findByRole('dialog');

    await user.keyboard('{Escape}');

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('点击遮罩关闭面板', async () => {
    const user = userEvent.setup();
    render(<SettingsSheet />);
    await user.click(screen.getByRole('button', { name: 'Open settings' }));
    await screen.findByRole('dialog');

    const overlay = document.querySelector('[data-slot="sheet-overlay"]');
    expect(overlay).not.toBeNull();
    await user.click(overlay as HTMLElement);

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('点击内置 Close 按钮关闭', async () => {
    const user = userEvent.setup();
    render(<SettingsSheet />);
    await user.click(screen.getByRole('button', { name: 'Open settings' }));

    await user.click(await screen.findByRole('button', { name: 'Close' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('SheetClose asChild 的按钮关闭面板', async () => {
    const user = userEvent.setup();
    render(<SettingsSheet />);
    await user.click(screen.getByRole('button', { name: 'Open settings' }));

    await user.click(await screen.findByRole('button', { name: 'Cancel' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('关闭后焦点回到 trigger', async () => {
    const user = userEvent.setup();
    render(<SettingsSheet />);
    const trigger = screen.getByRole('button', { name: 'Open settings' });
    await user.click(trigger);
    await screen.findByRole('dialog');

    await user.keyboard('{Escape}');

    await waitFor(() => expect(trigger).toHaveFocus());
  });
});
