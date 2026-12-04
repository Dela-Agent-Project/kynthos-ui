import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { HoverCard } from './HoverCard';

function getCard(): HTMLElement {
  const card = document.querySelector<HTMLElement>('[data-slot="hover-card-content"]');
  if (!card) {
    throw new Error('hover card content is not mounted');
  }
  return card;
}

describe('HoverCard', () => {
  it('悬停打开卡片内容，并带稳定类名、data-slot 与默认方位', async () => {
    render(
      <HoverCard openDelay={0} content={<span>Profile preview</span>}>
        <a href="#mira-chen">Mira Chen</a>
      </HoverCard>,
    );

    await userEvent.hover(screen.getByRole('link', { name: 'Mira Chen' }));

    expect(await screen.findByText('Profile preview')).toBeInTheDocument();
    const card = getCard();
    expect(card).toHaveClass('kynthos-hover-card');
    expect(card).toHaveAttribute('data-slot', 'hover-card-content');
    expect(card).toHaveAttribute('data-side', 'bottom');
    expect(card).toHaveAttribute('data-align', 'start');
  });

  it('openDelay/closeDelay 为 0 时，mouseEnter 打开、mouseLeave 关闭', async () => {
    render(
      <HoverCard openDelay={0} closeDelay={0} content={<span>Profile preview</span>}>
        <a href="#mira-chen">Mira Chen</a>
      </HoverCard>,
    );

    const trigger = screen.getByRole('link', { name: 'Mira Chen' });
    expect(screen.queryByText('Profile preview')).not.toBeInTheDocument();

    await userEvent.hover(trigger);
    expect(await screen.findByText('Profile preview')).toBeInTheDocument();

    await userEvent.unhover(trigger);
    await waitFor(() => expect(screen.queryByText('Profile preview')).not.toBeInTheDocument());
  });

  it('Esc 关闭已打开的卡片', async () => {
    render(
      <HoverCard openDelay={0} content={<span>Profile preview</span>}>
        <a href="#mira-chen">Mira Chen</a>
      </HoverCard>,
    );

    await userEvent.hover(screen.getByRole('link', { name: 'Mira Chen' }));
    await screen.findByText('Profile preview');

    await userEvent.keyboard('{Escape}');

    await waitFor(() => expect(screen.queryByText('Profile preview')).not.toBeInTheDocument());
  });

  it('受控 open 生效：true 无需悬停即显示，false 隐藏', async () => {
    const { rerender } = render(
      <HoverCard open content={<span>Profile preview</span>}>
        <a href="#mira-chen">Mira Chen</a>
      </HoverCard>,
    );

    expect(await screen.findByText('Profile preview')).toBeInTheDocument();

    rerender(
      <HoverCard open={false} content={<span>Profile preview</span>}>
        <a href="#mira-chen">Mira Chen</a>
      </HoverCard>,
    );

    await waitFor(() => expect(screen.queryByText('Profile preview')).not.toBeInTheDocument());
  });
});
