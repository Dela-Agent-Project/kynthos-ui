import { HoverCard as HoverCardPrimitive } from 'radix-ui';
import type * as React from 'react';
import { cn } from '../../lib/cn';

// HoverCard 是「预览卡」：悬停 openDelay 毫秒后打开，指针可以移进卡片继续阅读，
// 离开 closeDelay 毫秒后关闭；键盘焦点也能打开，Esc 关闭。
// 它不承担对话框职责：Radix 不提供 role、焦点陷阱，也不把卡片 id 关联到触发元素，
// 读屏用户未必会听到卡内内容。因此卡片只能放补充信息，不能放「必须操作才能完成」
// 的内容，姓名、状态等关键信息仍要出现在页面上。
//
// 高度上限统一走 Radix 暴露的可用高度变量（与 DropdownMenu / ContextMenu /
// Popover 同一套策略）：仓库禁止 Tailwind 任意值，所以用内联 style 传 CSS 变量。

const availableHeightStyle: React.CSSProperties = {
  maxHeight: 'var(--radix-hover-card-content-available-height)',
};
interface HoverCardProps {
  /** 预览内容。可以有按钮和链接，但都不是完成任务的唯一入口。 */
  content: React.ReactNode;
  /** 触发元素：单个、自带可访问名的元素，通常是链接或按钮。 */
  children: React.ReactElement;
  /** 首选方位；空间不足时 Radix 自动翻转。 */
  side?: 'top' | 'right' | 'bottom' | 'left';
  /** 沿方位轴的对齐；默认从起始边对齐，读起来更像正文的接续。 */
  align?: 'start' | 'center' | 'end';
  /** 浮层与触发元素的间距，单位 px。 */
  sideOffset?: number;
  /** 悬停多少毫秒后打开。 */
  openDelay?: number;
  /** 指针离开触发元素或卡片后，多少毫秒后关闭。 */
  closeDelay?: number;
  /** 受控打开状态；提供时由消费方负责在 onOpenChange 里更新。 */
  open?: boolean;
  /** 打开状态变化回调（悬停、焦点、Esc、外部按压都会报告）。 */
  onOpenChange?: (open: boolean) => void;
  /** 追加到卡片表面，用于调用方覆盖宽度与内边距。 */
  className?: string;
}

function HoverCard({
  content,
  children,
  side = 'bottom',
  align = 'start',
  sideOffset = 8,
  openDelay = 300,
  closeDelay = 150,
  open,
  onOpenChange,
  className,
}: HoverCardProps) {
  return (
    <HoverCardPrimitive.Root
      open={open}
      onOpenChange={onOpenChange}
      openDelay={openDelay}
      closeDelay={closeDelay}
    >
      <HoverCardPrimitive.Trigger asChild>{children}</HoverCardPrimitive.Trigger>
      <HoverCardPrimitive.Portal>
        <HoverCardPrimitive.Content
          side={side}
          align={align}
          sideOffset={sideOffset}
          collisionPadding={8}
          className={cn(
            'kynthos-hover-card k:z-overlay k:w-72 k:overflow-y-auto k:rounded-card k:border k:border-line k:bg-surface k:p-4 k:text-sm k:text-ink k:shadow-overlay',
            className,
          )}
          data-slot="hover-card-content"
          style={availableHeightStyle}
        >
          {content}
        </HoverCardPrimitive.Content>
      </HoverCardPrimitive.Portal>
    </HoverCardPrimitive.Root>
  );
}

export { HoverCard };
export type { HoverCardProps };
