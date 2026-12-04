import * as React from 'react';
import { cn } from '../../lib/cn';
import { type ChatDensity, useChatMessageContext } from './ChatContext';
import { isRenderable } from './isRenderable';

// 聊天气泡：从 ChatMessage 上下文读 sender 决定底色；ghost 变体保持
// 内边距用于对齐但没有可见边界。name 放第一个气泡、metadata 放最后一个。
// group 收紧同一发送者连续气泡的角落圆角。

export type ChatMessageBubbleVariant = 'filled' | 'ghost';
export type ChatMessageBubbleGroup = 'first' | 'middle' | 'last';

export interface ChatMessageBubbleProps extends React.ComponentProps<'div'> {
  children: React.ReactNode;
  /** @default 'filled' */
  variant?: ChatMessageBubbleVariant;
  /** 气泡上方的发送者名字，与气泡文字内边距对齐。 */
  name?: React.ReactNode;
  /** 气泡下方的元数据，与气泡文字内边距对齐。 */
  metadata?: React.ReactNode;
  /** 多气泡组中的位置：收紧发送者一侧的圆角。 */
  group?: ChatMessageBubbleGroup;
  /** 气泡宽度（数字 = px，字符串原样）；设置后替代默认 max(80%, 280px) 上限。 */
  width?: number | string;
}

const paddingByDensity: Record<ChatDensity, string> = {
  compact: 'k:px-4 k:py-3',
  balanced: 'k:px-4 k:py-3',
  spacious: 'k:px-5 k:py-4',
};

const slotPaddingByDensity: Record<ChatDensity, string> = {
  compact: 'k:px-4',
  balanced: 'k:px-4',
  spacious: 'k:px-5',
};

const assistantGroupCorners: Record<ChatMessageBubbleGroup, string> = {
  first: 'k:rounded-es-control',
  middle: 'k:rounded-ss-control k:rounded-es-control',
  last: 'k:rounded-ss-control',
};

const userGroupCorners: Record<ChatMessageBubbleGroup, string> = {
  first: 'k:rounded-ee-control',
  middle: 'k:rounded-se-control k:rounded-ee-control',
  last: 'k:rounded-se-control',
};

function ChatMessageBubble({
  children,
  variant = 'filled',
  name,
  metadata,
  group,
  width,
  className,
  style,
  ...rest
}: ChatMessageBubbleProps) {
  const messageContext = useChatMessageContext();
  const sender = messageContext?.sender ?? 'assistant';
  const density = messageContext?.density ?? 'balanced';
  const isUser = sender === 'user';
  const hasName = isRenderable(name);
  const hasMetadata = isRenderable(metadata);

  const groupCorners =
    group != null
      ? isUser
        ? userGroupCorners[group]
        : assistantGroupCorners[group]
      : undefined;

  const sizingStyle: React.CSSProperties | undefined =
    width == null ? undefined : { width, maxWidth: 'none' };

  return (
    <>
      {hasName ? (
        <div
          data-chat-name=""
          className={cn(
            'k:flex k:h-5 k:items-center k:text-xs k:font-semibold k:text-ink-2',
            slotPaddingByDensity[density],
            isUser && 'k:justify-end',
          )}
        >
          {name}
        </div>
      ) : null}
      <div
        className={cn(
          'kynthos-chat-message-bubble k:flex k:min-w-0 k:max-w-full k:flex-col k:rounded-card k:break-words k:text-sm k:leading-relaxed',
          variant === 'filled'
            ? isUser
              ? 'k:bg-accent-tint k:text-ink'
              : 'k:bg-inset k:text-ink'
            : 'k:bg-transparent k:text-ink',
          paddingByDensity[density],
          variant === 'ghost' && 'k:py-0',
          groupCorners,
          className,
        )}
        data-density={density}
        data-sender={sender}
        data-slot="chat-message-bubble"
        data-variant={variant}
        style={{
          maxWidth: width == null ? 'max(80%, 280px)' : 'none',
          ...sizingStyle,
          ...style,
        }}
        {...rest}
      >
        <div
          className="k:flex k:min-w-0 k:max-w-full k:flex-col"
          data-slot="chat-message-bubble-content"
        >
          {children}
        </div>
      </div>
      {hasMetadata ? (
        <div
          className={cn('k:mt-1', slotPaddingByDensity[density], isUser && 'k:text-end')}
          data-slot="chat-message-bubble-metadata"
        >
          {metadata}
        </div>
      ) : null}
    </>
  );
}

export { ChatMessageBubble };
