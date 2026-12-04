import { act, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ChatMessageList } from './ChatMessageList';

function installIntersectionObserver() {
  const original = globalThis.IntersectionObserver;
  let callback: ((entries: IntersectionObserverEntry[]) => void) | null = null;
  globalThis.IntersectionObserver = class {
    constructor(next: (entries: IntersectionObserverEntry[]) => void) {
      callback = next;
    }
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords(): IntersectionObserverEntry[] {
      return [];
    }
    root = null;
    rootMargin = '';
    thresholds: number[] = [];
  } as unknown as typeof IntersectionObserver;
  return {
    trigger: (isIntersecting = true) => {
      act(() => {
        callback?.([{ isIntersecting } as IntersectionObserverEntry]);
      });
    },
    restore: () => {
      globalThis.IntersectionObserver = original;
    },
  };
}

describe('ChatMessageList', () => {
  it('是 log 容器，空态时渲染 emptyState', () => {
    render(<ChatMessageList emptyState={<p>Say hello</p>}>{null}</ChatMessageList>);
    const log = screen.getByRole('log');
    expect(log).toHaveAttribute('data-slot', 'chat-message-list');
    expect(screen.getByText('Say hello')).toBeInTheDocument();
  });

  it('顶部哨兵反复可见时，同一次加载完成前不重复触发', async () => {
    const handle = installIntersectionObserver();
    let resolveLoad: () => void = () => {};
    const scrollToTopAction = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveLoad = resolve;
        }),
    );

    try {
      render(<ChatMessageList scrollToTopAction={scrollToTopAction}>messages</ChatMessageList>);

      handle.trigger();
      handle.trigger();
      handle.trigger();
      expect(scrollToTopAction).toHaveBeenCalledTimes(1);

      await act(async () => {
        resolveLoad();
      });

      // 加载结束后闸门重新打开，下一次可见才再拉一次。
      handle.trigger();
      expect(scrollToTopAction).toHaveBeenCalledTimes(2);
    } finally {
      handle.restore();
    }
  });

  it('哨兵不可见时不触发加载', () => {
    const handle = installIntersectionObserver();
    const scrollToTopAction = vi.fn(() => Promise.resolve());
    try {
      render(<ChatMessageList scrollToTopAction={scrollToTopAction}>messages</ChatMessageList>);
      handle.trigger(false);
      expect(scrollToTopAction).not.toHaveBeenCalled();
    } finally {
      handle.restore();
    }
  });
});
