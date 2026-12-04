import * as React from 'react';
import { cn } from '../../lib/cn';
import {
  ChatMessageContext,
  type ChatDensity,
  type ChatMessageSender,
  useChatListContext,
} from './ChatContext';
import { isRenderable } from './isRenderable';

// 发送者上下文包装器：按 sender 决定对齐、头像、名字与元数据槽。
// article 是独立的可访问单元；可见名字用 aria-labelledby 标注，
// 名字不渲染时退回 "Message from <sender>"。

export interface ChatMessageProps extends React.ComponentProps<'article'> {
  /** 谁发送：控制对齐与布局。 */
  sender: ChatMessageSender;
  /** 自由内容：气泡、工具调用、附件等。 */
  children: React.ReactNode;
  /** 消息旁的头像元素；system 不渲染。 */
  avatar?: React.ReactNode;
  /** 正文上方的发送者名称，并作为消息标签。 */
  name?: React.ReactNode;
  /** 正文下方的元数据。 */
  metadata?: React.ReactNode;
  /** @default 从列表上下文继承，缺省 balanced */
  density?: ChatDensity;
}

const rootAlignment: Record<ChatMessageSender, string> = {
  user: 'k:flex-row-reverse k:justify-start',
  assistant: 'k:flex-row k:justify-start',
  system: 'k:flex-row k:justify-center',
};

const columnAlignment: Record<ChatMessageSender, string> = {
  user: 'k:items-end',
  assistant: 'k:items-start',
  system: 'k:items-center',
};

const childrenGap: Record<ChatDensity, string> = {
  compact: 'k:gap-0.5',
  balanced: 'k:gap-1',
  spacious: 'k:gap-1.5',
};

const avatarGap: Record<ChatDensity, string> = {
  compact: 'k:gap-1.5',
  balanced: 'k:gap-2',
  spacious: 'k:gap-3',
};

function ChatMessage({
  sender,
  children,
  avatar,
  name,
  metadata,
  density: densityProp,
  className,
  ...rest
}: ChatMessageProps) {
  const listContext = useChatListContext();
  const density = densityProp ?? listContext?.density ?? 'balanced';
  const nameId = React.useId();
  const isSystem = sender === 'system';
  const hasAvatar = !isSystem && isRenderable(avatar);
  const hasName = !isSystem && isRenderable(name);
  const hasMetadata = !isSystem && isRenderable(metadata);

  const contextValue = React.useMemo(() => ({ sender, density }), [sender, density]);

  return (
    <ChatMessageContext.Provider value={contextValue}>
      <article
        aria-label={`Message from ${sender}`}
        aria-labelledby={hasName ? nameId : undefined}
        className={cn(
          'kynthos-chat-message k:flex k:max-w-full k:items-start',
          rootAlignment[sender],
          hasAvatar && avatarGap[density],
          className,
        )}
        data-density={density}
        data-sender={sender}
        data-slot="chat-message"
        {...rest}
      >
        {hasAvatar ? (
          <div className="k:mt-0.5 k:shrink-0" data-slot="chat-message-avatar">
            {avatar}
          </div>
        ) : null}

        <div
          className={cn('k:flex k:min-w-0 k:flex-1 k:flex-col', columnAlignment[sender])}
          data-slot="chat-message-content"
          style={isSystem ? { maxWidth: '90%' } : undefined}
        >
          {hasName ? (
            <div
              id={nameId}
              className="k:mb-1 k:text-xs k:font-semibold k:text-ink-2"
              data-slot="chat-message-name"
            >
              {name}
            </div>
          ) : null}

          <div
            className={cn('k:flex k:w-full k:min-w-0 k:flex-col', columnAlignment[sender], childrenGap[density])}
            data-slot="chat-message-body"
          >
            {children}
          </div>

          {hasMetadata ? (
            <div className="k:flex k:w-full k:flex-col" data-slot="chat-message-metadata">
              {metadata}
            </div>
          ) : null}
        </div>
      </article>
    </ChatMessageContext.Provider>
  );
}

export { ChatMessage };
