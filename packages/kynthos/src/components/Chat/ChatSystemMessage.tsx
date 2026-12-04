import * as React from 'react';
import { cn } from '../../lib/cn';
import { Divider } from '../Divider/Divider';
import { isRenderable } from './isRenderable';

// 居中系统消息：日期分隔、加入/离开、状态通知。不是发送者内容，
// 没有头像、气泡与对齐；divider 变体用 Divider 做带标签的分隔线。
// tone 是 Kynthos 扩展（astryx 只有 default/divider 两个 variant），
// 用现有语义文字角色表达 info/warning/error，不引入新色值。

export type ChatSystemMessageVariant = 'default' | 'divider';
export type ChatSystemMessageTone = 'info' | 'warning' | 'error';

export interface ChatSystemMessageProps extends React.ComponentProps<'div'> {
  children: React.ReactNode;
  /** @default 'default' */
  variant?: ChatSystemMessageVariant;
  /** 可选的前置图标；divider 变体不渲染它。 */
  icon?: React.ReactNode;
  /** 语义语气（Kynthos 扩展）。 */
  tone?: ChatSystemMessageTone;
}

const toneClasses: Record<ChatSystemMessageTone, string> = {
  info: 'k:text-accent-ink',
  warning: 'k:text-warning-ink',
  error: 'k:text-danger-ink',
};

function ChatSystemMessage({
  children,
  variant = 'default',
  icon,
  tone,
  className,
  ...rest
}: ChatSystemMessageProps) {
  const toneClass = tone != null ? toneClasses[tone] : undefined;

  if (variant === 'divider') {
    return (
      <div
        className={cn('kynthos-chat-system-message k:w-full', toneClass, className)}
        data-slot="chat-system-message"
        data-tone={tone}
        data-variant="divider"
        {...rest}
      >
        {/* Divider 默认把标签压成 ink-3；把语气色传给它，标签才跟着 tone 走。 */}
        <Divider className={toneClass} label={children} />
      </div>
    );
  }

  return (
    <div
      className={cn(
        'kynthos-chat-system-message k:flex k:items-center k:justify-center k:gap-2 k:py-1 k:text-center k:text-xs k:leading-relaxed',
        tone == null && 'k:text-ink-2',
        toneClass,
        className,
      )}
      data-slot="chat-system-message"
      data-tone={tone}
      data-variant="default"
      {...rest}
    >
      <span className="k:inline-flex k:items-center k:gap-1.5">
        {isRenderable(icon) ? (
          <span className="k:inline-flex k:shrink-0" aria-hidden="true">
            {icon}
          </span>
        ) : null}
        {children}
      </span>
    </div>
  );
}

export { ChatSystemMessage };
