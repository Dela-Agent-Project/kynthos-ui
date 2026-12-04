import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ChatSystemMessage } from './ChatSystemMessage';

describe('ChatSystemMessage', () => {
  it('default 变体把语气色写在根上', () => {
    const { container } = render(<ChatSystemMessage tone="warning">Heads up</ChatSystemMessage>);
    const root = container.querySelector('[data-slot="chat-system-message"]') as HTMLElement;
    expect(root).toHaveAttribute('data-variant', 'default');
    expect(root).toHaveAttribute('data-tone', 'warning');
    expect(root).toHaveClass('k:text-warning-ink');
  });

  it('divider 变体的标签跟随语气色，不再被 Divider 压成 ink-3', () => {
    const { container } = render(
      <ChatSystemMessage tone="error" variant="divider">
        Connection lost
      </ChatSystemMessage>,
    );
    const root = container.querySelector('[data-slot="chat-system-message"]') as HTMLElement;
    expect(root).toHaveAttribute('data-variant', 'divider');

    const separator = screen.getByRole('separator');
    expect(separator).toHaveTextContent('Connection lost');
    expect(separator).toHaveClass('k:text-danger-ink');
    expect(separator).not.toHaveClass('k:text-ink-3');

    // 标签自身不再写死颜色，颜色由分隔线根元素继承。
    const label = Array.from(separator.querySelectorAll('span')).find(
      (node) => node.textContent === 'Connection lost',
    );
    expect(label).not.toHaveClass('k:text-ink-3');
  });

  it('没有语气时保持默认分隔线配色', () => {
    render(<ChatSystemMessage variant="divider">Today</ChatSystemMessage>);
    expect(screen.getByRole('separator')).toHaveClass('k:text-ink-3');
  });
});
