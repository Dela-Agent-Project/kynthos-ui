import { Tooltip as TooltipPrimitive } from 'radix-ui';
import * as React from 'react';
import { cn } from '../../lib/cn';

// Tooltip 只承载「补充说明」：触发元素的可访问名必须由消费方自己提供（纯图标
// 按钮用 aria-label），浮层内容不能是理解页面或完成任务的唯一信息来源。
// 行为取舍（学 astryx Tooltip 的判据，落到 Radix 的内建策略）：
// - 悬停延迟 delay 毫秒打开，键盘焦点延后 100ms 打开；Esc 关闭；失焦关闭；
// - 指针可以从触发元素移到浮层上而不关闭（Radix 的 grace area）；
// - 触屏默认不打开（touchTrigger="auto" 沿用 Radix 的行为）；"tap" 让点按
//   也打开，"none" 明确永不打开；
// - focusTrigger="auto" 只在有悬停能力的设备上用焦点打开，"always" 总是打开，
//   "never" 永不；
// - hideDelay 让指针离开后的关闭延后（在 grace area 之外再留一段时间），
//   Esc、失焦、点按与点击仍然立即关闭；
// - 键盘聚焦可能让浏览器把触发元素滚进视口；Radix 会在滚动时立刻关闭已挂载的
//   提示，导致“刚打开就消失”。因此聚焦打开统一延后 100ms，等滚动落定再挂载浮层；
// - 打开期间 Radix 把触发元素的 aria-describedby 指向浮层，关闭即移除。

type TooltipFocusTrigger = 'auto' | 'always' | 'never';
type TooltipTouchTrigger = 'auto' | 'tap' | 'none';

interface TooltipProps {
  /** 提示内容。保持一句话或少量非交互内容，不放按钮和链接。 */
  content: React.ReactNode;
  /** 触发元素：单个可聚焦元素，并且自带可访问名。 */
  children: React.ReactElement;
  /** 首选方位；空间不足时 Radix 自动翻转。 */
  side?: 'top' | 'right' | 'bottom' | 'left';
  /** 沿方位轴的对齐；空间不足时同样会翻转。 */
  align?: 'start' | 'center' | 'end';
  /** 浮层与触发元素的间距，单位 px。 */
  sideOffset?: number;
  /** 悬停多少毫秒后打开；键盘焦点延后 100ms（先等聚焦滚动落定）。 */
  delay?: number;
  /** 指针离开后延迟多少毫秒再关闭，默认 0（立即关闭）。 */
  hideDelay?: number;
  /** 焦点是否打开：always 总是（默认，沿用既有行为），auto 只在有悬停能力的设备上打开，never 永不。 */
  focusTrigger?: TooltipFocusTrigger;
  /** 触屏点按：auto 沿用 Radix（不打开），tap 点按打开，none 永不打开。 */
  touchTrigger?: TooltipTouchTrigger;
  /** 在触发元素上加虚线下划线，提示“这里还有说明”。 */
  hasHoverIndication?: boolean;
  /** 开关：false 时不挂载 Provider / Root / Portal，触发元素原样渲染。 */
  isEnabled?: boolean;
  /** 受控打开状态；提供时由消费方负责在 onOpenChange 里更新。 */
  open?: boolean;
  /** 打开状态变化回调（悬停、焦点、Esc、外部按压都会报告）。 */
  onOpenChange?: (open: boolean) => void;
}

function deviceHasHover(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return true;
  return window.matchMedia('(hover: hover)').matches;
}

function Tooltip({
  content,
  children,
  side = 'top',
  align = 'center',
  sideOffset = 6,
  delay = 300,
  hideDelay = 0,
  focusTrigger = 'always',
  touchTrigger = 'auto',
  hasHoverIndication = false,
  isEnabled = true,
  open: openProp,
  onOpenChange,
}: TooltipProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(false);
  const focusOriginRef = React.useRef(false);
  const focusTimerRef = React.useRef<number | null>(null);
  const hideTimerRef = React.useRef<number | null>(null);
  // Esc/失焦/点按/点击要求立即关闭；只有指针离开才走 hideDelay。
  const immediateCloseRef = React.useRef(false);
  // 触摸点按打开后，浏览器还会补发 pointerleave / click，Radix 的 Trigger
  // 在 click 上会立刻请求关闭，表现为提示只闪一下。这个标记在整段触摸序列
  // 内吞掉关闭请求；下一次 pointerdown、Escape 或失焦会清掉它，真正的
  // 「点外部 / 按 Esc / 失焦」仍然关闭。
  const suppressTapCloseRef = React.useRef(false);
  const open = openProp ?? uncontrolledOpen;
  // 只保留一个开关：isEnabled=false 时触发元素原样渲染，不挂载任何 Radix 节点。
  const isDisabled = !isEnabled;

  const cancelPendingFocusOpen = React.useCallback(() => {
    if (focusTimerRef.current !== null) {
      window.clearTimeout(focusTimerRef.current);
      focusTimerRef.current = null;
    }
  }, []);

  const cancelPendingHide = React.useCallback(() => {
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  }, []);

  React.useEffect(() => {
    return () => {
      cancelPendingFocusOpen();
      cancelPendingHide();
    };
  }, [cancelPendingFocusOpen, cancelPendingHide]);
  React.useEffect(() => {
    if (isDisabled) {
      cancelPendingFocusOpen();
      cancelPendingHide();
      suppressTapCloseRef.current = false;
    }
  }, [isDisabled, cancelPendingFocusOpen, cancelPendingHide]);

  // 打开期间监听下一段真实交互：新的 pointerdown 或 Escape 说明用户的
  // 关闭意图已经离开当前触摸序列，清掉吞关闭标记。
  React.useEffect(() => {
    if (!open) return;
    const clearTapGuard = () => {
      suppressTapCloseRef.current = false;
    };
    const handleWindowKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') clearTapGuard();
    };
    // 挂在 window 的捕获阶段：先于 Radix DismissableLayer 的 document
    // 监听清掉豁免，点外部/Escape 的关闭请求不会被误吞。
    window.addEventListener('pointerdown', clearTapGuard, true);
    window.addEventListener('keydown', handleWindowKeyDown, true);
    return () => {
      window.removeEventListener('pointerdown', clearTapGuard, true);
      window.removeEventListener('keydown', handleWindowKeyDown, true);
    };
  }, [open]);

  const handleOpenChange = (next: boolean) => {
    cancelPendingFocusOpen();
    if (!next && suppressTapCloseRef.current) {
      return;
    }
    if (!next) {
      focusOriginRef.current = false;
      const immediate = immediateCloseRef.current;
      immediateCloseRef.current = false;
      const commitClose = () => {
        setUncontrolledOpen(false);
        onOpenChange?.(false);
      };
      if (hideDelay > 0 && !immediate) {
        cancelPendingHide();
        hideTimerRef.current = window.setTimeout(() => {
          hideTimerRef.current = null;
          commitClose();
        }, hideDelay);
        return;
      }
      cancelPendingHide();
      commitClose();
      return;
    }
    cancelPendingHide();
    if (open) return;
    immediateCloseRef.current = false;

    const commitOpen = () => {
      focusTimerRef.current = null;
      setUncontrolledOpen(true);
      onOpenChange?.(true);
    };

    if (focusOriginRef.current) {
      if (focusTrigger === 'never') {
        focusOriginRef.current = false;
        return;
      }
      if (focusTrigger === 'auto' && !deviceHasHover()) {
        focusOriginRef.current = false;
        return;
      }
      // 等聚焦引发的滚动结束，再挂载内容；否则 Radix 的滚动监听会立刻关闭它。
      focusTimerRef.current = window.setTimeout(commitOpen, 100);
    } else {
      commitOpen();
    }
  };

  if (isDisabled) {
    return <>{children}</>;
  }

  const trigger =
    hasHoverIndication && React.isValidElement(children)
      ? React.cloneElement(children as React.ReactElement<{ className?: string }>, {
          className: cn(
            (children.props as { className?: string }).className,
            'kynthos-tooltip-trigger-hint k:underline k:decoration-dashed k:underline-offset-2',
          ),
        })
      : children;

  return (
    <TooltipPrimitive.Provider delayDuration={delay}>
      <TooltipPrimitive.Root open={open} onOpenChange={handleOpenChange}>
        <TooltipPrimitive.Trigger
          asChild
          onFocus={() => {
            focusOriginRef.current = true;
          }}
          onBlur={() => {
            suppressTapCloseRef.current = false;
            focusOriginRef.current = false;
            immediateCloseRef.current = true;
            cancelPendingFocusOpen();
          }}
          onPointerDown={() => {
            // 新的指针序列：上一段点按的关闭豁免到此结束。
            suppressTapCloseRef.current = false;
            focusOriginRef.current = false;
            immediateCloseRef.current = true;
            cancelPendingFocusOpen();
          }}
          onPointerUp={(event) => {
            if (event.pointerType !== 'touch' || touchTrigger !== 'tap') return;
            // 先立起豁免再打开；紧随其后的 pointerleave / click 会被忽略。
            suppressTapCloseRef.current = true;
            immediateCloseRef.current = false;
            focusOriginRef.current = false;
            cancelPendingFocusOpen();
            cancelPendingHide();
            setUncontrolledOpen(true);
            onOpenChange?.(true);
          }}
          onClick={() => {
            focusOriginRef.current = false;
            immediateCloseRef.current = true;
            cancelPendingFocusOpen();
          }}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              suppressTapCloseRef.current = false;
              immediateCloseRef.current = true;
              cancelPendingFocusOpen();
            }
          }}
          onPointerLeave={() => {
            // 指针离开由 Radix 的 grace area 判定；这里不清 immediate 标记，
            // 让关闭走 hideDelay 的延迟路径。
            immediateCloseRef.current = false;
          }}
        >
          {trigger}
        </TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal>
          <TooltipPrimitive.Content
            side={side}
            align={align}
            sideOffset={sideOffset}
            collisionPadding={8}
            className="kynthos-tooltip k:z-overlay k:rounded-chip k:bg-tooltip k:px-2 k:py-1 k:text-xs k:text-tooltip-fg k:shadow-tooltip"
            data-slot="tooltip-content"
          >
            {content}
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  );
}

export { Tooltip };
export type { TooltipFocusTrigger, TooltipProps, TooltipTouchTrigger };
