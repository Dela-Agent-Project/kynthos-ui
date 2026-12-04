import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from './Popover';

function FilterContent({ onApply }: { onApply?: () => void }) {
  return (
    <PopoverContent aria-label="Course filters">
      <select aria-label="Term" defaultValue="all">
        <option value="all">All terms</option>
        <option value="fall">Fall 2026</option>
      </select>
      <label>
        <input type="checkbox" defaultChecked />
        Lecture
      </label>
      <PopoverClose asChild>
        <button type="button" onClick={onApply}>
          Apply
        </button>
      </PopoverClose>
    </PopoverContent>
  );
}

function BasicPopover({ onApply }: { onApply?: () => void }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button type="button">Filters</button>
      </PopoverTrigger>
      <FilterContent onApply={onApply} />
    </Popover>
  );
}

describe('Popover', () => {
  it('点击 trigger 打开面板，并把 ARIA 关系指到内容', async () => {
    render(<BasicPopover />);
    const trigger = screen.getByRole('button', { name: 'Filters' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).not.toHaveAttribute('aria-controls');

    await userEvent.click(trigger);

    const dialog = await screen.findByRole('dialog', { name: 'Course filters' });
    expect(dialog).toHaveClass('kynthos-popover');
    expect(dialog).toHaveAttribute('data-slot', 'popover-content');
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(trigger).toHaveAttribute('aria-controls', dialog.id);
  });

  it('打开后焦点自动进入内容里的第一个可聚焦元素', async () => {
    render(<BasicPopover />);
    await userEvent.click(screen.getByRole('button', { name: 'Filters' }));
    await screen.findByRole('dialog', { name: 'Course filters' });

    await waitFor(() => expect(screen.getByLabelText('Term')).toHaveFocus());
  });

  it('Esc 关闭，焦点回到 trigger', async () => {
    render(<BasicPopover />);
    const trigger = screen.getByRole('button', { name: 'Filters' });
    await userEvent.click(trigger);
    await screen.findByRole('dialog', { name: 'Course filters' });
    await waitFor(() => expect(screen.getByLabelText('Term')).toHaveFocus());

    await userEvent.keyboard('{Escape}');

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it('点击 Apply（PopoverClose asChild）关闭，并保留 Apply 自己的点击逻辑', async () => {
    const onApply = vi.fn();
    render(<BasicPopover onApply={onApply} />);
    await userEvent.click(screen.getByRole('button', { name: 'Filters' }));
    await screen.findByRole('dialog', { name: 'Course filters' });

    await userEvent.click(screen.getByRole('button', { name: 'Apply' }));

    expect(onApply).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('受控模式：open/onOpenChange 由外部决定，打开时焦点照样进入', async () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <Popover open={false} onOpenChange={onOpenChange}>
        <PopoverTrigger asChild>
          <button type="button">Filters</button>
        </PopoverTrigger>
        <FilterContent />
      </Popover>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Filters' }));
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    rerender(
      <Popover open onOpenChange={onOpenChange}>
        <PopoverTrigger asChild>
          <button type="button">Filters</button>
        </PopoverTrigger>
        <FilterContent />
      </Popover>,
    );

    const dialog = await screen.findByRole('dialog', { name: 'Course filters' });
    await waitFor(() => expect(screen.getByLabelText('Term')).toHaveFocus());

    await userEvent.keyboard('{Escape}');
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(dialog).toBeInTheDocument();
  });

  it('点击内容外部关闭', async () => {
    render(
      <div>
        <p>Outside</p>
        <BasicPopover />
      </div>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Filters' }));
    await screen.findByRole('dialog', { name: 'Course filters' });

    await userEvent.click(screen.getByText('Outside'));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });
});

describe('Popover depth', () => {
  it('label 作为可访问名，width 与 padding 落在面板上', async () => {
    render(
      <Popover>
        <PopoverTrigger asChild>
          <button type="button">Open</button>
        </PopoverTrigger>
        <PopoverContent label="Keyboard shortcuts" width={420} padding={3}>
          <p>Shortcuts</p>
        </PopoverContent>
      </Popover>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    const dialog = await screen.findByRole('dialog', { name: 'Keyboard shortcuts' });
    expect(dialog.style.width).toBe('420px');
    expect(dialog.className).toContain('k:p-3');
  });

  it('hasCloseButton 渲染关闭按钮并关闭面板', async () => {
    render(
      <Popover>
        <PopoverTrigger asChild>
          <button type="button">Open</button>
        </PopoverTrigger>
        <PopoverContent label="Info" hasCloseButton>
          <p>Info</p>
        </PopoverContent>
      </Popover>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    await screen.findByRole('dialog', { name: 'Info' });
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('hasLightDismiss=false 时点外部不关闭', async () => {
    render(
      <Popover>
        <PopoverTrigger asChild>
          <button type="button">Open</button>
        </PopoverTrigger>
        <PopoverContent label="Pinned" hasLightDismiss={false}>
          <p>Pinned</p>
        </PopoverContent>
      </Popover>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    await screen.findByRole('dialog', { name: 'Pinned' });
    await userEvent.click(document.body);
    expect(screen.getByRole('dialog', { name: 'Pinned' })).toBeInTheDocument();
  });

  it('hasEscapeDismiss=false 时 Esc 不关闭', async () => {
    render(
      <Popover>
        <PopoverTrigger asChild>
          <button type="button">Open</button>
        </PopoverTrigger>
        <PopoverContent label="Sticky" hasEscapeDismiss={false}>
          <p>Sticky</p>
        </PopoverContent>
      </Popover>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    await screen.findByRole('dialog', { name: 'Sticky' });
    await userEvent.keyboard('{Escape}');
    expect(screen.getByRole('dialog', { name: 'Sticky' })).toBeInTheDocument();
  });

  it('hasAutoFocus=false 时焦点留在触发器上', async () => {
    render(
      <Popover>
        <PopoverTrigger asChild>
          <button type="button">Open</button>
        </PopoverTrigger>
        <PopoverContent label="Passive" hasAutoFocus={false}>
          <button type="button">Inside</button>
        </PopoverContent>
      </Popover>,
    );
    const trigger = screen.getByRole('button', { name: 'Open' });
    await userEvent.click(trigger);
    await screen.findByRole('dialog', { name: 'Passive' });
    expect(trigger).toHaveFocus();
  });

  it('isEnabled=false 时不渲染面板', async () => {
    render(
      <Popover>
        <PopoverTrigger asChild>
          <button type="button">Open</button>
        </PopoverTrigger>
        <PopoverContent label="Off" isEnabled={false}>
          <p>Off</p>
        </PopoverContent>
      </Popover>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
