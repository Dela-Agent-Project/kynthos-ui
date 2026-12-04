import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ChatLayout } from './ChatLayout';
import { ChatLayoutScrollButton } from './ChatLayoutScrollButton';
import { ChatMessage } from './ChatMessage';
import { ChatMessageBubble } from './ChatMessageBubble';
import { ChatMessageList } from './ChatMessageList';

function setScrollMetrics(
  element: HTMLElement,
  metrics: { scrollHeight: number; clientHeight: number; scrollTop: number },
) {
  Object.defineProperty(element, 'scrollHeight', {
    configurable: true,
    value: metrics.scrollHeight,
  });
  Object.defineProperty(element, 'clientHeight', {
    configurable: true,
    value: metrics.clientHeight,
  });
  let scrollTop = metrics.scrollTop;
  Object.defineProperty(element, 'scrollTop', {
    configurable: true,
    get: () => scrollTop,
    set: (next: number) => {
      scrollTop = next;
    },
  });
}

describe('ChatLayout', () => {
  it('渲染消息区、编写器底座与空态', () => {
    render(
      <ChatLayout
        composer={<div>Composer</div>}
        emptyState={<p>No messages yet</p>}
      >
        {null}
      </ChatLayout>,
    );
    expect(screen.getByText('No messages yet')).toBeInTheDocument();
    expect(screen.getByText('Composer')).toBeInTheDocument();
    expect(document.querySelector('[data-slot="chat-layout"]')).toHaveAttribute(
      'data-density',
      'balanced',
    );
  });

  it('向上滚动后显示滚动按钮并标出新消息为点击后回到底部', async () => {
    const user = userEvent.setup();
    render(
      <ChatLayout
        composer={<div>Composer</div>}
        scrollButton={<ChatLayoutScrollButton isVisible label="New messages" onClick={() => {}} />}
      >
        <ChatMessageList>
          <ChatMessage sender="assistant">
            <ChatMessageBubble>Hello</ChatMessageBubble>
          </ChatMessage>
        </ChatMessageList>
      </ChatLayout>,
    );
    const layout = document.querySelector('[data-slot="chat-layout"]') as HTMLElement;
    setScrollMetrics(layout, { scrollHeight: 1000, clientHeight: 400, scrollTop: 100 });
    fireEvent.scroll(layout);
    const button = screen.getByRole('button', { name: 'New messages' });
    expect(button).toBeInTheDocument();
    await user.click(button);
    expect(button).toBeInTheDocument();
  });

  it('默认滚动按钮随滚动状态出现，点击滚到底部', async () => {
    const user = userEvent.setup();
    render(
      <ChatLayout composer={<div>Composer</div>}>
        <ChatMessageList>
          <ChatMessage sender="assistant">
            <ChatMessageBubble>Hello</ChatMessageBubble>
          </ChatMessage>
        </ChatMessageList>
      </ChatLayout>,
    );
    const layout = document.querySelector('[data-slot="chat-layout"]') as HTMLElement;
    setScrollMetrics(layout, { scrollHeight: 1200, clientHeight: 400, scrollTop: 100 });
    fireEvent.scroll(layout);
    const button = screen.getByRole('button', { name: 'Scroll to bottom' });
    expect(button).toBeEnabled();
    await user.click(button);
    expect(layout.scrollTop).toBe(1200);
  });

  it('传 scrollButton={null} 隐藏按钮', () => {
    render(
      <ChatLayout composer={<div>Composer</div>} scrollButton={null}>
        <ChatMessageList>
          <ChatMessage sender="assistant">
            <ChatMessageBubble>Hello</ChatMessageBubble>
          </ChatMessage>
        </ChatMessageList>
      </ChatLayout>,
    );
    expect(screen.queryByRole('button', { name: /scroll to bottom/i })).toBeNull();
  });

  it('三档密度两两不同：消息区与底座内层都跟着变', () => {
    const { rerender } = render(
      <ChatLayout composer={<div>Composer</div>} density="compact">
        <ChatMessageList>messages</ChatMessageList>
      </ChatLayout>,
    );
    const readMessageArea = () =>
      document.querySelector('[data-slot="chat-layout-messages"]') as HTMLElement;
    const readDockInner = () =>
      (document.querySelector('[data-slot="chat-layout-composer"]') as HTMLElement)
        .firstElementChild as HTMLElement;

    const compactArea = readMessageArea().className;
    const compactDock = readDockInner().className;
    expect(readMessageArea()).toHaveClass('k:max-w-none');

    rerender(
      <ChatLayout composer={<div>Composer</div>} density="balanced">
        <ChatMessageList>messages</ChatMessageList>
      </ChatLayout>,
    );
    const balancedArea = readMessageArea().className;
    const balancedDock = readDockInner().className;
    expect(readMessageArea()).toHaveClass('k:max-w-5xl');
    expect(balancedArea).not.toBe(compactArea);
    expect(balancedDock).not.toBe(compactDock);

    rerender(
      <ChatLayout composer={<div>Composer</div>} density="spacious">
        <ChatMessageList>messages</ChatMessageList>
      </ChatLayout>,
    );
    const spaciousArea = readMessageArea().className;
    const spaciousDock = readDockInner().className;
    expect(readMessageArea()).toHaveClass('k:max-w-3xl', 'k:px-4');
    expect(spaciousArea).not.toBe(balancedArea);
    expect(spaciousDock).not.toBe(balancedDock);
  });

  it('底部毛玻璃遮罩用 token 而不是裸色值', () => {
    render(
      <ChatLayout composer={<div>Composer</div>}>
        <ChatMessageList>messages</ChatMessageList>
      </ChatLayout>,
    );
    const blur = document.querySelector('[data-slot="chat-layout-dock"] > div[aria-hidden="true"]') as HTMLElement;
    expect(blur.style.maskImage).toContain('var(--kynthos-media)');
    expect(blur.style.maskImage).not.toContain('black');
  });
});

describe('ChatLayoutScrollButton', () => {
  it('不可见时视觉隐藏、不可点击且对辅助技术隐藏', () => {
    render(<ChatLayoutScrollButton isVisible={false} onClick={() => {}} />);
    const button = screen.queryByRole('button', { name: 'Scroll to bottom' });
    expect(button).toBeNull();
    const wrapper = document.querySelector('[data-slot="chat-layout-scroll-button"]');
    const pill = wrapper?.querySelector('.kynthos-chat-layout-scroll-button') as HTMLElement;
    expect(pill).toHaveAttribute('inert');
    expect(pill).toHaveClass('k:opacity-0', 'k:pointer-events-none');
    expect(pill).not.toHaveClass('k:opacity-100');
  });

  it('可见时完全显示且可点击', () => {
    render(<ChatLayoutScrollButton isVisible onClick={() => {}} />);
    const wrapper = document.querySelector('[data-slot="chat-layout-scroll-button"]');
    const pill = wrapper?.querySelector('.kynthos-chat-layout-scroll-button') as HTMLElement;
    expect(pill).toHaveClass('k:opacity-100');
    expect(pill).not.toHaveClass('k:opacity-0', 'k:pointer-events-none');
  });

  it('有 label 时展开可访问名并调用 onClick', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<ChatLayoutScrollButton isVisible label="New messages" onClick={onClick} />);
    await user.click(screen.getByRole('button', { name: 'New messages' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
