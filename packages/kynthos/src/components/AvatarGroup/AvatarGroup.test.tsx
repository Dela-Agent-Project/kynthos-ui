import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Avatar } from '../Avatar/Avatar';
import { AvatarGroup, AvatarGroupOverflow } from './AvatarGroup';

describe('AvatarGroup', () => {
  it('渲染 role="group"，size/shape 覆盖所有子头像', () => {
    render(
      <AvatarGroup label="Project members" shape="rounded" size="xl">
        <Avatar name="Ada Lovelace" />
        <Avatar name="Grace Hopper" />
      </AvatarGroup>,
    );

    const group = screen.getByRole('group', { name: 'Project members' });
    expect(group).toHaveClass('kynthos-avatar-group');
    const avatars = screen.getAllByRole('img');
    expect(avatars).toHaveLength(2);
    for (const avatar of avatars) {
      expect(avatar).toHaveAttribute('data-size', 'xl');
      expect(avatar).toHaveAttribute('data-shape', 'rounded');
    }
  });

  it('显式 size 覆盖组的尺寸', () => {
    render(
      <AvatarGroup size="lg">
        <Avatar name="Ada" size="sm" />
      </AvatarGroup>,
    );
    expect(screen.getByRole('img', { name: 'Ada' })).toHaveAttribute('data-size', 'sm');
  });

  it('溢出计数默认显示 +N 并提供可访问名', () => {
    render(
      <AvatarGroup size="md">
        <Avatar name="Ada" />
        <AvatarGroupOverflow count={3} />
      </AvatarGroup>,
    );
    const overflow = screen.getByRole('img', { name: '+3 more' });
    expect(overflow).toHaveTextContent('+3');
    expect(overflow).toHaveClass('kynthos-avatar-overflow');
    expect(overflow).toHaveAttribute('data-size', 'md');
  });

  it('溢出提供 onClick 时渲染按钮并报告点击', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <AvatarGroup>
        <AvatarGroupOverflow count={5} label="Show 5 more members" onClick={onClick} />
      </AvatarGroup>,
    );

    // 可见文字 +5 进入可访问名（WCAG 2.5.3）。
    const button = screen.getByRole('button', { name: 'Show 5 more members, +5' });
    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
