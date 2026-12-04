import { X } from 'lucide-react';
import { createContext, useContext, useRef } from 'react';
import type * as React from 'react';
import { Dialog as DialogPrimitive } from 'radix-ui';
import { cn } from '../../lib/cn';

// 一个模态任务：Radix 负责整个焦点生命周期——打开后焦点进入内容、
// Tab 与 Shift+Tab 留在内容内、Esc 关闭、关闭后焦点回到触发元素。
// 受控命名沿用 Radix（open/onOpenChange），不额外造 variant/size。
// 稳定类名 + data-slot 是主题覆盖钩子（AGENTS.md 第 5 节）。
//
// 结构：Portal → Overlay（z-scrim）→ 定位层（z-overlay，pointer-events-none）
// → Radix Content（pointer-events-auto）。定位层不吃指针事件，点在内容之外的
// 指针事件才会落到 Overlay 上，Radix 才能判定「点在外面」并请求关闭。

// 触屏打开对话框时不要自动把焦点交给第一个输入框：软键盘会立刻弹出并
// 遮住底部操作。粗指针设备把焦点放在内容容器（tabIndex=-1）上；桌面保持
// 原来的“聚焦第一个可聚焦元素”行为。
function isCoarsePointer(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(pointer: coarse)').matches;
}

// 关闭按钮的统一规格（全库唯一一套）：40×40 命中区、control 圆角、
// size-4 的 X 图标、默认可访问名 "Close"（可用 closeLabel 覆盖）。
// 组件之间不互相 import，所以这段类名在每个浮层组件里各存一份，改动要同步。
const closeButtonClasses =
  'k:inline-flex k:size-control-lg k:shrink-0 k:items-center k:justify-center k:rounded-control k:bg-surface k:text-ink-2 k:transition k:duration-base k:ease-out-strong k:hover:bg-hover k:hover:text-ink k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:motion-reduce:transition-none';

// Root 的 modal 决定 Content 该不该写 aria-modal：非模态对话框不锁背景、
// 不困住焦点，写 aria-modal="true" 会骗读屏说“外面都不可用”。
const DialogModalContext = createContext(true);

type DialogProps = React.ComponentProps<typeof DialogPrimitive.Root>;

function Dialog({ modal = true, ...props }: DialogProps) {
  return (
    <DialogModalContext.Provider value={modal}>
      <DialogPrimitive.Root modal={modal} {...props} />
    </DialogModalContext.Provider>
  );
}

const DialogTrigger = DialogPrimitive.Trigger;

type DialogCloseProps = React.ComponentProps<typeof DialogPrimitive.Close>;

function DialogClose(props: DialogCloseProps) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />;
}

type DialogTitleProps = React.ComponentProps<typeof DialogPrimitive.Title>;

function DialogTitle({ className, ...props }: DialogTitleProps) {
  return (
    <DialogPrimitive.Title
      className={cn('k:text-lg k:font-medium k:pr-8', className)}
      data-slot="dialog-title"
      {...props}
    />
  );
}

type DialogDescriptionProps = React.ComponentProps<typeof DialogPrimitive.Description>;

function DialogDescription({ className, ...props }: DialogDescriptionProps) {
  return (
    <DialogPrimitive.Description
      className={cn('k:text-sm k:text-ink-2', className)}
      data-slot="dialog-description"
      {...props}
    />
  );
}

// asChild 会与内置关闭按钮争抢唯一子元素，所以不向调用方开放。
// hasCloseButton 供确认型对话框关掉右上角的 X：AlertDialog 只保留取消与确认
// 两个出口，避免出现第三个没有语义的关闭方式。
type DialogContentProps = Omit<
  React.ComponentProps<typeof DialogPrimitive.Content>,
  'asChild'
> & {
  hasCloseButton?: boolean;
  /** 内置关闭按钮的可访问名，默认 "Close"（与全库关闭按钮同一规格）。 */
  closeLabel?: string;
};

function DialogContent({
  className,
  children,
  hasCloseButton = true,
  closeLabel = 'Close',
  onOpenAutoFocus,
  onCloseAutoFocus,
  ...props
}: DialogContentProps) {
  // 没有 DialogTrigger 的受控对话框（AlertDialog、CommandPalette）关闭后 Radix
  // 没有可还焦的触发器；打开瞬间记下当时的焦点，关闭时还回同一个元素。
  // 有触发器时记录的就是触发器，行为与 Radix 默认一致。
  const openerRef = useRef<HTMLElement | null>(null);
  const isModal = useContext(DialogModalContext);

  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay
        className="k:fixed k:inset-0 k:z-scrim k:bg-scrim"
        data-slot="dialog-overlay"
      />
      <div className="k:pointer-events-none k:fixed k:inset-0 k:z-overlay k:grid k:place-items-center k:p-4">
        <DialogPrimitive.Content
          aria-modal={isModal ? 'true' : undefined}
          className={cn(
            'kynthos-dialog-content k:pointer-events-auto k:relative k:max-h-full k:w-full k:max-w-lg k:rounded-window k:border k:border-line k:bg-surface k:p-6 k:text-ink k:shadow-overlay k:outline-none',
            hasCloseButton
              ? 'k:flex k:flex-col k:overflow-hidden'
              : 'k:overflow-y-auto',
            className,
          )}
          data-slot="dialog-content"
          tabIndex={-1}
          onOpenAutoFocus={(event) => {
            const active = document.activeElement;
            if (active instanceof HTMLElement && active !== document.body) {
              openerRef.current = active;
            }
            onOpenAutoFocus?.(event);
            if (!event.defaultPrevented && isCoarsePointer()) {
              event.preventDefault();
              if (event.currentTarget instanceof HTMLElement) {
                event.currentTarget.focus();
              }
            }
          }}
          onCloseAutoFocus={(event) => {
            onCloseAutoFocus?.(event);
            if (!event.defaultPrevented && openerRef.current?.isConnected) {
              event.preventDefault();
              openerRef.current.focus();
              openerRef.current = null;
            }
          }}
          {...props}
        >
          {hasCloseButton ? (
            <>
              {/* 关闭按钮放在滚动容器之外：长内容滚动时按钮留在面板右上角。 */}
              <div
                data-slot="dialog-scroll"
                className="k:min-h-0 k:flex-1 k:overflow-y-auto"
              >
                {children}
              </div>
              <DialogClose
                aria-label={closeLabel}
                className={cn(
                  'kynthos-dialog-close k:absolute k:right-2 k:top-2',
                  closeButtonClasses,
                )}
              >
                <X className="k:size-4" aria-hidden="true" />
              </DialogClose>
            </>
          ) : (
            children
          )}
        </DialogPrimitive.Content>
      </div>
    </DialogPrimitive.Portal>
  );
}

// 标题区：把 DialogTitle 与 DialogDescription 摆成同一组竖排文字，
// 与 DrawerHeader / Sheet 的标题排版对齐。自身不带语义，只负责间距。
type DialogHeaderProps = React.ComponentProps<'div'>;

function DialogHeader({ className, ...props }: DialogHeaderProps) {
  return (
    <div
      className={cn('kynthos-dialog-header k:flex k:min-w-0 k:flex-col k:gap-2', className)}
      data-slot="dialog-header"
      {...props}
    />
  );
}

export {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogClose,
};
export type {
  DialogContentProps,
  DialogCloseProps,
  DialogHeaderProps,
  DialogProps,
  DialogTitleProps,
  DialogDescriptionProps,
};
