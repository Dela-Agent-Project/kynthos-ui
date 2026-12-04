import { Check, CheckCheck, CircleAlert, Clock } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import * as React from 'react';
import { cn } from '../../lib/cn';
import { useChatMessageContext } from './ChatContext';
import { isRenderable } from './isRenderable';

// 可组合的消息元数据行：时间戳 · 页脚 · 发送状态。用户消息方向反转；
// 三个槽都为空时不渲染任何东西。

export type ChatMessageStatus = 'sending' | 'sent' | 'delivered' | 'read' | 'error';

const statusConfig: Record<ChatMessageStatus, { icon: LucideIcon; label: string }> = {
  sending: { icon: Clock, label: 'Sending' },
  sent: { icon: Check, label: 'Sent' },
  delivered: { icon: CheckCheck, label: 'Delivered' },
  read: { icon: CheckCheck, label: 'Read' },
  error: { icon: CircleAlert, label: 'Failed' },
};

export interface ChatMessageMetadataProps extends React.ComponentProps<'div'> {
  /** 时间戳内容：字符串或 Timestamp 组件。 */
  timestamp?: React.ReactNode;
  /** 页脚内容：模型信息、反应按钮、复制按钮。 */
  footer?: React.ReactNode;
  /** 发送状态。 */
  status?: ChatMessageStatus;
}

function ChatMessageMetadata({
  timestamp,
  footer,
  status,
  className,
  ...rest
}: ChatMessageMetadataProps) {
  const messageContext = useChatMessageContext();
  const isUser = messageContext?.sender === 'user';
  const config = status != null ? statusConfig[status] : null;

  const hasTimestamp = isRenderable(timestamp);
  const hasFooter = isRenderable(footer);
  if (!hasTimestamp && !hasFooter && config == null) return null;

  const StatusIcon = config?.icon;

  return (
    <div
      className={cn(
        'kynthos-chat-message-metadata k:mt-1 k:flex k:flex-wrap k:items-center k:gap-1 k:text-xs k:text-ink-3',
        isUser ? 'k:flex-row-reverse' : 'k:flex-row',
        className,
      )}
      data-slot="chat-message-metadata"
      {...rest}
    >
      {hasTimestamp ? <span>{timestamp}</span> : null}
      {hasTimestamp && (hasFooter || config != null) ? <Separator /> : null}
      {hasFooter ? <span className="k:inline-flex k:items-center k:gap-1">{footer}</span> : null}
      {hasFooter && config != null ? <Separator /> : null}
      {config != null && StatusIcon != null ? (
        <span
          className={cn(
            'k:inline-flex k:items-center k:gap-1',
            status === 'error' && 'k:text-danger-ink',
            status === 'sending' && 'k:animate-pulse k:motion-reduce:animate-none',
          )}
          data-status={status}
          title={config.label}
        >
          <StatusIcon aria-hidden="true" className="k:size-3.5" />
          {/* 通用 span 上的 aria-label 不保证形成可访问名，还会盖掉可见文案；
              读法改由 sr-only 文案承担，可见文案从无障碍树里让位。 */}
          <span className="k:sr-only">{`Message ${config.label.toLowerCase()}`}</span>
          <span aria-hidden="true">{config.label}</span>
        </span>
      ) : null}
    </div>
  );
}

function Separator() {
  return (
    <span aria-hidden="true" className="k:text-ink-3">
      ·
    </span>
  );
}

export { ChatMessageMetadata };
