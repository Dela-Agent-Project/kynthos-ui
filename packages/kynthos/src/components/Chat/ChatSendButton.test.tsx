import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ChatSendButton } from './ChatSendButton';

describe('ChatSendButton', () => {
  it('根元素报自己的 data-slot、稳定 class 与状态，不被内层 Button 覆盖', () => {
    const { container } = render(<ChatSendButton isDisabled={false} onSend={() => {}} />);
    const root = container.querySelector('[data-slot="chat-send-button"]') as HTMLElement;
    expect(root).not.toBeNull();
    expect(root.tagName).toBe('SPAN');
    expect(root).toHaveClass('kynthos-chat-send-button');
    expect(root).toHaveAttribute('data-state', 'send');

    const button = screen.getByRole('button', { name: 'Send message' });
    expect(button).toHaveAttribute('data-slot', 'button');
    expect(root).toContainElement(button);
  });

  it('停止态切到 stop 状态并改用停止图标的名字', async () => {
    const onStop = vi.fn();
    const { container } = render(<ChatSendButton isStopShown onStop={onStop} />);
    const root = container.querySelector('[data-slot="chat-send-button"]') as HTMLElement;
    expect(root).toHaveAttribute('data-state', 'stop');

    const button = screen.getByRole('button', { name: 'Stop generating' });
    expect(button).not.toBeDisabled();
    await userEvent.click(button);
    expect(onStop).toHaveBeenCalledTimes(1);
  });

  it('无上下文且未显式启用时发送按钮禁用，但停止动作仍可用', () => {
    const { rerender } = render(<ChatSendButton />);
    expect(screen.getByRole('button', { name: 'Send message' })).toBeDisabled();

    rerender(<ChatSendButton isStopShown onStop={() => {}} />);
    expect(screen.getByRole('button', { name: 'Stop generating' })).not.toBeDisabled();
  });
});
