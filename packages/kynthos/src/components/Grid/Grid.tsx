import * as React from 'react';
import { cn } from '../../lib/cn';

// 二维栅格。列模板支持固定列数与响应式 {minWidth, max, repeat}；
// 轨道公式与 astryx 对齐：max 限制的是轨道 min，轨道 max 保持 1fr。
export type GridColumns =
  | number
  | { minWidth: number; max?: number; repeat?: 'fill' | 'fit' };

export type GridSizeValue = number | string;
export type GridAlignment = 'start' | 'center' | 'end' | 'stretch';
export type GridSpacing = 0 | 0.5 | 1 | 1.5 | 2 | 3 | 4 | 5 | 6 | 8 | 10;

const gapClasses: Record<GridSpacing, string> = {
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

const rowGapClasses: Record<GridSpacing, string> = {
  0: 'k:gap-y-0',
  0.5: 'k:gap-y-0.5',
  1: 'k:gap-y-1',
  1.5: 'k:gap-y-1.5',
  2: 'k:gap-y-2',
  3: 'k:gap-y-3',
  4: 'k:gap-y-4',
  5: 'k:gap-y-5',
  6: 'k:gap-y-6',
  8: 'k:gap-y-8',
  10: 'k:gap-y-10',
};

const columnGapClasses: Record<GridSpacing, string> = {
  0: 'k:gap-x-0',
  0.5: 'k:gap-x-0.5',
  1: 'k:gap-x-1',
  1.5: 'k:gap-x-1.5',
  2: 'k:gap-x-2',
  3: 'k:gap-x-3',
  4: 'k:gap-x-4',
  5: 'k:gap-x-5',
  6: 'k:gap-x-6',
  8: 'k:gap-x-8',
  10: 'k:gap-x-10',
};

const alignClasses: Record<GridAlignment, string> = {
  start: 'k:items-start',
  center: 'k:items-center',
  end: 'k:items-end',
  stretch: 'k:items-stretch',
};

const justifyClasses: Record<GridAlignment, string> = {
  start: 'k:justify-items-start',
  center: 'k:justify-items-center',
  end: 'k:justify-items-end',
  stretch: 'k:justify-items-stretch',
};

/** 把间距步进换成 rem，用于轨道 min 的 calc 表达式。 */
function spacingRem(step: GridSpacing | undefined): string | null {
  if (step == null) return null;
  return `${step * 0.25}rem`;
}

export function gridTemplateColumns(
  columns: GridColumns | undefined,
  gap: GridSpacing | undefined,
  columnGap: GridSpacing | undefined,
): string {
  if (typeof columns === 'object' && columns !== null) {
    const repeat = columns.repeat === 'fit' ? 'auto-fit' : 'auto-fill';
    if (columns.max != null && columns.max > 0) {
      const gapRem = spacingRem(columnGap ?? gap);
      const perColumn =
        gapRem != null
          ? `calc((100% - ${columns.max - 1} * ${gapRem}) / ${columns.max})`
          : `calc(100% / ${columns.max})`;
      const trackMin = `min(100%, max(${columns.minWidth}px, ${perColumn}))`;
      return `repeat(${repeat}, minmax(${trackMin}, 1fr))`;
    }
    return `repeat(${repeat}, minmax(min(100%, ${columns.minWidth}px), 1fr))`;
  }
  if (typeof columns === 'number' && columns > 0) {
    return `repeat(${columns}, 1fr)`;
  }
  return '1fr';
}

interface GridOwnProps {
  columns?: GridColumns;
  width?: GridSizeValue;
  height?: GridSizeValue;
  maxWidth?: GridSizeValue;
  minHeight?: GridSizeValue;
  gap?: GridSpacing;
  rowGap?: GridSpacing;
  columnGap?: GridSpacing;
  rowHeight?: number;
  align?: GridAlignment;
  justify?: GridAlignment;
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  ref?: React.Ref<HTMLDivElement>;
}

export type GridProps = GridOwnProps & Omit<React.HTMLAttributes<HTMLDivElement>, keyof GridOwnProps>;

export function Grid({
  columns,
  width,
  height,
  maxWidth,
  minHeight,
  gap,
  rowGap,
  columnGap,
  rowHeight,
  align,
  justify,
  children,
  className,
  style,
  ref,
  ...rest
}: GridProps) {
  const template = gridTemplateColumns(columns, gap, columnGap);
  const templateStyle = { gridTemplateColumns: template } as React.CSSProperties;

  return (
    <div
      {...rest}
      ref={ref}
      data-slot="grid"
      {...(typeof columns === 'number' ? { 'data-columns': String(columns) } : {})}
      className={cn(
        'kynthos-grid k:grid k:w-full',
        gap != null ? gapClasses[gap] : null,
        rowGap != null ? rowGapClasses[rowGap] : null,
        columnGap != null ? columnGapClasses[columnGap] : null,
        align != null ? alignClasses[align] : null,
        justify != null ? justifyClasses[justify] : null,
        className,
      )}
      style={{
        ...style,
        ...(width != null ? { width: typeof width === 'number' ? `${width}px` : width } : {}),
        ...(height != null ? { height: typeof height === 'number' ? `${height}px` : height } : {}),
        ...(maxWidth != null
          ? { maxWidth: typeof maxWidth === 'number' ? `${maxWidth}px` : maxWidth }
          : {}),
        ...(minHeight != null
          ? { minHeight: typeof minHeight === 'number' ? `${minHeight}px` : minHeight }
          : {}),
        ...(rowHeight != null ? { gridAutoRows: `${rowHeight}px` } : {}),
        ...templateStyle,
      }}
    >
      {children}
    </div>
  );
}

Grid.displayName = 'Grid';

interface GridSpanOwnProps {
  columns?: number | 'full';
  rows?: number;
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  ref?: React.Ref<HTMLDivElement>;
}

export type GridSpanProps = GridSpanOwnProps &
  Omit<React.HTMLAttributes<HTMLDivElement>, keyof GridSpanOwnProps>;

export function GridSpan({
  columns,
  rows,
  children,
  className,
  style,
  ref,
  ...rest
}: GridSpanProps) {
  return (
    <div
      {...rest}
      ref={ref}
      data-slot="grid-span"
      className={cn('kynthos-grid-span k:min-w-0', className)}
      style={{
        ...style,
        ...(columns != null
          ? { gridColumn: columns === 'full' ? '1 / -1' : `span ${columns}` }
          : {}),
        ...(rows != null ? { gridRow: `span ${rows}` } : {}),
      }}
    >
      {children}
    </div>
  );
}

GridSpan.displayName = 'GridSpan';
