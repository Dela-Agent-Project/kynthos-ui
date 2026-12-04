import { ArrowUp, Square } from 'lucide-react';
import * as React from 'react';
import { cn } from '../../lib/cn';
import { Button } from '../Button/Button';
import { useChatComposerContext } from './ChatContext';

// 圆形发送/停止切换按钮。在 ChatComposer 内自动读取上下文；
// 所有上下文值都可以用 props 覆盖，便于独立使用。
// isDisabled 只作用于发送态：停止动作在发送中仍然可用。

export interface ChatSendButtonProps extends Omit<React.ComponentProps<'button'>, 'onClick'> {
  /** 显示停止按钮。默认读上下文。 */
  isStopShown?: boolean;
  /** 发送按钮禁用。默认读上下文的 !canSend。 */
  isDisabled?: boolean;
  /** 点击发送。默认读上下文的 onSubmit。 */
  onSend?: () => void;
  /** 点击停止。默认读上下文的 onStop。 */
  onStop?: () => void;
  /** 发送状态的自定义图标。 */
  sendIcon?: React.ReactNode;
  /** 停止状态的自定义图标。 */
  stopIcon?: React.ReactNode;
  /** @default 'md' */
  size?: 'sm' | 'md';
}

function ChatSendButton({
  isStopShown,
  isDisabled,
  onSend,
  onStop,
  sendIcon,
  stopIcon,
  size = 'md',
  className,
  ...rest
}: ChatSendButtonProps) {
  const context = useChatComposerContext();
  const resolvedStopShown = isStopShown ?? context?.isStopShown ?? false;
  const resolvedDisabled = isDisabled ?? !(context?.canSend ?? false);
  const resolvedOnStop = onStop ?? context?.onStop;
  const handleSend = onSend ?? (() => context?.onSubmit(context.value));

  const accessibleName = resolvedStopShown ? 'Stop generating' : 'Send message';

  // Button 会在展开 props 之后写死 data-slot="button"，直接传 data-slot 会被吞掉。
  // 包一层 span 作为本组件的根元素，槽位名、稳定 class 与状态都挂在这里；
  // Button 仍然是真正的按钮，保留原生 disabled / type 语义。
  return (
    <span
      className={cn('kynthos-chat-send-button k:inline-flex k:shrink-0', className)}
      data-slot="chat-send-button"
      data-state={resolvedStopShown ? 'stop' : 'send'}
    >
      <Button
        {...rest}
        aria-label={accessibleName}
        className="k:rounded-full"
        disabled={!resolvedStopShown && resolvedDisabled}
        onClick={resolvedStopShown ? resolvedOnStop : handleSend}
        size={size === 'sm' ? 'icon-sm' : 'icon-md'}
        title={accessibleName}
        variant={resolvedStopShown ? 'secondary' : 'primary'}
      >
        {resolvedStopShown ? (
          stopIcon ?? <Square aria-hidden="true" className="k:size-3.5 k:fill-current" />
        ) : (
          sendIcon ?? <ArrowUp aria-hidden="true" className="k:size-4" />
        )}
      </Button>
    </span>
  );
}

export { ChatSendButton };
