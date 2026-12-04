import * as React from 'react';
import { cn } from '../../lib/cn';

// 原生滚动视口 + 真实内容盒。
//
// 键盘可达性：只有当请求的逻辑轴真的可滚动时，视口才进入 Tab 序
// （tabIndex=0），否则移除；聚焦时用内嵌 accent 描边，避免被 overflow 裁掉。
// 尺寸用 ResizeObserver 观察视口与内容盒，内容变化用 MutationObserver 补测。
//
// v1 未做（记录在 PARITY）：stickyContainment 的 Sticky 归属切换、
// isFullBleed 的容器负边距逃逸、滚动条样式 token、useScrollableArea 的
// 外部 content box 接管。axis=both 时两个轴独立判断 overscroll 与可滚动状态。

type ScrollableAxis = 'inline' | 'block' | 'both';
type ScrollableRole = 'group' | 'region';
type ScrollableOverscroll = 'allow' | 'contain';
type ScrollablePaddingStep = 0 | 0.5 | 1 | 1.5 | 2 | 3 | 4 | 5 | 6 | 8 | 10;
type ScrollableSize = number | string;

interface ScrollableAreaProps extends Omit<React.ComponentProps<'div'>, 'role'> {
  /** 允许滚动的逻辑轴，默认 block。 */
  axis?: ScrollableAxis;
  /** 视口的可访问名，必填。 */
  label: string;
  /** 语义：普通滚动容器用 group，需要出现在地标导航里的用 region，默认 group。 */
  role?: ScrollableRole;
  /** 到边缘后是否继续滚动祖先，默认 allow。 */
  overscroll?: ScrollableOverscroll;
  /** 视口宽度；数字按像素。 */
  width?: ScrollableSize;
  /** 视口高度；数字按像素。 */
  height?: ScrollableSize;
  /** 视口最大宽度。 */
  maxWidth?: ScrollableSize;
  /** 视口最小高度。 */
  minHeight?: ScrollableSize;
  /** 内容四边内边距，默认 0。 */
  padding?: ScrollablePaddingStep;
  /** 内容逻辑行向内边距，覆盖 padding。 */
  paddingInline?: ScrollablePaddingStep;
  /** 内容逻辑行首内边距，覆盖 paddingInline。 */
  paddingInlineStart?: ScrollablePaddingStep;
  /** 内容逻辑行尾内边距，覆盖 paddingInline。 */
  paddingInlineEnd?: ScrollablePaddingStep;
  /** 内容逻辑块向内边距，覆盖 padding。 */
  paddingBlock?: ScrollablePaddingStep;
  /** 内容逻辑块首内边距，覆盖 paddingBlock。 */
  paddingBlockStart?: ScrollablePaddingStep;
  /** 内容逻辑块尾内边距，覆盖 paddingBlock。 */
  paddingBlockEnd?: ScrollablePaddingStep;
  children?: React.ReactNode;
}

const paddingTopClasses: Record<ScrollablePaddingStep, string> = {
  0: 'k:pt-0',
  0.5: 'k:pt-0.5',
  1: 'k:pt-1',
  1.5: 'k:pt-1.5',
  2: 'k:pt-2',
  3: 'k:pt-3',
  4: 'k:pt-4',
  5: 'k:pt-5',
  6: 'k:pt-6',
  8: 'k:pt-8',
  10: 'k:pt-10',
};

const paddingBottomClasses: Record<ScrollablePaddingStep, string> = {
  0: 'k:pb-0',
  0.5: 'k:pb-0.5',
  1: 'k:pb-1',
  1.5: 'k:pb-1.5',
  2: 'k:pb-2',
  3: 'k:pb-3',
  4: 'k:pb-4',
  5: 'k:pb-5',
  6: 'k:pb-6',
  8: 'k:pb-8',
  10: 'k:pb-10',
};

const paddingStartClasses: Record<ScrollablePaddingStep, string> = {
  0: 'k:ps-0',
  0.5: 'k:ps-0.5',
  1: 'k:ps-1',
  1.5: 'k:ps-1.5',
  2: 'k:ps-2',
  3: 'k:ps-3',
  4: 'k:ps-4',
  5: 'k:ps-5',
  6: 'k:ps-6',
  8: 'k:ps-8',
  10: 'k:ps-10',
};

const paddingEndClasses: Record<ScrollablePaddingStep, string> = {
  0: 'k:pe-0',
  0.5: 'k:pe-0.5',
  1: 'k:pe-1',
  1.5: 'k:pe-1.5',
  2: 'k:pe-2',
  3: 'k:pe-3',
  4: 'k:pe-4',
  5: 'k:pe-5',
  6: 'k:pe-6',
  8: 'k:pe-8',
  10: 'k:pe-10',
};

function toLength(value: ScrollableSize | undefined): string | undefined {
  if (value === undefined) return undefined;
  return typeof value === 'number' ? `${value}px` : value;
}

function ScrollableArea({
  axis = 'block',
  label,
  role = 'group',
  overscroll = 'allow',
  width,
  height,
  maxWidth,
  minHeight,
  padding,
  paddingInline,
  paddingInlineStart,
  paddingInlineEnd,
  paddingBlock,
  paddingBlockStart,
  paddingBlockEnd,
  children,
  className,
  style,
  ...props
}: ScrollableAreaProps) {
  const viewportRef = React.useRef<HTMLDivElement>(null);
  const contentRef = React.useRef<HTMLDivElement>(null);
  const [scrollable, setScrollable] = React.useState({ block: false, inline: false });

  const update = React.useCallback(() => {
    const viewport = viewportRef.current;
    if (viewport == null) return;
    const next = {
      block: viewport.scrollHeight > viewport.clientHeight + 1,
      inline: viewport.scrollWidth > viewport.clientWidth + 1,
    };
    setScrollable((previous) =>
      previous.block === next.block && previous.inline === next.inline ? previous : next,
    );
  }, []);

  React.useEffect(() => {
    update();
    if (typeof ResizeObserver === 'undefined') return;
    const viewport = viewportRef.current;
    const content = contentRef.current;
    if (viewport == null || content == null) return;
    const resizeObserver = new ResizeObserver(update);
    resizeObserver.observe(viewport);
    resizeObserver.observe(content);
    let mutationObserver: MutationObserver | null = null;
    if (typeof MutationObserver !== 'undefined') {
      mutationObserver = new MutationObserver(update);
      mutationObserver.observe(content, { characterData: true, childList: true, subtree: true });
    }
    return () => {
      resizeObserver.disconnect();
      mutationObserver?.disconnect();
    };
  }, [update]);

  const isInlineScrollable = axis !== 'block' && scrollable.inline;
  const isBlockScrollable = axis !== 'inline' && scrollable.block;
  const isScrollable = isInlineScrollable || isBlockScrollable;

  const top = paddingBlockStart ?? paddingBlock ?? padding ?? 0;
  const bottom = paddingBlockEnd ?? paddingBlock ?? padding ?? 0;
  const start = paddingInlineStart ?? paddingInline ?? padding ?? 0;
  const end = paddingInlineEnd ?? paddingInline ?? padding ?? 0;

  const overflowClasses =
    axis === 'inline'
      ? 'k:overflow-x-auto k:overflow-y-hidden'
      : axis === 'block'
        ? 'k:overflow-x-hidden k:overflow-y-auto'
        : 'k:overflow-auto';

  const overscrollClasses =
    overscroll === 'contain'
      ? axis === 'inline'
        ? 'k:overscroll-x-contain'
        : axis === 'block'
          ? 'k:overscroll-y-contain'
          : 'k:overscroll-contain'
      : '';

  const contentSizeClasses =
    axis === 'inline'
      ? 'k:w-max k:min-w-full'
      : axis === 'block'
        ? 'k:min-h-full'
        : 'k:w-max k:min-w-full k:min-h-full';

  return (
    <div
      aria-label={label}
      className={cn(
        'kynthos-scrollable-area k:min-w-0 k:overscroll-auto',
        overflowClasses,
        overscrollClasses,
        isScrollable &&
          'k:outline-none k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:-outline-offset-2 k:focus-visible:outline-accent',
        className,
      )}
      data-axis={axis}
      data-scrollable={isScrollable || undefined}
      data-scrollable-block={isBlockScrollable || undefined}
      data-scrollable-inline={isInlineScrollable || undefined}
      data-slot="scrollable-area"
      ref={viewportRef}
      role={role}
      style={{
        width: toLength(width),
        height: toLength(height),
        maxWidth: toLength(maxWidth),
        minHeight: toLength(minHeight),
        ...style,
      }}
      tabIndex={isScrollable ? 0 : undefined}
      {...props}
    >
      <div
        className={cn(
          'kynthos-scrollable-area-content',
          contentSizeClasses,
          paddingTopClasses[top],
          paddingBottomClasses[bottom],
          paddingStartClasses[start],
          paddingEndClasses[end],
        )}
        data-slot="scrollable-area-content"
        ref={contentRef}
      >
        {children}
      </div>
    </div>
  );
}

export { ScrollableArea };
export type {
  ScrollableAreaProps,
  ScrollableAxis,
  ScrollableOverscroll,
  ScrollablePaddingStep,
  ScrollableRole,
  ScrollableSize,
};
