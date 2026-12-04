import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ButtonGroup } from './ButtonGroup';

function renderGroup(props: Partial<React.ComponentProps<typeof ButtonGroup>> = {}) {
  return render(
    <ButtonGroup label="Actions" {...props}>
      <button type="button">Copy</button>
      <button type="button">Cut</button>
      <button type="button">Paste</button>
    </ButtonGroup>,
  );
}

describe('ButtonGroup', () => {
  it('渲染命名 group 并反射方向与尺寸', () => {
    const { container } = renderGroup({ orientation: 'vertical', size: 'sm' });
    const group = screen.getByRole('group', { name: 'Actions' });
    expect(group).toHaveAttribute('data-slot', 'button-group');
    expect(group).toHaveAttribute('data-orientation', 'vertical');
    expect(group).toHaveAttribute('data-size', 'sm');
    // role=group 不支持 aria-orientation（axe aria-allowed-attr），方向只走 data-*。
    expect(group).not.toHaveAttribute('aria-orientation');
    expect(group).toHaveClass('kynthos-button-group', 'k:flex-col');
    expect(container.querySelectorAll('button')).toHaveLength(3);
  });

  it('横向默认无 aria-orientation，连接式类名只给外缘圆角', () => {
    renderGroup();
    const group = screen.getByRole('group', { name: 'Actions' });
    expect(group).not.toHaveAttribute('aria-orientation');
    expect(group).toHaveClass('k:flex-row', 'k:*:rounded-none');
    expect(group).toHaveClass('k:*:first:rounded-s-control', 'k:*:last:rounded-e-control');
  });

  it('elevation 映射到既有阴影 token', () => {
    const { rerender } = renderGroup({ elevation: 'med' });
    expect(screen.getByRole('group')).toHaveClass('k:shadow-card');
    rerender(
      <ButtonGroup elevation="high" label="Actions">
        <button type="button">Copy</button>
      </ButtonGroup>,
    );
    expect(screen.getByRole('group')).toHaveClass('k:shadow-raised');
  });

  it('roving tabindex：首个成员是唯一 Tab 停靠点', () => {
    renderGroup();
    const buttons = screen.getAllByRole('button');
    expect(buttons[0]).toHaveAttribute('tabindex', '0');
    expect(buttons[1]).toHaveAttribute('tabindex', '-1');
    expect(buttons[2]).toHaveAttribute('tabindex', '-1');
  });

  it('方向键沿排列方向移动并两端循环，Home/End 到首尾', async () => {
    const user = userEvent.setup();
    renderGroup();
    const buttons = screen.getAllByRole('button');
    buttons[0]?.focus();

    await user.keyboard('{ArrowRight}');
    expect(buttons[1]).toHaveFocus();
    expect(buttons[1]).toHaveAttribute('tabindex', '0');
    expect(buttons[0]).toHaveAttribute('tabindex', '-1');

    await user.keyboard('{End}');
    expect(buttons[2]).toHaveFocus();

    await user.keyboard('{ArrowRight}');
    expect(buttons[0]).toHaveFocus();

    await user.keyboard('{ArrowLeft}');
    expect(buttons[2]).toHaveFocus();

    await user.keyboard('{Home}');
    expect(buttons[0]).toHaveFocus();
  });

  it('纵向组用上下键', async () => {
    const user = userEvent.setup();
    renderGroup({ orientation: 'vertical' });
    const buttons = screen.getAllByRole('button');
    buttons[0]?.focus();
    await user.keyboard('{ArrowDown}');
    expect(buttons[1]).toHaveFocus();
    await user.keyboard('{ArrowUp}');
    expect(buttons[0]).toHaveFocus();
  });

  it('禁用的组拦截动作但保留一个 Tab 停靠点', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <ButtonGroup isDisabled label="Actions">
        <button onClick={onClick} type="button">
          Copy
        </button>
        <button onClick={onClick} type="button">
          Cut
        </button>
      </ButtonGroup>,
    );
    const group = screen.getByRole('group', { name: 'Actions' });
    expect(group).toHaveAttribute('aria-disabled', 'true');
    expect(group).toHaveAttribute('data-disabled', 'true');
    const buttons = screen.getAllByRole('button');
    expect(buttons[0]).toHaveAttribute('tabindex', '0');

    await user.click(buttons[0] as HTMLElement);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('设置点击成员为新的 Tab 停靠点', async () => {
    const user = userEvent.setup();
    renderGroup();
    const buttons = screen.getAllByRole('button');
    await user.click(buttons[2] as HTMLElement);
    expect(buttons[2]).toHaveFocus();
    expect(buttons[2]).toHaveAttribute('tabindex', '0');
    expect(buttons[0]).toHaveAttribute('tabindex', '-1');
  });
});
