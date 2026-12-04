import { ChevronDown } from 'lucide-react';
import * as React from 'react';
import { cn } from '../../lib/cn';
import { Button } from '../Button/Button';

// 滚动到底部按钮：可见时淡入；提供 label 时展开成带文字的胶囊。
// 可见性由 ChatLayout 的滚动状态驱动；调用方也可以单独使用。

interface ChatLayoutScrollButtonProps
  extends Omit<React.ComponentProps<'div'>, 'onClick' | 'children'> {
  /** 是否可见。 */
  isVisible: boolean;
  /** 可选标签，展开按钮（例如 "New messages"）。 */
  label?: string;
  /** 点击：通常滚动到底部并清掉新消息提示。 */
  onClick: () => void;
}

function ChatLayoutScrollButton({
  isVisible,
  label,
  onClick,
  className,
  ...rest
}: ChatLayoutScrollButtonProps) {
  const accessibleName = label ?? 'Scroll to bottom';
  return (
    <div
      className={cn('k:flex k:justify-center k:pb-2', className)}
      data-slot="chat-layout-scroll-button"
      data-visible={isVisible || undefined}
      {...rest}
    >
      <div
        className={cn(
          'kynthos-chat-layout-scroll-button k:flex k:overflow-hidden k:rounded-full k:bg-surface k:shadow-card k:transition k:duration-base k:ease-out-strong k:motion-reduce:transition-none',
          // 不可见时只做视觉隐藏：保留 DOM 占位（避免编写器上下跳动）与
          // inert/aria-hidden 语义，同时彻底挡住点击。
          isVisible
            ? 'k:opacity-100'
            : 'k:pointer-events-none k:opacity-0',
        )}
        data-visible={isVisible || undefined}
        inert={!isVisible}
        aria-hidden={!isVisible}
      >
        {label ? (
          <Button
            className="k:gap-1 k:rounded-full"
            onClick={onClick}
            size="sm"
            title={accessibleName}
            variant="ghost"
          >
            <ChevronDown aria-hidden="true" className="k:size-4" />
            <span className="k:whitespace-nowrap">{label}</span>
          </Button>
        ) : (
          <Button
            aria-label={accessibleName}
            className="k:rounded-full"
            onClick={onClick}
            size="icon-sm"
            title={accessibleName}
            variant="ghost"
          >
            <ChevronDown aria-hidden="true" className="k:size-4" />
          </Button>
        )}
      </div>
    </div>
  );
}

export { ChatLayoutScrollButton };
export type { ChatLayoutScrollButtonProps };
