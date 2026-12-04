import { X } from 'lucide-react';
import { createContext, useContext } from 'react';
import type * as React from 'react';
import { Dialog as DialogPrimitive } from 'radix-ui';
import { cn } from '../../lib/cn';

// 底部 sheet：表面吸附在视口底边、水平居中，是移动端常见的任务面板。
// 行为全部沿用 Radix Dialog：打开后焦点进入内容、Tab 与 Shift+Tab 留在内容内、
// Esc 或点遮罩关闭、关闭后焦点回到触发元素。视觉词汇与 Dialog 同源，
// 只把几何换成底边吸附 + 顶部大圆角。
//
// 本组件不做进出场动画：打开与关闭即时完成，prefers-reduced-motion 下没有变化。
// 缺 SheetDescription 时 Radix 不写 aria-describedby（不留下悬空引用），
// 需要外部描述时由调用方给 SheetContent 传 aria-describedby。

// 触屏打开 sheet 时不要自动聚焦第一个输入框：软键盘会顶起内容并遮住
// 底部操作。粗指针设备把焦点放在内容容器（tabIndex=-1）；桌面不变。
function isCoarsePointer(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(pointer: coarse)').matches;
}

// 关闭按钮的统一规格（全库唯一一套）：40×40 命中区、control 圆角、
// size-4 的 X 图标、默认可访问名 "Close"（可用 closeLabel 覆盖）。
// 组件之间不互相 import，所以这段类名在每个浮层组件里各存一份，改动要同步。
const closeButtonClasses =
  'k:inline-flex k:size-control-lg k:shrink-0 k:items-center k:justify-center k:rounded-control k:bg-surface k:text-ink-2 k:transition k:duration-base k:ease-out-strong k:hover:bg-hover k:hover:text-ink k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:motion-reduce:transition-none';

// Root 的 modal 决定 Content 该不该写 aria-modal：非模态 sheet 不锁背景、
// 不困住焦点，写 aria-modal="true" 会骗读屏说“外面都不可用”。
const SheetModalContext = createContext(true);

type SheetProps = React.ComponentProps<typeof DialogPrimitive.Root>;

function Sheet({ modal = true, ...props }: SheetProps) {
  return (
    <SheetModalContext.Provider value={modal}>
      <DialogPrimitive.Root modal={modal} {...props} />
    </SheetModalContext.Provider>
  );
}

type SheetTriggerProps = React.ComponentProps<typeof DialogPrimitive.Trigger>;

function SheetTrigger(props: SheetTriggerProps) {
  return <DialogPrimitive.Trigger data-slot="sheet-trigger" {...props} />;
}

type SheetCloseProps = React.ComponentProps<typeof DialogPrimitive.Close>;

function SheetClose(props: SheetCloseProps) {
  return <DialogPrimitive.Close data-slot="sheet-close" {...props} />;
}

type SheetTitleProps = React.ComponentProps<typeof DialogPrimitive.Title>;

function SheetTitle({ className, ...props }: SheetTitleProps) {
  return (
    <DialogPrimitive.Title
      className={cn('k:text-lg k:font-medium k:pr-8', className)}
      data-slot="sheet-title"
      {...props}
    />
  );
}

type SheetDescriptionProps = React.ComponentProps<typeof DialogPrimitive.Description>;

function SheetDescription({ className, ...props }: SheetDescriptionProps) {
  return (
    <DialogPrimitive.Description
      className={cn('k:text-sm k:text-ink-2', className)}
      data-slot="sheet-description"
      {...props}
    />
  );
}

// asChild 会与内置关闭按钮争抢唯一子元素，所以不向调用方开放。
type SheetContentProps = Omit<
  React.ComponentProps<typeof DialogPrimitive.Content>,
  'asChild'
> & {
  /** 内置关闭按钮的可访问名，默认 "Close"（与全库关闭按钮同一规格）。 */
  closeLabel?: string;
};

function SheetContent({
  className,
  children,
  closeLabel = 'Close',
  onOpenAutoFocus,
  ...props
}: SheetContentProps) {
  const isModal = useContext(SheetModalContext);

  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay
        className="k:fixed k:inset-0 k:z-scrim k:bg-scrim"
        data-slot="sheet-overlay"
      />
      {/* 内容层自己固定在底边：375px 时全宽，桌面居中且不超过 max-w-xl；
          高度封顶在 100dvh，内容更长时在面板内部的滚动区里滚动，不会把表面
          推出视口，也让右上角的关闭按钮始终留在原位。 */}
      <DialogPrimitive.Content
        aria-modal={isModal ? 'true' : undefined}
        className={cn(
          'kynthos-sheet k:fixed k:inset-x-0 k:bottom-0 k:z-overlay k:mx-auto k:flex k:max-h-dvh k:w-full k:max-w-xl k:flex-col k:overflow-hidden k:rounded-t-window k:border k:border-line k:bg-surface k:p-6 k:text-ink k:shadow-overlay k:outline-none',
          className,
        )}
        data-slot="sheet-content"
        tabIndex={-1}
        onOpenAutoFocus={(event) => {
          onOpenAutoFocus?.(event);
          if (!event.defaultPrevented && isCoarsePointer()) {
            event.preventDefault();
            if (event.currentTarget instanceof HTMLElement) {
              event.currentTarget.focus();
            }
          }
        }}
        {...props}
      >
        <div
          data-slot="sheet-scroll"
          className="k:min-h-0 k:flex-1 k:overflow-y-auto"
        >
          {children}
        </div>
        <SheetClose
          aria-label={closeLabel}
          className={cn('kynthos-sheet-close k:absolute k:right-2 k:top-2', closeButtonClasses)}
        >
          <X className="k:size-4" aria-hidden="true" />
        </SheetClose>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export { Sheet, SheetTrigger, SheetClose, SheetContent, SheetTitle, SheetDescription };
export type {
  SheetCloseProps,
  SheetContentProps,
  SheetDescriptionProps,
  SheetProps,
  SheetTitleProps,
  SheetTriggerProps,
};
