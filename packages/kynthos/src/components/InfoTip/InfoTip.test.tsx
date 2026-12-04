import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { InfoTip } from './InfoTip';

describe('InfoTip', () => {
  it('渲染带可访问名的原生按钮，默认未展开', () => {
    render(<InfoTip content="Extra help" />);
    const button = screen.getByRole('button', { name: 'More information' });
    expect(button.tagName).toBe('BUTTON');
    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(button).toHaveClass('kynthos-info-tip');
  });

  it('自定义 label 与尺寸生效', () => {
    render(<InfoTip content="Help" label="About this metric" size="lg" />);
    const button = screen.getByRole('button', { name: 'About this metric' });
    expect(button).toHaveClass('k:size-control-md');
    expect(button.querySelector('svg')).toHaveClass('k:size-6');
  });

  it('点击钉住说明并写 aria-expanded 与 aria-describedby，再次点击取消', async () => {
    const user = userEvent.setup();
    render(<InfoTip content="Pinned help" />);
    const button = screen.getByRole('button', { name: 'More information' });

    await user.click(button);
    const tip = await screen.findByRole('tooltip');
    expect(tip).toHaveTextContent('Pinned help');
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(button.getAttribute('aria-describedby')).toBe(tip.id);

    await user.click(button);
    await waitFor(() => expect(screen.queryByRole('tooltip')).toBeNull());
    expect(button).toHaveAttribute('aria-expanded', 'false');
  });

  it('悬停延迟预览，指针离开后关闭', async () => {
    const user = userEvent.setup();
    render(<InfoTip content="Hover help" />);
    const button = screen.getByRole('button', { name: 'More information' });

    await user.hover(button);
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Hover help');
    expect(button).toHaveAttribute('aria-expanded', 'false');

    await user.unhover(button);
    await waitFor(() => expect(screen.queryByRole('tooltip')).toBeNull());
  });

  it('键盘聚焦打开说明，Escape 关闭', async () => {
    const user = userEvent.setup();
    render(<InfoTip content="Keyboard help" />);
    const button = screen.getByRole('button', { name: 'More information' });

    await user.tab();
    expect(button).toHaveFocus();
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Keyboard help');

    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('tooltip')).toBeNull());
  });

  it('Enter 钉住后指针离开仍然可见，外部按压关闭', async () => {
    const user = userEvent.setup();
    render(
      <div>
        <InfoTip content="Pinned until outside" />
        <button type="button">Elsewhere</button>
      </div>,
    );
    const button = screen.getByRole('button', { name: 'More information' });

    await user.tab();
    await user.keyboard('{Enter}');
    await screen.findByRole('tooltip');
    expect(button).toHaveAttribute('aria-expanded', 'true');

    await user.unhover(button);
    await new Promise((resolve) => setTimeout(resolve, 200));
    expect(screen.getByRole('tooltip')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Elsewhere' }));
    await waitFor(() => expect(screen.queryByRole('tooltip')).toBeNull());
  });

  it('钉住状态下焦点离开也会关闭并取消钉住', async () => {
    const user = userEvent.setup();
    render(
      <div>
        <InfoTip content="Pinned until blur" />
        <button type="button">Elsewhere</button>
      </div>,
    );
    const button = screen.getByRole('button', { name: 'More information' });

    await user.tab();
    await user.keyboard('{Enter}');
    await screen.findByRole('tooltip');
    expect(button).toHaveAttribute('aria-expanded', 'true');

    // 用 Tab 把焦点移走：blur 必须清掉钉住状态，不能让说明面挂在页面上。
    await user.tab();
    expect(screen.getByRole('button', { name: 'Elsewhere' })).toHaveFocus();
    await waitFor(() => expect(screen.queryByRole('tooltip')).toBeNull());
    expect(button).toHaveAttribute('aria-expanded', 'false');
  });
});
