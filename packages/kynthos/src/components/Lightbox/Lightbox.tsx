import { X } from 'lucide-react';
import { useRef } from 'react';
import type * as React from 'react';
import { Dialog as DialogPrimitive } from 'radix-ui';
import { cn } from '../../lib/cn';

// 受控的全屏图片查看层：只有一张图、可选 caption，不做画廊与缩放。
// 用 Radix Dialog 承载模态语义与焦点生命周期（打开后焦点进入内容、Tab 留在内部、
// Esc 关闭、背景滚动锁定）。注意滚动锁在 Overlay 上：Radix 把 RemoveScroll
// 挂在 DialogOverlay 里，只渲染 Content 不会锁住 body。Lightbox 没有内置
// Trigger，Radix 默认只会把焦点还给 Trigger，所以这里在打开时记下当时聚焦的
// 元素，关闭时还给它；焦点陷阱与 Esc 仍归 Radix。
//
// 背景点击由内容层自己判断：只有事件目标就是内容层本身（图片与 caption 之外的
// 空白处）才请求关闭；不用 stopPropagation，避免打断焦点与点击的默认行为。
// 图片的 alt 原样输出，可访问名来自 sr-only 的 Title。

// 关闭按钮沿用全库统一规格（40×40 命中区、control 圆角、size-4 的 X 图标、
// 默认可访问名 "Close"），只有底色/前景换成 media 上的反色 token。
const closeButtonClasses =
  'k:inline-flex k:size-control-lg k:shrink-0 k:items-center k:justify-center k:rounded-control k:bg-on-media/10 k:text-on-media k:transition k:duration-base k:ease-out-strong k:hover:bg-on-media/20 k:active:bg-on-media/30 k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-on-media k:motion-reduce:transition-none';

interface LightboxProps {
  /** 受控的打开状态；关闭时不渲染任何浮层。 */
  open: boolean;
  /** 请求切换打开状态：Esc、点空白处、点关闭按钮都会调用它。 */
  onOpenChange: (open: boolean) => void;
  /** 图片地址；由调用方负责资源与报错处理。 */
  src: string;
  /** 原样传给 img 的 alt。信息性图片必须描述内容；纯装饰图才可空串。 */
  alt: string;
  /** 可选说明文字：可见地显示在图片下方，同时作为对话框的 description。 */
  caption?: React.ReactNode;
  /** 关闭按钮的可访问名，默认 "Close"（与全库关闭按钮同一规格）。 */
  closeLabel?: string;
  /** 追加到全屏内容层，用于调用方覆盖布局。 */
  className?: string;
}

function Lightbox({
  open,
  onOpenChange,
  src,
  alt,
  caption,
  closeLabel = 'Close',
  className,
}: LightboxProps) {
  const hasCaption = Boolean(caption);
  // 打开前聚焦的元素；Radix 的模态 Content 只会把焦点还给内置 Trigger，
  // 而 Lightbox 的打开控件由调用方提供，所以自己记、自己还。
  const returnFocusRef = useRef<HTMLElement | null>(null);

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        {/* Radix 的滚动锁住在 Overlay 的 RemoveScroll 里，不在 Content 上。
            没有这一层，全屏查看器打开时背后页面仍可滚动。视觉黑底仍由 Content
            自己画，Overlay 只负责锁；空白处点击关闭也继续由 Content 判断。 */}
        <DialogPrimitive.Overlay
          className="kynthos-lightbox-overlay k:fixed k:inset-0 k:z-scrim"
          data-slot="lightbox-overlay"
        />
        <DialogPrimitive.Content
          aria-modal="true"
          className={cn(
            'kynthos-lightbox k:fixed k:inset-0 k:z-overlay k:flex k:flex-col k:items-center k:justify-center k:gap-3 k:overflow-hidden k:bg-media/80 k:p-6 k:outline-none',
            className,
          )}
          data-slot="lightbox-content"
          data-has-caption={hasCaption || undefined}
          onOpenAutoFocus={() => {
            const active = document.activeElement;
            returnFocusRef.current = active instanceof HTMLElement ? active : null;
          }}
          onCloseAutoFocus={(event) => {
            const opener = returnFocusRef.current;
            returnFocusRef.current = null;
            // 只有还留在文档里的元素才接收焦点；preventDefault 会跳过 Radix
            // 默认的「聚焦内置 Trigger」分支，避免它把焦点清空。
            if (opener?.isConnected) {
              event.preventDefault();
              opener.focus();
            }
          }}
          onClick={(event) => {
            // 点空白处关闭；点图片、caption、关闭按钮时目标不是内容层本身，不处理。
            if (event.target === event.currentTarget) {
              onOpenChange(false);
            }
          }}
        >
          {/* 可访问名固定为 Image preview；视觉上不占位。 */}
          <DialogPrimitive.Title className="k:sr-only" data-slot="lightbox-title">
            Image preview
          </DialogPrimitive.Title>
          <img
            src={src}
            alt={alt}
            data-slot="lightbox-image"
            className="k:max-h-full k:min-h-0 k:max-w-full k:rounded-card k:object-contain k:shadow-overlay"
          />
          {hasCaption ? (
            <DialogPrimitive.Description asChild>
              <p
                className="k:w-full k:max-w-2xl k:shrink-0 k:wrap-anywhere k:text-center k:text-sm k:text-on-media"
                data-slot="lightbox-caption"
              >
                {caption}
              </p>
            </DialogPrimitive.Description>
          ) : null}
          <DialogPrimitive.Close
            aria-label={closeLabel}
            data-slot="lightbox-close"
            className={cn('kynthos-lightbox-close k:absolute k:right-2 k:top-2', closeButtonClasses)}
          >
            <X className="k:size-4" aria-hidden="true" />
          </DialogPrimitive.Close>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

export { Lightbox };
export type { LightboxProps };
