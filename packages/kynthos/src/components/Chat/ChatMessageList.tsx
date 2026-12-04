import { Loader2 } from 'lucide-react';
import * as React from 'react';
import { cn } from '../../lib/cn';
import { ChatListContext, type ChatDensity, useChatLayoutContext } from './ChatContext';
import { isRenderable } from './isRenderable';

// 消息展示容器：role="log" + aria-live="polite"，密度上下文，
// 短列表用垫片贴底（align="bottom"），空态与顶部加载更早消息。
// 自动滚动与滚动按钮归 ChatLayout 所有；单独使用时本组件只是展示容器。

export type ChatMessageListGap = 0 | 0.5 | 1 | 1.5 | 2 | 3 | 4 | 5 | 6 | 8 | 10;

export interface ChatMessageListProps extends React.ComponentProps<'div'> {
  /** 消息元素，通常是 ChatMessage 或 ChatSystemMessage。 */
  children: React.ReactNode;
  /** 没有消息时展示的内容。 */
  emptyState?: React.ReactNode;
  /** 滚到顶部时触发的异步操作（加载更早消息）；挂起时顶部显示 spinner。 */
  scrollToTopAction?: () => Promise<void>;
  /** @default 'balanced' */
  density?: ChatDensity;
  /** 顶层消息行间距；不传跟随密度。 */
  gap?: ChatMessageListGap;
  /** 短列表的垂直对齐。@default 'bottom' */
  align?: 'top' | 'bottom';
  /** 助手消息正在流式输出；log 标记 aria-busy，避免逐 token 重复播报。 */
  isStreaming?: boolean;
}

const densityGap: Record<ChatDensity, string> = {
  compact: 'k:gap-2 k:py-2 k:px-3',
  balanced: 'k:gap-4 k:py-4 k:px-4',
  spacious: 'k:gap-6 k:py-6 k:px-6',
};

const gapClasses: Record<ChatMessageListGap, string> = {
  0: 'k:gap-0',
  0.5: 'k:gap-0.5',
  1: 'k:gap-1',
  1.5: 'k:gap-1.5',
  2: 'k:gap-2',
  3: 'k:gap-3',
  4: 'k:gap-4',
  5: 'k:gap-5',
  6: 'k:gap-6',
  8: 'k:gap-8',
  10: 'k:gap-10',
};

function ChatMessageList({
  children,
  emptyState,
  scrollToTopAction,
  density = 'balanced',
  gap,
  align = 'bottom',
  isStreaming = false,
  className,
  ...rest
}: ChatMessageListProps) {
  const layout = useChatLayoutContext();
  const sentinelRef = React.useRef<HTMLDivElement | null>(null);
  const innerRef = React.useRef<HTMLDivElement | null>(null);
  const isLoadingTopRef = React.useRef(false);
  const [isLoadingTop, startTransition] = React.useTransition();

  React.useEffect(() => {
    const contentRef = layout?.contentRef;
    if (contentRef == null || innerRef.current == null) return;
    contentRef(innerRef.current);
    return () => contentRef(null);
  }, [layout]);

  React.useEffect(() => {
    if (scrollToTopAction == null || sentinelRef.current == null) return;
    if (typeof IntersectionObserver === 'undefined') return;
    const root = layout?.scrollContainerRef.current ?? null;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        // 哨兵在加载期间通常仍留在视口里，observer 会反复回调；用 ref 做在途
        // 闸门，一次加载完成前不再触发第二次，避免重复拉取同一批更早消息。
        if (isLoadingTopRef.current) return;
        isLoadingTopRef.current = true;
        startTransition(async () => {
          try {
            await scrollToTopAction();
          } finally {
            isLoadingTopRef.current = false;
          }
        });
      },
      { root, threshold: 0 },
    );
    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [scrollToTopAction, layout]);

  const contextValue = React.useMemo(() => ({ density }), [density]);

  const hasChildren =
    children != null &&
    children !== false &&
    !(Array.isArray(children) && children.length === 0);

  return (
    <ChatListContext.Provider value={contextValue}>
      <div
        role="log"
        aria-live="polite"
        aria-busy={isStreaming || undefined}
        tabIndex={0}
        className={cn(
          'kynthos-chat-message-list k:flex k:min-h-0 k:flex-1 k:flex-col k:outline-none k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:-outline-offset-2 k:focus-visible:outline-accent',
          className,
        )}
        data-density={density}
        data-slot="chat-message-list"
        {...rest}
      >
        <div
          ref={innerRef}
          className={cn(
            'k:flex k:min-h-0 k:flex-1 k:flex-col',
            densityGap[density],
            gap != null && gapClasses[gap],
          )}
          data-slot="chat-message-list-inner"
        >
          {scrollToTopAction != null ? <div ref={sentinelRef} aria-hidden="true" /> : null}

          {isLoadingTop ? (
            <div className="k:flex k:justify-center k:py-3">
              <Loader2 aria-hidden="true" className="k:size-4 k:animate-spin k:text-ink-3" />
              <span className="k:sr-only" role="status">
                Loading earlier messages
              </span>
            </div>
          ) : null}

          {align === 'bottom' ? <div aria-hidden="true" className="k:flex-1" /> : null}

          {hasChildren ? (
            children
          ) : isRenderable(emptyState) ? (
            <div className="k:flex k:flex-1 k:items-center k:justify-center">{emptyState}</div>
          ) : null}
        </div>
      </div>
    </ChatListContext.Provider>
  );
}

export { ChatMessageList };
