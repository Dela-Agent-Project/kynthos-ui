import { X } from 'lucide-react';
import * as React from 'react';
import { Dialog as DialogPrimitive } from 'radix-ui';
import { cn } from '../../lib/cn';

// 侧向抽屉（Drawer）：表面吸附在视口的内联起点或终点边，占满整个高度，
// 与 Sheet（底边吸附）互补，用于详情、检查器与移动端导航宿主。
//
// 行为沿用 Radix Dialog：打开后焦点进入内容、Tab 在内容内循环、Esc 与遮罩
// 点击关闭、关闭后焦点回到触发元素；打开时 body 滚动锁定由 Overlay 承担。
// 不做进出场动画，reduced-motion 下没有差异。
//
// v1 未做（记录在 PARITY）：拖拽调宽、非模态（无遮罩）抽屉的焦点策略、
// 触摸下滑收起、RTL 下的 start/end 镜像（当前按 LTR 落到左右两边）。

// 触屏打开抽屉时不要自动聚焦第一个输入框（软键盘会顶起内容并遮住操作），
// 与 Dialog / Sheet 的粗指针策略保持一致。
function isCoarsePointer(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(pointer: coarse)').matches;
}

// 关闭按钮的统一规格（全库唯一一套）：40×40 命中区、control 圆角、
// size-4 的 X 图标、默认可访问名 "Close"（可用 closeLabel 覆盖）。
// 组件之间不互相 import，所以这段类名在每个浮层组件里各存一份，改动要同步。
const closeButtonClasses =
  'k:inline-flex k:size-control-lg k:shrink-0 k:items-center k:justify-center k:rounded-control k:bg-surface k:text-ink-2 k:transition k:duration-base k:ease-out-strong k:hover:bg-hover k:hover:text-ink k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:motion-reduce:transition-none';

// Root 的 modal 决定 Content 该不该写 aria-modal：非模态抽屉不锁背景、
// 不困住焦点，写 aria-modal="true" 会骗读屏说“外面都不可用”。
const DrawerModalContext = React.createContext(true);

type DrawerProps = React.ComponentProps<typeof DialogPrimitive.Root>;

function Drawer({ modal = true, ...props }: DrawerProps) {
  return (
    <DrawerModalContext.Provider value={modal}>
      <DialogPrimitive.Root modal={modal} {...props} />
    </DrawerModalContext.Provider>
  );
}

function DrawerTrigger(props: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="drawer-trigger" {...props} />;
}

function DrawerClose(props: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="drawer-close" {...props} />;
}

function DrawerTitle({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      className={cn('k:text-lg k:font-medium k:text-ink', className)}
      data-slot="drawer-title"
      {...props}
    />
  );
}

function DrawerDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      className={cn('k:text-sm k:text-ink-2', className)}
      data-slot="drawer-description"
      {...props}
    />
  );
}

// 标题行：标题 + 可选副标题 + 前后内容。关闭按钮由 DrawerContent 负责，
// header 预留右侧空间避免压住它。
type DrawerHeaderProps = React.ComponentProps<'header'> & {
  /** 标题文本；字符串同时用于渲染与读屏。 */
  title: React.ReactNode;
  /** 标题下方的说明。 */
  subtitle?: React.ReactNode;
  /** 标题前的图标或头像。 */
  startContent?: React.ReactNode;
  /** 标题行尾部内容（状态、徽标），位于关闭按钮左侧。 */
  endContent?: React.ReactNode;
};

function DrawerHeader({
  title,
  subtitle,
  startContent,
  endContent,
  className,
  ...props
}: DrawerHeaderProps) {
  return (
    <header
      className={cn(
        'kynthos-drawer-header k:flex k:min-w-0 k:flex-col k:gap-2 k:border-b k:border-line k:pb-3 k:pr-8',
        className,
      )}
      data-slot="drawer-header"
      {...props}
    >
      <div className="k:flex k:min-w-0 k:items-center k:gap-2">
        {startContent != null ? <div className="k:shrink-0">{startContent}</div> : null}
        <div className="k:min-w-0 k:flex-1">
          <DrawerTitle>{title}</DrawerTitle>
          {subtitle != null ? <DrawerDescription>{subtitle}</DrawerDescription> : null}
        </div>
        {endContent != null ? <div className="k:shrink-0">{endContent}</div> : null}
      </div>
    </header>
  );
}

type DrawerPadding = 'none' | 'sm' | 'md' | 'lg';

const paddingClasses: Record<DrawerPadding, string> = {
  none: 'k:p-0',
  sm: 'k:p-3',
  md: 'k:p-4',
  lg: 'k:p-6',
};

// asChild 会与内置关闭按钮争抢唯一子元素，所以不向调用方开放。
type DrawerContentProps = Omit<React.ComponentProps<typeof DialogPrimitive.Content>, 'asChild'> & {
  /** 从哪一边滑入：end 是 LTR 的右侧（检查器约定），start 是左侧。 */
  side?: 'start' | 'end';
  /** 桌面宽度；数字按像素。窄屏下保留 56px 的页面露出，避免全屏遮挡。 */
  width?: number | string;
  /** 内容内边距档，默认 lg（24px），与 Dialog/Sheet 一致。 */
  padding?: DrawerPadding;
  /** 是否绘制遮罩（同时承担滚动锁）。默认 true；false 时 Overlay 透明但仍拦截背景交互。 */
  hasScrim?: boolean;
  /** 是否显示右上角关闭按钮，默认 true；也可用 DrawerClose 自绘。 */
  hasCloseButton?: boolean;
  /** 关闭按钮的可访问名，默认 "Close"。 */
  closeLabel?: string;
  /**
   * 是否自带滚动区，默认 true。设为 false 时 children 直接落在面板里，
   * 由调用方自己提供唯一的滚动容器（MobileNav 就是这样避免两层滚动）。
   */
  hasScrollRegion?: boolean;
};

function DrawerContent({
  className,
  children,
  side = 'end',
  width = 400,
  padding = 'lg',
  hasScrim = true,
  hasCloseButton = true,
  closeLabel = 'Close',
  hasScrollRegion = true,
  style,
  ...props
}: DrawerContentProps) {
  const widthStyle =
    typeof width === 'number' ? `${width}px` : width;
  const isModal = React.useContext(DrawerModalContext);

  // 受控抽屉（没有 DrawerTrigger）时 Radix 没有可回焦的触发器，关闭后焦点会
  // 落到 body。打开时记录当时的焦点（opener），关闭时主动还回去；有触发器时
  // 两者是同一个元素，重复聚焦无副作用。
  const restoreFocusRef = React.useRef<HTMLElement | null>(null);

  return (
    <DialogPrimitive.Portal>
      {/* Overlay 始终渲染：Radix 的 RemoveScroll 挂在 Overlay 上，背景滚动锁与
          指针拦截都依赖这一层。hasScrim=false 只去掉遮罩底色，不改结构。 */}
      <DialogPrimitive.Overlay
        className={cn(
          'k:fixed k:inset-0 k:z-scrim',
          hasScrim && 'k:bg-scrim',
        )}
        data-scrim={hasScrim ? 'true' : 'false'}
        data-slot="drawer-overlay"
      />
      <DialogPrimitive.Content
        aria-modal={isModal ? 'true' : undefined}
        className={cn(
          'kynthos-drawer k:fixed k:inset-y-0 k:z-overlay k:flex k:flex-col k:border k:border-line k:bg-surface k:text-ink k:shadow-overlay k:outline-none',
          side === 'start' ? 'k:left-0 k:border-r' : 'k:right-0 k:border-l',
          paddingClasses[padding],
          className,
        )}
        data-side={side}
        data-slot="drawer-content"
        tabIndex={-1}
        style={{ width: widthStyle, maxWidth: 'calc(100vw - 3.5rem)', ...style }}
        {...props}
        onOpenAutoFocus={(event) => {
          const active = document.activeElement;
          if (active instanceof HTMLElement && active !== document.body) {
            restoreFocusRef.current = active;
          }
          props.onOpenAutoFocus?.(event);
          if (!event.defaultPrevented && isCoarsePointer()) {
            event.preventDefault();
            if (event.currentTarget instanceof HTMLElement) {
              event.currentTarget.focus();
            }
          }
        }}
        onCloseAutoFocus={(event) => {
          props.onCloseAutoFocus?.(event);
          // opener 已经从文档里移除时不接管：preventDefault 会连 Radix 自己的
          // 「回到触发器」一起取消，焦点就真的丢了。
          if (!event.defaultPrevented && restoreFocusRef.current?.isConnected) {
            event.preventDefault();
            restoreFocusRef.current.focus();
            restoreFocusRef.current = null;
          }
        }}
      >
        {hasScrollRegion ? (
          <div className="k:min-h-0 k:flex-1 k:overflow-y-auto" data-slot="drawer-scroll">
            {children}
          </div>
        ) : (
          children
        )}
        {hasCloseButton ? (
          <DrawerClose
            aria-label={closeLabel}
            className={cn(
              'kynthos-drawer-close k:absolute k:right-2 k:top-2',
              closeButtonClasses,
            )}
          >
            <X className="k:size-4" aria-hidden="true" />
          </DrawerClose>
        ) : null}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle, DrawerTrigger };
export type {
  DrawerContentProps,
  DrawerHeaderProps,
  DrawerPadding,
  DrawerProps,
};
