import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Avatar, AvatarStatusDot } from './Avatar';

describe('Avatar', () => {
  it('名称生成首字母，并作为 role="img" 的可访问名', () => {
    render(<Avatar name="Ada Lovelace" />);
    const avatar = screen.getByRole('img', { name: 'Ada Lovelace' });
    expect(avatar).toHaveClass('kynthos-avatar');
    expect(avatar).toHaveAttribute('data-size', 'md');
    expect(avatar).toHaveAttribute('data-shape', 'circle');
    expect(avatar.textContent).toBe('AL');
  });

  it('单词名取首字符，emoji 不被截半，空名称退回人形图标与 presentation', () => {
    const { rerender } = render(<Avatar name="Grace" />);
    expect(screen.getByRole('img', { name: 'Grace' }).textContent).toBe('G');

    rerender(<Avatar name="🎉 Party" />);
    expect(screen.getByRole('img', { name: '🎉 Party' }).textContent).toBe('🎉P');

    rerender(<Avatar />);
    const decorative = screen.getByRole('presentation', { hidden: true });
    expect(decorative).toHaveAttribute('aria-hidden', 'true');
    expect(decorative.querySelector('svg')).not.toBeNull();
  });

  it('主图失败回退到 fallbackSrc，再失败回退首字母', () => {
    render(<Avatar fallbackSrc="/backup.png" name="Ada Lovelace" src="/broken.png" />);
    const image = document.querySelector('img');
    expect(image).toHaveAttribute('src', '/broken.png');
    fireEvent.error(image as HTMLImageElement);
    expect(document.querySelector('img')).toHaveAttribute('src', '/backup.png');
    fireEvent.error(document.querySelector('img') as HTMLImageElement);
    expect(document.querySelector('img')).toBeNull();
    expect(screen.getByRole('img', { name: 'Ada Lovelace' }).textContent).toBe('AL');
  });

  it('href 渲染链接，_blank 自动补 rel；onClick 渲染按钮', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const { rerender } = render(
      <Avatar href="/people/ada" name="Ada" target="_blank" />,
    );
    // 首字母是可见文字，按 WCAG 2.5.3 并入可访问名（"A, Ada"）。
    const link = screen.getByRole('link', { name: /^A, Ada$/ });
    expect(link).toHaveAttribute('href', '/people/ada');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');

    rerender(<Avatar name="Ada" onClick={onClick} />);
    const button = screen.getByRole('button', { name: /^A, Ada$/ });
    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('状态点 label 并入头像名，形状与尺寸反射到 data 属性', () => {
    render(
      <Avatar
        name="Ada"
        shape="rounded"
        size="4xl"
        status={<AvatarStatusDot label="Online" variant="success" />}
      />,
    );
    const avatar = screen.getByRole('img', { name: 'Ada, Online' });
    expect(avatar).toHaveAttribute('data-shape', 'rounded');
    expect(avatar).toHaveAttribute('data-size', '4xl');
    expect(avatar).toHaveClass('k:size-avatar-4xl');
    const dot = document.querySelector('[data-slot="avatar-status-dot"]') as HTMLElement;
    expect(dot).toHaveAttribute('data-variant', 'success');
    // 4xl 的状态点必须有实际尺寸类，而不是只靠 12×12 包装器。
    expect(dot).toHaveClass('k:size-5');
    expect(avatar).not.toHaveClass('k:overflow-hidden');
    expect(avatar.querySelector('[data-slot="avatar-media"]')).toHaveClass('k:overflow-hidden');
  });

  it('状态点独立使用时有自己的 role="img"、名字与默认尺寸', () => {
    render(<AvatarStatusDot label="Offline" variant="neutral" />);
    const dot = screen.getByRole('img', { name: 'Offline' });
    expect(dot).toHaveClass('kynthos-avatar-status-dot', 'k:size-2.5');
  });

  it('tooltip=false 时不包裹 Tooltip，根节点仍是原元素', () => {
    render(<Avatar name="Ada" tooltip={false} />);
    expect(screen.getByRole('img', { name: 'Ada' })).toHaveClass('kynthos-avatar');
  });
});
