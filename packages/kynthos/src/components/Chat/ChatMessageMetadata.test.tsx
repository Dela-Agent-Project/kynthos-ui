import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ChatMessageMetadata } from './ChatMessageMetadata';

describe('ChatMessageMetadata', () => {
  it('状态读法由 sr-only 文案承担，不再把 aria-label 挂在通用 span 上', () => {
    const { container } = render(<ChatMessageMetadata status="sent" timestamp="10:42" />);
    const status = container.querySelector('[data-status="sent"]') as HTMLElement;

    expect(status).not.toBeNull();
    // 通用 span 上的 aria-label 不保证形成可访问名，也不该盖掉可见文案。
    expect(status).not.toHaveAttribute('aria-label');
    expect(status).toHaveAttribute('title', 'Sent');
    expect(status).toHaveTextContent('Message sent');

    const srOnly = status.querySelector('.k\\:sr-only');
    expect(srOnly).toHaveTextContent('Message sent');
  });

  it('三个槽都为空时不渲染任何东西', () => {
    const { container } = render(<ChatMessageMetadata />);
    expect(container.querySelector('[data-slot="chat-message-metadata"]')).toBeNull();
  });

  it('时间戳与页脚之间用装饰性分隔符连接', () => {
    render(<ChatMessageMetadata footer={<span>model</span>} timestamp="10:42" />);
    const root = document.querySelector('[data-slot="chat-message-metadata"]') as HTMLElement;
    expect(screen.getByText('10:42')).toBeInTheDocument();
    expect(screen.getByText('model')).toBeInTheDocument();
    expect(root.querySelectorAll('span[aria-hidden="true"]').length).toBeGreaterThanOrEqual(1);
  });
});
