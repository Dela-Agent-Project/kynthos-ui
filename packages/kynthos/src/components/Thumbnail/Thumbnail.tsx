import { Image as ImageIcon, Loader2, X } from 'lucide-react';
import * as React from 'react';
import { cn } from '../../lib/cn';
import { Skeleton } from '../Skeleton/Skeleton';

// 图片附件的方形缩略图。
//
// 语义：
// - alt 提供时作为图片替代文本；省略时图片显式装饰（alt="" + role="presentation"
//   + aria-hidden），且不进入无障碍树。label 是文件名的可访问名，同时作为 title。
// - onClick 铺透明按钮覆盖层（与 Card/Item 同一模型），名字取 label ?? alt；
//   isDisabled 保留 Tab 停靠并写 aria-disabled，阻止回调。
// - onRemove 渲染右上角移除按钮，名字 "Remove {label ?? alt ?? image}"；
//   showRemoveOn=hover 时在 hover / focus-within / 触屏粗指针下可见。
// - isLoading：无 src 用 Skeleton；有 src 叠半透明加载层，role="status" 只在
//   视觉上显示旋转图标，文案由 sr-only 提供。
//
// v1 未做（记录在 PARITY）：上传进度百分比、图片加载失败占位、拖拽排序、
// 多选、下载/预览按钮组与灯箱集成。

type ThumbnailSize = number | string;

type ThumbnailBaseProps = Omit<React.ComponentProps<'div'>, 'onClick' | 'children'> & {
  /** 图片地址；省略时显示占位图标或骨架。 */
  src?: string;
  /** 图片替代文本；省略时图片按装饰处理。 */
  alt?: string;
  /** 文件名等可访问名，同时作为原生 title 提示。 */
  label?: string;
  /** 移除回调；提供时渲染右上角移除按钮。 */
  onRemove?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  /** 点击回调；提供时整块缩略图成为按钮。 */
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
  /** 加载中：无 src 显示骨架，有 src 显示加载遮罩。 */
  isLoading?: boolean;
  /** 禁用点击与移除，保留焦点与 aria-disabled。 */
  isDisabled?: boolean;
  /** 移除按钮何时可见，默认 hover。 */
  showRemoveOn?: 'always' | 'hover';
  /** 边长；数字按像素，字符串原样，默认 64px。 */
  size?: ThumbnailSize;
};

type ThumbnailProps = ThumbnailBaseProps;

const focusRingClasses =
  'k:outline-none k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:-outline-offset-2 k:focus-visible:outline-accent';

function Thumbnail({
  src,
  alt,
  label,
  onRemove,
  onClick,
  isLoading = false,
  isDisabled = false,
  showRemoveOn = 'hover',
  size = 64,
  className,
  style,
  ...props
}: ThumbnailProps) {
  const accessibleName = label ?? alt;
  const dimension = typeof size === 'number' ? `${size}px` : size;
  const hasImage = src != null;

  const overlay = onClick != null ? (
    <button
      aria-disabled={isDisabled || undefined}
      aria-label={accessibleName}
      className={cn(
        'k:absolute k:inset-0 k:z-10 k:rounded-control',
        focusRingClasses,
        isDisabled ? 'k:cursor-not-allowed' : 'k:cursor-pointer',
      )}
      data-slot="thumbnail-interactive"
      type="button"
      onClick={(event) => {
        if (isDisabled) return;
        onClick(event);
      }}
    />
  ) : null;

  return (
    <div
      className={cn(
        // isolate 让根元素自成层叠上下文：内部覆盖层（z-10 / z-20 / z-overlay）
        // 只在缩略图内部排序，不会用 z-overlay 逃出去盖住页面上的抽屉或弹层。
        'kynthos-thumbnail k:group k:relative k:isolate k:inline-flex k:shrink-0 k:overflow-hidden k:rounded-control k:border k:border-line k:bg-inset',
        isDisabled && 'k:cursor-not-allowed k:opacity-50',
        className,
      )}
      aria-busy={isLoading || undefined}
      data-disabled={isDisabled || undefined}
      data-loading={isLoading || undefined}
      data-slot="thumbnail"
      style={{ height: dimension, width: dimension, ...style }}
      title={label}
      {...props}
    >
      {hasImage ? (
        <img
          alt={alt ?? ''}
          aria-hidden={alt == null ? 'true' : undefined}
          className="k:size-full k:object-cover"
          data-slot="thumbnail-image"
          draggable={false}
          role={alt == null ? 'presentation' : undefined}
          src={src}
        />
      ) : isLoading ? null : (
        <span
          aria-hidden="true"
          className="k:flex k:size-full k:items-center k:justify-center k:text-ink-3"
          data-slot="thumbnail-placeholder"
        >
          <ImageIcon className="k:size-5" strokeWidth={1.5} />
        </span>
      )}

      {isLoading && !hasImage ? (
        <Skeleton className="k:absolute k:inset-0 k:rounded-none" radius="chip" />
      ) : null}

      {isLoading ? (
        <span className="k:sr-only" role="status">{`Loading ${accessibleName ?? 'image'}`}</span>
      ) : null}

      {isLoading && hasImage ? (
        <span
          className="k:absolute k:inset-0 k:z-20 k:flex k:items-center k:justify-center k:bg-surface/70"
          data-slot="thumbnail-loading"
        >
          <Loader2 aria-hidden="true" className="k:size-4 k:animate-spin k:text-ink k:motion-reduce:animate-none" />
        </span>
      ) : null}

      {overlay}

      {onRemove != null ? (
        <button
          aria-label={`Remove ${accessibleName ?? 'image'}`}
          className={cn(
            'kynthos-thumbnail-remove k:absolute k:top-1 k:right-1 k:z-overlay k:inline-flex k:size-5 k:items-center k:justify-center k:rounded-full k:border k:border-line k:bg-surface k:text-ink k:shadow-btn k:transition-opacity k:duration-fast k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:disabled:cursor-not-allowed k:disabled:opacity-50 k:motion-reduce:transition-none',
            showRemoveOn === 'hover' &&
              'k:opacity-0 k:group-hover:opacity-100 k:group-focus-within:opacity-100 k:pointer-coarse:opacity-100',
          )}
          disabled={isDisabled}
          type="button"
          onClick={(event) => {
            if (isDisabled) return;
            event.stopPropagation();
            onRemove(event);
          }}
        >
          <X aria-hidden="true" className="k:size-3" strokeWidth={2.5} />
        </button>
      ) : null}
    </div>
  );
}

export { Thumbnail };
export type { ThumbnailProps, ThumbnailSize };
