import * as React from 'react';
import { cn } from '../../lib/cn';

// 横向列表溢出折叠：宽度不够时把端部的项目收进一个溢出指示器。
//
// 测量方式：另起一个不可见、绝对定位的测量层，始终渲染全部项目与
// 各隐藏数量对应的指示器；可见行只渲染算出来放得下的项目。
// 布局宽度在 useLayoutEffect 里算，避免先显示全部再折叠的闪烁。
//
// 语义：可见容器 role="list"，每个可见项目与指示器都是 role="listitem"。
// 测量层 aria-hidden + visibility:hidden，不进无障碍树也不能聚焦。
//
// v1 未做（记录在 PARITY）：observeParent 的完整内容尺寸策略、maxRows 的
// 行高上限（只按行数放行，不设 max-height）、项目宽度变化的逐项缓存失效、
// RTL 下的 collapseFrom 镜像。

type OverflowGap = 0 | 0.5 | 1 | 1.5 | 2 | 3 | 4 | 5 | 6 | 8 | 10;

interface OverflowItem {
  /** 原始子元素。 */
  child: React.ReactElement;
  /** 在原始 children 中的索引。 */
  index: number;
}

interface OverflowListProps extends React.ComponentProps<'div'> {
  /** 横向项目，每个子元素应是单一元素。 */
  children: React.ReactNode;
  /** 溢出指示器；只在有隐藏项时调用。 */
  overflowRenderer?: (overflowItems: OverflowItem[]) => React.ReactNode;
  /** 折叠集合变化时报告；没有溢出时不调用，重新放得下时报告空数组。 */
  onOverflowChange?: (overflowItems: OverflowItem[]) => void;
  /** 项目间距，默认 2。 */
  gap?: OverflowGap;
  /** 溢出时也至少显示的项目数，默认 0。 */
  minVisibleItems?: number;
  /** 最多显示的项目数，默认无上限；小于 minVisibleItems 时以下限为准。 */
  maxVisibleItems?: number;
  /** 最多换行行数，默认单行。 */
  maxRows?: number;
  /** 从哪一端折叠，默认 end。 */
  collapseFrom?: 'start' | 'end';
  /** 测量容器自身宽度还是父元素宽度，默认 observeSelf。 */
  behavior?: 'observeSelf' | 'observeParent';
}

const gapClasses: Record<OverflowGap, string> = {
  0: 'k:gap-0',
  0.5: 'k:gap-0.5',
  1: 'k:gap-1',
  1.5: 'k:gap-1.5',
  2: 'k:gap-2',
  3: 'k:gap-3',
  4: 'k:gap-4',
  5: 'k:gap-5',
  6: 'k:gap-6',
  8: 'k:gap-8',
  10: 'k:gap-10',
};

function readGap(layer: HTMLElement | null): number {
  if (layer == null || typeof window === 'undefined') return 0;
  // 间距必须从真实布局读：gapClasses 依赖 --spacing 等 token 缩放，
  // 写死 gap * 4 只在默认 4px 基准下成立，换主题或改 token 就会算错。
  const parsed = Number.parseFloat(window.getComputedStyle(layer).columnGap);
  return Number.isFinite(parsed) ? parsed : 0;
}

function OverflowList({
  children,
  overflowRenderer,
  onOverflowChange,
  gap = 2,
  minVisibleItems = 0,
  maxVisibleItems,
  maxRows,
  collapseFrom = 'end',
  behavior = 'observeSelf',
  className,
  'aria-label': ariaLabel,
  ...props
}: OverflowListProps) {
  const items = React.Children.toArray(children).filter(
    (child): child is React.ReactElement => React.isValidElement(child),
  );
  const count = items.length;

  const rootRef = React.useRef<HTMLDivElement>(null);
  const measureLayerRef = React.useRef<HTMLDivElement>(null);
  const measureItemRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const measureIndicatorRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const [visibleCount, setVisibleCount] = React.useState(count);
  const [isOverflowing, setIsOverflowing] = React.useState(false);
  const previousSignature = React.useRef<string | null>(null);
  const hasOverflowed = React.useRef(false);

  const computeLayout = React.useCallback(() => {
    const root = rootRef.current;
    if (root == null) return;
    const measured = behavior === 'observeParent' ? root.parentElement : root;
    const available = measured?.clientWidth ?? 0;
    if (available <= 0) {
      setVisibleCount(count);
      setIsOverflowing(false);
      return;
    }
    const itemWidths = items.map((_, index) => measureItemRefs.current[index]?.offsetWidth ?? 0);
    const indicatorWidths = items.map((_, index) => {
      if (index === 0) return 0;
      return measureIndicatorRefs.current[index]?.offsetWidth ?? 0;
    });
    const gapPx = readGap(measureLayerRef.current);

    const fits = (visible: number): boolean => {
      const hidden = count - visible;
      const indicatorWidth = hidden > 0 ? (indicatorWidths[hidden] ?? 0) : 0;
      const pieces: number[] = [];
      if (collapseFrom === 'start' && hidden > 0) pieces.push(indicatorWidth);
      const startIndex = collapseFrom === 'end' ? 0 : hidden;
      for (let offset = 0; offset < visible; offset += 1) {
        pieces.push(itemWidths[startIndex + offset] ?? 0);
      }
      if (collapseFrom === 'end' && hidden > 0) pieces.push(indicatorWidth);
      if (maxRows == null || maxRows <= 1) {
        const total =
          pieces.reduce((sum, width) => sum + width, 0) + gapPx * Math.max(pieces.length - 1, 0);
        return total <= available + 0.5;
      }
      let rows = 1;
      let lineWidth = 0;
      for (const width of pieces) {
        const candidate = lineWidth === 0 ? width : lineWidth + gapPx + width;
        if (candidate <= available + 0.5) {
          lineWidth = candidate;
        } else {
          rows += 1;
          lineWidth = width;
        }
      }
      return rows <= maxRows;
    };

    const ceiling = Math.max(0, Math.min(count, maxVisibleItems ?? count));
    let next = ceiling;
    while (next > 0 && !fits(next)) {
      next -= 1;
    }
    const floor = Math.max(0, Math.min(minVisibleItems, count));
    next = Math.max(next, floor);
    setVisibleCount(next);
    setIsOverflowing(next < count);
  }, [behavior, collapseFrom, count, gap, items, maxRows, minVisibleItems, maxVisibleItems]);

  React.useLayoutEffect(() => {
    computeLayout();
  }, [computeLayout, children]);

  React.useEffect(() => {
    const root = rootRef.current;
    if (root == null || typeof ResizeObserver === 'undefined') return;
    const measured = behavior === 'observeParent' ? root.parentElement : root;
    if (measured == null) return;
    const observer = new ResizeObserver(() => computeLayout());
    observer.observe(measured);
    return () => observer.disconnect();
  }, [behavior, computeLayout]);

  const hiddenItems: OverflowItem[] = items
    .map((child, index) => ({ child, index }))
    .filter(({ index }) => {
      if (collapseFrom === 'end') return index >= visibleCount;
      return index < count - visibleCount;
    });
  const visibleItems = items
    .map((child, index) => ({ child, index }))
    .filter(({ index }) => !hiddenItems.some((item) => item.index === index));

  const signature = hiddenItems.map((item) => `${item.index}:${String(item.child.key ?? '')}`).join('|');
  React.useEffect(() => {
    if (previousSignature.current === signature) return;
    const previous = previousSignature.current;
    previousSignature.current = signature;
    if (signature === '' && !hasOverflowed.current) return;
    if (signature !== '') hasOverflowed.current = true;
    if (previous === null && signature === '') return;
    onOverflowChange?.(hiddenItems);
  }, [signature, hiddenItems, onOverflowChange]);

  const indicator =
    hiddenItems.length > 0 && overflowRenderer != null ? overflowRenderer(hiddenItems) : null;
  const isMultiRow = maxRows != null && maxRows > 1;

  return (
    <div className={cn('kynthos-overflow-list k:relative k:min-w-0', className)} data-slot="overflow-list-root" ref={rootRef} {...props}>
      <div
        aria-label={ariaLabel}
        className={cn(
          'kynthos-overflow-list-row k:flex k:min-w-0 k:items-center k:overflow-hidden',
          gapClasses[gap],
          isMultiRow ? 'k:flex-wrap k:content-start' : 'k:flex-nowrap',
        )}
        data-collapse-from={collapseFrom}
        data-overflowing={isOverflowing || undefined}
        data-slot="overflow-list"
        role="list"
      >
        {collapseFrom === 'start' && indicator != null ? (
          <div className="k:flex k:shrink-0 k:items-center" data-slot="overflow-list-indicator" role="listitem">
            {indicator}
          </div>
        ) : null}
        {visibleItems.map(({ child, index }) => (
          <div
            className="k:flex k:min-w-0 k:shrink-0 k:items-center"
            data-slot="overflow-list-item"
            key={child.key ?? index}
            role="listitem"
          >
            {child}
          </div>
        ))}
        {collapseFrom === 'end' && indicator != null ? (
          <div className="k:flex k:shrink-0 k:items-center" data-slot="overflow-list-indicator" role="listitem">
            {indicator}
          </div>
        ) : null}
      </div>

      <div
        aria-hidden="true"
        className={cn(
          'kynthos-overflow-list-measure k:pointer-events-none k:absolute k:top-0 k:left-0 k:flex k:overflow-hidden k:whitespace-nowrap k:invisible k:h-0',
          gapClasses[gap],
        )}
        data-slot="overflow-list-measure"
        ref={measureLayerRef}
      >
        {items.map((child, index) => (
          <div
            className="k:flex k:shrink-0 k:items-center"
            data-measure-index={index}
            key={child.key ?? index}
            ref={(node) => {
              measureItemRefs.current[index] = node;
            }}
          >
            {child}
          </div>
        ))}
        {overflowRenderer != null
          ? items.map((_, hiddenCount) => {
              if (hiddenCount === 0) return null;
              const all = items.map((child, index) => ({ child, index }));
              const hidden =
                collapseFrom === 'end' ? all.slice(count - hiddenCount) : all.slice(0, hiddenCount);
              return (
                <div
                  className="k:flex k:shrink-0 k:items-center"
                  data-measure-indicator={hiddenCount}
                  key={`measure-indicator-${hiddenCount}`}
                  ref={(node) => {
                    measureIndicatorRefs.current[hiddenCount] = node;
                  }}
                >
                  {overflowRenderer(hidden)}
                </div>
              );
            })
          : null}
      </div>
    </div>
  );
}

export { OverflowList };
export type { OverflowGap, OverflowItem, OverflowListProps };
