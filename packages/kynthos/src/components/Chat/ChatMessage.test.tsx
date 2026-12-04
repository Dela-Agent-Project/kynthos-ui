import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ChatMessage } from './ChatMessage';
import { ChatMessageBubble } from './ChatMessageBubble';
import { ChatMessageList } from './ChatMessageList';
import { ChatMessageMetadata } from './ChatMessageMetadata';
import { ChatSystemMessage } from './ChatSystemMessage';
import { ChatTokenizedText } from './ChatTokenizedText';

describe('ChatMessageList', () => {
  it('渲染 role=log、polite live region 与键盘焦点', () => {
    render(
      <ChatMessageList>
        <ChatMessage sender="assistant">
          <ChatMessageBubble>Hello</ChatMessageBubble>
        </ChatMessage>
      </ChatMessageList>,
    );
    const log = screen.getByRole('log');
    expect(log).toHaveAttribute('aria-live', 'polite');
    expect(log).toHaveAttribute('tabindex', '0');
    expect(log).toHaveAttribute('data-density', 'balanced');
  });

  it('流式输出时把 log 标记为 aria-busy', () => {
    render(
      <ChatMessageList isStreaming>
        <ChatMessage sender="assistant">
          <ChatMessageBubble>Streaming…</ChatMessageBubble>
        </ChatMessage>
      </ChatMessageList>,
    );
    expect(screen.getByRole('log')).toHaveAttribute('aria-busy', 'true');
  });

  it('没有消息时展示 emptyState', () => {
    render(
      <ChatMessageList emptyState={<p>Start a conversation</p>}>{null}</ChatMessageList>,
    );
    expect(screen.getByText('Start a conversation')).toBeInTheDocument();
  });
});

describe('ChatMessage', () => {
  it('assistant 消息有可访问名，名字存在时用 aria-labelledby', () => {
    render(
      <ChatMessage name="Navi" sender="assistant">
        <ChatMessageBubble>How can I help?</ChatMessageBubble>
      </ChatMessage>,
    );
    const article = screen.getByRole('article', { name: 'Navi' });
    expect(article).toHaveAttribute('data-sender', 'assistant');
    const nameId = article.getAttribute('aria-labelledby');
    expect(nameId).toBeTruthy();
    expect(document.getElementById(nameId ?? '')?.textContent).toBe('Navi');
  });

  it('user 消息反转对齐，system 消息不渲染头像与名字', () => {
    const { rerender } = render(
      <ChatMessage avatar={<span>Avatar</span>} sender="user">
        <ChatMessageBubble>Mine</ChatMessageBubble>
      </ChatMessage>,
    );
    expect(screen.getByText('Avatar')).toBeInTheDocument();
    const userArticle = screen.getByRole('article', { name: 'Message from user' });
    expect(userArticle.className).toContain('k:flex-row-reverse');

    rerender(
      <ChatMessage avatar={<span>Avatar</span>} name="Bot" sender="system">
        <ChatMessageBubble>Notice</ChatMessageBubble>
      </ChatMessage>,
    );
    expect(screen.queryByText('Avatar')).toBeNull();
    expect(screen.queryByText('Bot')).toBeNull();
    expect(screen.getByRole('article', { name: 'Message from system' })).toBeInTheDocument();
  });
});

describe('ChatMessageBubble', () => {
  it('filled 气泡带发送者与密度属性，用户底色与助手不同', () => {
    const { rerender } = render(
      <ChatMessage sender="user">
        <ChatMessageBubble>Hello</ChatMessageBubble>
      </ChatMessage>,
    );
    let bubble = screen.getByText('Hello').closest('[data-slot="chat-message-bubble"]');
    expect(bubble).toHaveAttribute('data-sender', 'user');
    expect(bubble).toHaveAttribute('data-variant', 'filled');
    expect(bubble?.className).toContain('k:bg-accent-tint');

    rerender(
      <ChatMessage sender="assistant">
        <ChatMessageBubble>Hello</ChatMessageBubble>
      </ChatMessage>,
    );
    bubble = screen.getByText('Hello').closest('[data-slot="chat-message-bubble"]');
    expect(bubble?.className).toContain('k:bg-inset');
  });

  it('ghost 变体透明且保留水平内边距；group 收紧发送者侧圆角', () => {
    render(
      <ChatMessage sender="assistant">
        <ChatMessageBubble group="middle" variant="ghost">
          Rich content
        </ChatMessageBubble>
      </ChatMessage>,
    );
    const bubble = screen.getByText('Rich content').closest('[data-slot="chat-message-bubble"]');
    expect(bubble?.className).toContain('k:bg-transparent');
    expect(bubble?.className).toContain('k:px-4');
    expect(bubble?.className).toContain('k:rounded-ss-control');
    expect(bubble?.className).toContain('k:rounded-es-control');
  });

  it('name 与 metadata 槽按气泡内边距对齐，并支持自定义宽度', () => {
    render(
      <ChatMessage sender="assistant">
        <ChatMessageBubble
          metadata={<span>2:30 PM</span>}
          name="Navi"
          width={420}
        >
          Body
        </ChatMessageBubble>
      </ChatMessage>,
    );
    expect(screen.getByText('Navi')).toHaveAttribute('data-chat-name');
    expect(screen.getByText('2:30 PM')).toBeInTheDocument();
    const bubble = screen.getByText('Body').closest('[data-slot="chat-message-bubble"]');
    expect((bubble as HTMLElement).style.width).toBe('420px');
    expect((bubble as HTMLElement).style.maxWidth).toBe('none');
  });
});

describe('ChatMessageMetadata', () => {
  it('依次渲染时间戳、页脚与发送状态', () => {
    render(
      <ChatMessage sender="user">
        <ChatMessageBubble>
          <ChatMessageMetadata footer="Gemini" status="read" timestamp="2:30 PM" />
        </ChatMessageBubble>
      </ChatMessage>,
    );
    expect(screen.getByText('2:30 PM')).toBeInTheDocument();
    expect(screen.getByText('Gemini')).toBeInTheDocument();
    // 读法由 sr-only 文案承担，可见文案保持 aria-hidden。
    const status = document.querySelector('[data-status="read"]') as HTMLElement;
    expect(status).toHaveTextContent('Message read');
    expect(status.querySelector('.k\\:sr-only')).toHaveTextContent('Message read');
  });

  it('三槽全空时不渲染', () => {
    const { container } = render(
      <ChatMessage sender="assistant">
        <ChatMessageBubble>
          <ChatMessageMetadata />
        </ChatMessageBubble>
      </ChatMessage>,
    );
    expect(container.querySelector('[data-slot="chat-message-metadata"]')).toBeNull();
  });
});

describe('ChatSystemMessage', () => {
  it('default 变体居中并支持 icon 与 tone', () => {
    render(
      <ChatSystemMessage icon={<span>i</span>} tone="warning">
        Connection lost
      </ChatSystemMessage>,
    );
    const message = screen.getByText('Connection lost').closest('[data-slot="chat-system-message"]');
    expect(message).toHaveAttribute('data-variant', 'default');
    expect(message).toHaveAttribute('data-tone', 'warning');
    expect(message?.className).toContain('k:text-warning-ink');
    expect(screen.getByText('i')).toBeInTheDocument();
  });

  it('divider 变体用带标签的分隔线', () => {
    render(<ChatSystemMessage variant="divider">Today</ChatSystemMessage>);
    const message = screen.getByText('Today').closest('[data-slot="chat-system-message"]');
    expect(message).toHaveAttribute('data-variant', 'divider');
    expect(screen.getByText('Today')).toBeInTheDocument();
  });
});

describe('ChatTokenizedText', () => {
  it('把令牌值替换为芯片，保留未匹配文本', () => {
    const { container } = render(
      <ChatTokenizedText
        tokens={[
          { value: '@ann', label: 'Ann', variant: 'accent' },
          { value: '@anna', label: 'Anna' },
        ]}
      >
        {'Ask @anna and @ann about the lab'}
      </ChatTokenizedText>,
    );
    expect(container.textContent).toContain('Ask');
    expect(container.textContent).toContain('about the lab');
    expect(container.textContent).not.toContain('@anna');
    expect(container.textContent).not.toContain('@ann ');
    const anna = screen.getByText('Anna');
    expect(anna).toHaveAttribute('data-token-value', '@anna');
    expect(screen.getByText('Ann')).toHaveAttribute('data-token-value', '@ann');
  });

  it('空令牌值忽略；没有令牌时原样输出', () => {
    render(
      <ChatTokenizedText tokens={[{ value: '', label: 'Empty' }]}>
        Plain text
      </ChatTokenizedText>,
    );
    expect(screen.getByText('Plain text')).toBeInTheDocument();
    expect(screen.queryByText('Empty')).toBeNull();
  });

  it('自定义令牌渲染调用方内容', () => {
    render(
      <ChatTokenizedText
        tokens={[{ value: '/summarize', render: () => <strong>Summarize</strong> }]}
      >
        {'Run /summarize now'}
      </ChatTokenizedText>,
    );
    expect(screen.getByText('Summarize').tagName).toBe('STRONG');
  });
});
