import { X } from 'lucide-react';
import { Popover as PopoverPrimitive } from 'radix-ui';
import type * as React from 'react';
import { cn } from '../../lib/cn';

// 复合部件：内容通常是筛选面板或短表单，所以按 Trigger / Content / Close 拆开，
// 由消费方用 asChild + Button 组装触发与关闭按钮。
// 行为（打开时焦点进入第一个可聚焦元素、Esc 与点外部关闭、关闭后焦点回 trigger）
// 全部沿用 Radix，这里只负责表面样式与默认几何。
// 本批次不加动画：浮层立即出现与消失，prefers-reduced-motion 无需降级。

type PopoverProps = React.ComponentProps<typeof PopoverPrimitive.Root>;

function Popover(props: PopoverProps) {
  return <PopoverPrimitive.Root {...props} />;
}

type PopoverTriggerProps = React.ComponentProps<typeof PopoverPrimitive.Trigger>;

function PopoverTrigger(props: PopoverTriggerProps) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />;
}

// 面板深度（对齐 astryx Popover 的公开面）：
// - label 作为 aria-label；role 默认仍是 Radix 的 dialog；
// - width（数字按像素）与 padding 档位；
// - hasCloseButton 在右上角渲染 PopoverClose（X 图标，可改可访问名）；
// - hasAutoFocus / hasLightDismiss / hasEscapeDismiss 分别关闭自动聚焦、
//   外部点击关闭与 Esc 关闭；
// - anchorRef 走 Radix 的虚拟锚点，用于浮层挂在兄弟节点上的场景；
// - isEnabled=false 时不渲染面板（触发器仍在，但不会打开）。
// 未做：isModal（Radix Popover 本身不锁滚动）、presentation 的 bottom-sheet
// 切换与富内容排版槽。

// 关闭按钮的统一规格（全库唯一一套）：40×40 命中区、control 圆角、
// size-4 的 X 图标、默认可访问名 "Close"（可用 closeLabel 覆盖）。
// 组件之间不互相 import，所以这段类名在每个浮层组件里各存一份，改动要同步。
const closeButtonClasses =
  'k:inline-flex k:size-control-lg k:shrink-0 k:items-center k:justify-center k:rounded-control k:bg-surface k:text-ink-2 k:transition k:duration-base k:ease-out-strong k:hover:bg-hover k:hover:text-ink k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:motion-reduce:transition-none';

// 高度上限统一走 Radix 暴露的可用高度变量：由浮层定位空间决定，内容超出时
// 在面板内部的滚动区里滚动，面板不会顶出视口。仓库禁止 Tailwind 任意值，
// 所以写成内联 style 传 CSS 变量；调用方的 style 仍可覆盖这个默认上限。
const availableHeightStyle: React.CSSProperties = {
  maxHeight: 'var(--radix-popover-content-available-height)',
};

type PopoverPadding = 0 | 0.5 | 1 | 1.5 | 2 | 2.5 | 3 | 3.5 | 4 | 5 | 6 | 8;

type PopoverContentProps = React.ComponentProps<typeof PopoverPrimitive.Content> & {
  label?: string;
  width?: number | string;
  padding?: PopoverPadding;
  hasCloseButton?: boolean;
  /** 内置关闭按钮的可访问名，默认 "Close"（与全库关闭按钮同一规格）。 */
  closeLabel?: string;
  hasAutoFocus?: boolean;
  hasLightDismiss?: boolean;
  hasEscapeDismiss?: boolean;
  isEnabled?: boolean;
  anchorRef?: React.RefObject<HTMLElement | null>;
};

const paddingClasses: Record<PopoverPadding, string> = {
  0: 'k:p-0',
  0.5: 'k:p-0.5',
  1: 'k:p-1',
  1.5: 'k:p-1.5',
  2: 'k:p-2',
  2.5: 'k:p-2.5',
  3: 'k:p-3',
  3.5: 'k:p-3.5',
  4: 'k:p-4',
  5: 'k:p-5',
  6: 'k:p-6',
  8: 'k:p-8',
};

function PopoverContent({
  className,
  side = 'bottom',
  align = 'start',
  sideOffset = 8,
  collisionPadding = 8,
  label,
  width,
  padding = 4,
  hasCloseButton = false,
  closeLabel = 'Close',
  hasAutoFocus = true,
  hasLightDismiss = true,
  hasEscapeDismiss = true,
  isEnabled = true,
  anchorRef,
  children,
  style,
  onOpenAutoFocus,
  onInteractOutside,
  onEscapeKeyDown,
  ...props
}: PopoverContentProps) {
  if (!isEnabled) return null;
  const contentStyle: React.CSSProperties = {
    ...availableHeightStyle,
    ...style,
    ...(width == null
      ? null
      : { width: typeof width === 'number' ? `${width}px` : width }),
  };
  return (
    <>
      {/* 虚拟锚点在 Portal 之外：Portal 要求恰好一个子元素，混入锚点节点会
          破坏 Radix 的 Slot。anchorRef 为空时连节点都不渲染。 */}
      {anchorRef != null ? <PopoverPrimitive.Anchor virtualRef={anchorRef} /> : null}
      <PopoverPrimitive.Portal>
        {/* Radix 固定 role="dialog"；可访问名由消费方通过 aria-label / aria-labelledby 提供。
            高度封顶在 Radix 给出的可用高度上，超出的内容在 popover-scroll 里滚动，
            右上角关闭按钮留在滚动区之外。 */}
        <PopoverPrimitive.Content
          data-slot="popover-content"
          side={side}
          align={align}
          sideOffset={sideOffset}
          collisionPadding={collisionPadding}
          aria-label={label}
          style={contentStyle}
          className={cn(
            'kynthos-popover k:z-overlay k:flex k:w-72 k:flex-col k:overflow-hidden k:rounded-card k:border k:border-line k:bg-surface k:text-ink k:shadow-overlay',
            paddingClasses[padding],
            hasCloseButton ? 'k:pe-12' : undefined,
            className,
          )}
          onOpenAutoFocus={(event) => {
            onOpenAutoFocus?.(event);
            if (!hasAutoFocus) event.preventDefault();
          }}
          onInteractOutside={(event) => {
            onInteractOutside?.(event);
            if (!hasLightDismiss) event.preventDefault();
          }}
          onEscapeKeyDown={(event) => {
            onEscapeKeyDown?.(event);
            if (!hasEscapeDismiss) event.preventDefault();
          }}
          {...props}
        >
          <div
            data-slot="popover-scroll"
            className="k:min-h-0 k:flex-1 k:overflow-y-auto"
          >
            {children}
          </div>
          {hasCloseButton ? (
            <PopoverPrimitive.Close
              aria-label={closeLabel}
              data-slot="popover-close-button"
              className={cn('kynthos-popover-close k:absolute k:right-2 k:top-2', closeButtonClasses)}
            >
              <X className="k:size-4" aria-hidden="true" />
            </PopoverPrimitive.Close>
          ) : null}
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </>
  );
}

type PopoverCloseProps = React.ComponentProps<typeof PopoverPrimitive.Close>;

function PopoverClose(props: PopoverCloseProps) {
  return <PopoverPrimitive.Close data-slot="popover-close" {...props} />;
}

type PopoverAnchorProps = React.ComponentProps<typeof PopoverPrimitive.Anchor>;

function PopoverAnchor(props: PopoverAnchorProps) {
  return <PopoverPrimitive.Anchor data-slot="popover-anchor" {...props} />;
}

export { Popover, PopoverAnchor, PopoverClose, PopoverContent, PopoverTrigger };
export type {
  PopoverAnchorProps,
  PopoverCloseProps,
  PopoverContentProps,
  PopoverPadding,
  PopoverProps,
  PopoverTriggerProps,
};
