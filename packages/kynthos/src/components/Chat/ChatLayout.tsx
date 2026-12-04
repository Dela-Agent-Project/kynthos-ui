import * as React from 'react';
import { cn } from '../../lib/cn';
import { ChatLayoutContext } from './ChatContext';
import { ChatLayoutScrollButton } from './ChatLayoutScrollButton';

// 完整聊天界面的布局外壳：消息区随页面流动，编写器固定在底部的毛玻璃底座上。
// 自身是滚动容器（默认），也可以把滚动交给外部 scrollRef。
//
// 滚动契约：根是 flex column；消息区 grow 1 / shrink 0，短内容填满、
// 长内容溢出根节点从而滚动；sticky 底座保持自然高度。
// 软件键盘的 viewport 适配不在 v1 范围（记入 PARITY 缺口）。

export type ChatLayoutDensity = 'compact' | 'balanced' | 'spacious';

export interface ChatLayoutProps extends React.ComponentProps<'div'> {
  /** 消息内容，通常是 ChatMessageList。 */
  children: React.ReactNode;
  /** 编写器元素，通常是 ChatComposer。 */
  composer: React.ReactNode;
  /** children 为空时居中展示的内容。 */
  emptyState?: React.ReactNode;
  /** 滚动到底部按钮；不传用默认实现，传 null 隐藏。 */
  scrollButton?: React.ReactNode | null;
  /** 外部滚动容器；提供时自动滚动与按钮以它为目标。 */
  scrollRef?: React.RefObject<HTMLElement | null>;
  /** @default 'balanced' */
  density?: ChatLayoutDensity;
}

// 三档密度必须两两不同：compact 铺满、balanced 限宽阅读、spacious 更窄更松。
const messageAreaDensity: Record<ChatLayoutDensity, string> = {
  compact: 'k:max-w-none k:px-0',
  balanced: 'k:max-w-5xl k:px-0',
  spacious: 'k:max-w-3xl k:px-4',
};

const blurHeight: Record<ChatLayoutDensity, string> = {
  compact: 'k:h-20',
  balanced: 'k:h-24',
  spacious: 'k:h-32',
};

const dockDensity: Record<ChatLayoutDensity, string> = {
  compact: 'k:px-2 k:pb-2',
  balanced: 'k:px-3 k:pb-3',
  spacious: 'k:px-4 k:pb-3',
};

const dockInnerDensity: Record<ChatLayoutDensity, string> = {
  compact: 'k:max-w-none',
  balanced: 'k:max-w-5xl',
  spacious: 'k:max-w-3xl',
};

function hasVisibleContent(children: React.ReactNode): boolean {
  if (children == null || children === false) return false;
  if (Array.isArray(children) && children.length === 0) return false;
  return true;
}

const BOTTOM_THRESHOLD = 32;

function ChatLayout({
  children,
  composer,
  emptyState,
  scrollButton,
  scrollRef,
  density = 'balanced',
  className,
  ...rest
}: ChatLayoutProps) {
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const scrollContainerRef = (scrollRef ?? rootRef) as React.RefObject<HTMLElement | null>;
  const isSelfScrolling = scrollRef == null;

  const [isScrolledUp, setIsScrolledUp] = React.useState(false);
  const [hasNewMessages, setHasNewMessages] = React.useState(false);
  const [contentElement, setContentElement] = React.useState<HTMLElement | null>(null);
  const isScrolledUpRef = React.useRef(false);
  isScrolledUpRef.current = isScrolledUp;

  const contentRef = React.useCallback((element: HTMLElement | null) => {
    setContentElement(element);
  }, []);

  const scrollToBottom = React.useCallback(() => {
    const container = scrollContainerRef.current;
    if (container != null) {
      container.scrollTop = container.scrollHeight;
    }
    setIsScrolledUp(false);
    setHasNewMessages(false);
  }, [scrollContainerRef]);

  const handleScroll = React.useCallback(() => {
    const container = scrollContainerRef.current;
    if (container == null) return;
    const distance = container.scrollHeight - container.scrollTop - container.clientHeight;
    const atBottom = distance <= BOTTOM_THRESHOLD;
    setIsScrolledUp(!atBottom);
    if (atBottom) setHasNewMessages(false);
  }, [scrollContainerRef]);

  React.useEffect(() => {
    const container = scrollContainerRef.current;
    if (container == null) return;
    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => container.removeEventListener('scroll', handleScroll);
  }, [scrollContainerRef, handleScroll]);

  // 首次挂载与内容尺寸变化：在底部就跟到底部，不在底部则标记新消息。
  React.useEffect(() => {
    scrollToBottom();
  }, [scrollToBottom]);

  React.useEffect(() => {
    if (contentElement == null || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      if (isScrolledUpRef.current) {
        setHasNewMessages(true);
      } else {
        scrollToBottom();
      }
    });
    observer.observe(contentElement);
    return () => observer.disconnect();
  }, [contentElement, scrollToBottom]);

  const layoutContextValue = React.useMemo(
    () => ({ scrollContainerRef, contentRef }),
    [scrollContainerRef, contentRef],
  );

  const showEmpty = !hasVisibleContent(children);

  const defaultScrollButton = (
    <ChatLayoutScrollButton
      isVisible={isScrolledUp || hasNewMessages}
      label={hasNewMessages ? 'New messages' : undefined}
      onClick={scrollToBottom}
    />
  );

  return (
    <ChatLayoutContext.Provider value={layoutContextValue}>
      <div
        className={cn(
          'kynthos-chat-layout k:relative k:flex k:h-full k:min-h-0 k:flex-1 k:flex-col',
          isSelfScrolling && 'k:overflow-y-auto k:overflow-x-hidden',
          className,
        )}
        data-density={density}
        data-slot="chat-layout"
        {...rest}
        ref={rootRef}
      >
        <div
          className={cn(
            'k:mx-auto k:flex k:w-full k:grow k:shrink-0 k:flex-col k:pb-6',
            messageAreaDensity[density],
          )}
          data-slot="chat-layout-messages"
        >
          {showEmpty && emptyState != null ? (
            <div className="k:flex k:min-h-48 k:flex-1 k:items-center k:justify-center">
              {emptyState}
            </div>
          ) : (
            children
          )}
        </div>

        <div
          className="k:pointer-events-none k:sticky k:bottom-0 k:z-10 k:flex k:shrink-0 k:flex-col k:isolate"
          data-slot="chat-layout-dock"
        >
          {scrollButton === undefined ? defaultScrollButton : scrollButton}
          <div
            aria-hidden="true"
            className={cn(
              'k:pointer-events-none k:absolute k:inset-x-0 k:bottom-0 k:-z-10 k:bg-surface k:opacity-80 k:backdrop-blur-md',
              blurHeight[density],
            )}
            style={{
              // 遮罩只取不透明度，用 token 而不是裸色值。
              maskImage: 'linear-gradient(to bottom, transparent, var(--kynthos-media) 40%)',
              WebkitMaskImage: 'linear-gradient(to bottom, transparent, var(--kynthos-media) 40%)',
            }}
          />
          <div
            className={cn('k:pointer-events-auto k:relative k:z-10', dockDensity[density])}
            data-slot="chat-layout-composer"
          >
            <div className={cn('k:mx-auto k:w-full', dockInnerDensity[density])}>{composer}</div>
          </div>
        </div>
      </div>
    </ChatLayoutContext.Provider>
  );
}

export { ChatLayout };
