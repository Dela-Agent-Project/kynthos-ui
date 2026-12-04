import * as React from 'react';
import { cn } from '../../lib/cn';

// 单个令牌芯片：在输入之外渲染同一个 ChatComposerToken 定义。
// 结构化令牌渲染为带语义弱底的胶囊；自定义令牌交给调用方的 render。
// value 写进 data-token-value，方便主题与测试读取序列化值。

export type ChatTokenVariant = 'default' | 'accent' | 'success' | 'warning' | 'danger';

export interface ChatComposerTokenBadge {
  /** 序列化值；消息文本中按字面匹配。 */
  value: string;
  /** 可见标签，也是芯片的文字。 */
  label: string;
  /** @default 'default' */
  variant?: ChatTokenVariant;
  /** 可选前置图标，装饰性。 */
  icon?: React.ReactNode;
}

export interface ChatComposerTokenCustom {
  value: string;
  /** 完全自定义的渲染；组件只包一层携带 data-token-value 的 span。 */
  render: () => React.ReactNode;
}

export type ChatComposerToken = ChatComposerTokenBadge | ChatComposerTokenCustom;

const variantClasses: Record<ChatTokenVariant, string> = {
  default: 'k:bg-inset k:text-ink-2',
  accent: 'k:bg-accent-tint k:text-accent-ink',
  success: 'k:bg-success-tint k:text-success-ink',
  warning: 'k:bg-warning-tint k:text-warning-ink',
  danger: 'k:bg-danger-tint k:text-danger-ink',
};

export interface ChatComposerTokenElementProps extends React.ComponentProps<'span'> {
  token: ChatComposerToken;
}

function isCustomToken(token: ChatComposerToken): token is ChatComposerTokenCustom {
  return 'render' in token && typeof token.render === 'function';
}

function ChatComposerTokenElement({
  token,
  className,
  ...rest
}: ChatComposerTokenElementProps) {
  if (isCustomToken(token)) {
    return (
      <span
        className={cn('kynthos-chat-composer-token k:inline-flex k:align-middle', className)}
        data-slot="chat-composer-token"
        data-token-value={token.value}
        {...rest}
      >
        {token.render()}
      </span>
    );
  }

  const variant = token.variant ?? 'default';
  return (
    <span
      className={cn(
        'kynthos-chat-composer-token k:inline-flex k:items-center k:gap-1 k:rounded-chip k:px-1.5 k:text-xs k:font-medium k:align-middle',
        variantClasses[variant],
        className,
      )}
      data-slot="chat-composer-token"
      data-token-value={token.value}
      data-variant={variant}
      {...rest}
    >
      {token.icon != null ? (
        <span className="k:inline-flex k:shrink-0" aria-hidden="true">
          {token.icon}
        </span>
      ) : null}
      {token.label}
    </span>
  );
}

export { ChatComposerTokenElement };
