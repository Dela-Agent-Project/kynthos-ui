import { Info } from 'lucide-react';
import * as React from 'react';
import { Popover as PopoverPrimitive } from 'radix-ui';
import { cn } from '../../lib/cn';

// InfoTip：一个「i」按钮，悬停或键盘聚焦预览说明，点击/点按/Enter/Space
// 把说明钉住，直到 Escape、再次按压、按到外面或焦点离开。
//
// 语义取舍（学 astryx InfoTip 的 toggletip 模式）：
// - 触发器是真正的原生 button，名字来自 label（默认 "More information"）；
// - 钉住时按钮写 aria-expanded="true"，并用 aria-describedby 指向说明文本；
// - 说明面 role="tooltip"，只放短文本，不放可交互控件（需要链接请用 Popover）；
// - 悬停与聚焦打开只是预览，不改变钉住状态；指针离开或失焦即关闭。
//
// 内部用 Radix Popover 的锚点与外部按压/Escape 处理，但不使用它的 Trigger，
// 这样点击语义完全由本组件掌握（悬停预览不会被误当成钉住）。

type InfoTipSize = 'xsm' | 'sm' | 'md' | 'lg';

const iconSizeClasses: Record<InfoTipSize, string> = {
  xsm: 'k:size-3',
  sm: 'k:size-4',
  md: 'k:size-5',
  lg: 'k:size-6',
};

const buttonSizeClasses: Record<InfoTipSize, string> = {
  xsm: 'k:size-control-2xs',
  sm: 'k:size-control-xs',
  md: 'k:size-control-sm',
  lg: 'k:size-control-md',
};

type InfoTipProps = {
  /** 说明内容。保持一句话或少量纯文本。 */
  content: React.ReactNode;
  /** 触发按钮的可访问名，默认 "More information"。 */
  label?: string;
  /** 图标与按钮尺寸档，默认 sm（16px 图标）。 */
  size?: InfoTipSize;
  /** 说明面的首选方位；空间不足时自动翻转。 */
  side?: 'top' | 'right' | 'bottom' | 'left';
  className?: string;
};

function InfoTip({ content, label = 'More information', size = 'sm', side = 'top', className }: InfoTipProps) {
  const contentId = React.useId();
  const [open, setOpen] = React.useState(false);
  const [isPinned, setIsPinned] = React.useState(false);
  const openTimerRef = React.useRef<number | null>(null);
  const closeTimerRef = React.useRef<number | null>(null);

  function clearTimers() {
    if (openTimerRef.current != null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (closeTimerRef.current != null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }

  React.useEffect(() => () => clearTimers(), []);

  function scheduleOpen(delay: number) {
    clearTimers();
    openTimerRef.current = window.setTimeout(() => {
      setOpen(true);
      openTimerRef.current = null;
    }, delay);
  }

  function scheduleClose(delay: number) {
    // 指针离开只关预览；钉住状态要等到 Escape、再次按压、点外面或焦点离开。
    if (isPinned) return;
    clearTimers();
    closeTimerRef.current = window.setTimeout(() => {
      setOpen(false);
      closeTimerRef.current = null;
    }, delay);
  }

  function closeNow() {
    clearTimers();
    setIsPinned(false);
    setOpen(false);
  }

  return (
    <PopoverPrimitive.Root
      open={open}
      onOpenChange={(next) => {
        // Radix 只在 Escape 与外部按压时报告 false；悬停与聚焦由下方计时器负责。
        if (!next) closeNow();
      }}
    >
      <PopoverPrimitive.Anchor asChild>
        <button
          aria-describedby={open ? contentId : undefined}
          aria-expanded={isPinned}
          aria-label={label}
          className={cn(
            'kynthos-info-tip k:relative k:inline-flex k:shrink-0 k:items-center k:justify-center k:rounded-full k:text-ink-3 k:transition-colors k:duration-fast k:ease-out-strong k:hover:bg-hover k:hover:text-ink k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:motion-reduce:transition-none',
            buttonSizeClasses[size],
            className,
          )}
          data-slot="info-tip-trigger"
          type="button"
          onBlur={closeNow}
          onClick={() => {
            setIsPinned((previous) => {
              const next = !previous;
              if (next) {
                clearTimers();
                setOpen(true);
              } else {
                setOpen(false);
              }
              return next;
            });
          }}
          onFocus={() => scheduleOpen(100)}
          onPointerEnter={() => scheduleOpen(300)}
          onPointerLeave={() => scheduleClose(150)}
        >
          <Info aria-hidden="true" className={iconSizeClasses[size]} />
          {/* 触屏命中区：视觉按钮保持原尺寸，coarse 指针下用绝对定位的
              透明层把可点区域向外扩 4px（xsm 20→28、sm 24→32），
              复用 Checkbox/RadioGroup 的 hit-area 做法。 */}
          <span
            aria-hidden="true"
            data-slot="info-tip-hit-area"
            className="k:hidden k:pointer-coarse:block k:pointer-coarse:absolute k:pointer-coarse:-inset-1"
          />
        </button>
      </PopoverPrimitive.Anchor>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          align="center"
          className="kynthos-info-tip-content k:z-overlay k:max-w-64 k:rounded-chip k:bg-tooltip k:px-2 k:py-1 k:text-xs k:leading-relaxed k:text-tooltip-fg k:shadow-tooltip k:outline-none"
          collisionPadding={8}
          data-slot="info-tip-content"
          id={contentId}
          role="tooltip"
          side={side}
          sideOffset={6}
          onOpenAutoFocus={(event) => event.preventDefault()}
          onPointerEnter={() => clearTimers()}
          onPointerLeave={() => scheduleClose(150)}
        >
          {content}
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}

export { InfoTip };
export type { InfoTipProps, InfoTipSize };
