import * as React from 'react';
import { cn } from '../../lib/cn';

// 单轴 flex 布局。与 astryx 的 Stack 对齐：direction/gap/padding/对齐/尺寸/
// 可滚动/多态 as；HStack、VStack 是同一实现的方向预设。
export type StackSpacing = 0 | 0.5 | 1 | 1.5 | 2 | 3 | 4 | 5 | 6 | 8 | 10;
export type StackDirection = 'horizontal' | 'vertical';
export type StackMainAlign = 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';
export type StackCrossAlign = 'start' | 'center' | 'end' | 'stretch';
export type StackWrap = 'nowrap' | 'wrap' | 'wrap-reverse';

const gapClasses: Record<StackSpacing, string> = {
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

const paddingClasses: Record<StackSpacing, string> = {
  0: 'k:p-0',
  0.5: 'k:p-0.5',
  1: 'k:p-1',
  1.5: 'k:p-1.5',
  2: 'k:p-2',
  3: 'k:p-3',
  4: 'k:p-4',
  5: 'k:p-5',
  6: 'k:p-6',
  8: 'k:p-8',
  10: 'k:p-10',
};

const paddingInlineClasses: Record<StackSpacing, string> = {
  0: 'k:px-0',
  0.5: 'k:px-0.5',
  1: 'k:px-1',
  1.5: 'k:px-1.5',
  2: 'k:px-2',
  3: 'k:px-3',
  4: 'k:px-4',
  5: 'k:px-5',
  6: 'k:px-6',
  8: 'k:px-8',
  10: 'k:px-10',
};

const paddingBlockClasses: Record<StackSpacing, string> = {
  0: 'k:py-0',
  0.5: 'k:py-0.5',
  1: 'k:py-1',
  1.5: 'k:py-1.5',
  2: 'k:py-2',
  3: 'k:py-3',
  4: 'k:py-4',
  5: 'k:py-5',
  6: 'k:py-6',
  8: 'k:py-8',
  10: 'k:py-10',
};

const paddingStartClasses: Record<StackSpacing, string> = {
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

const paddingEndClasses: Record<StackSpacing, string> = {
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

const paddingTopClasses: Record<StackSpacing, string> = {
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

const paddingBottomClasses: Record<StackSpacing, string> = {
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

const mainAlignClasses: Record<StackMainAlign, string> = {
  start: 'k:justify-start',
  center: 'k:justify-center',
  end: 'k:justify-end',
  between: 'k:justify-between',
  around: 'k:justify-around',
  evenly: 'k:justify-evenly',
};

const crossAlignClasses: Record<StackCrossAlign, string> = {
  start: 'k:items-start',
  center: 'k:items-center',
  end: 'k:items-end',
  stretch: 'k:items-stretch',
};

const wrapClasses: Record<StackWrap, string> = {
  nowrap: 'k:flex-nowrap',
  wrap: 'k:flex-wrap',
  'wrap-reverse': 'k:flex-wrap-reverse',
};

const directionClasses: Record<StackDirection, string> = {
  horizontal: 'k:flex-row',
  vertical: 'k:flex-col',
};

const sizingStyle = (
  width: StackSizeValue | undefined,
  height: StackSizeValue | undefined,
  maxWidth: StackSizeValue | undefined,
  minHeight: StackSizeValue | undefined,
): React.CSSProperties => ({
  ...(width != null ? { width: typeof width === 'number' ? `${width}px` : width } : {}),
  ...(height != null ? { height: typeof height === 'number' ? `${height}px` : height } : {}),
  ...(maxWidth != null
    ? { maxWidth: typeof maxWidth === 'number' ? `${maxWidth}px` : maxWidth }
    : {}),
  ...(minHeight != null
    ? { minHeight: typeof minHeight === 'number' ? `${minHeight}px` : minHeight }
    : {}),
});

export type StackSizeValue = number | string;

interface StackOwnProps {
  direction?: StackDirection;
  gap?: StackSpacing;
  padding?: StackSpacing;
  paddingInline?: StackSpacing;
  paddingInlineStart?: StackSpacing;
  paddingInlineEnd?: StackSpacing;
  paddingBlock?: StackSpacing;
  paddingBlockStart?: StackSpacing;
  paddingBlockEnd?: StackSpacing;
  isScrollable?: boolean;
  width?: StackSizeValue;
  height?: StackSizeValue;
  maxWidth?: StackSizeValue;
  minHeight?: StackSizeValue;
  hAlign?: StackMainAlign | StackCrossAlign;
  vAlign?: StackMainAlign | StackCrossAlign;
  justify?: StackMainAlign;
  align?: StackCrossAlign;
  wrap?: StackWrap;
  as?: React.ElementType;
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  ref?: React.Ref<HTMLElement>;
}

export type StackProps = StackOwnProps &
  Omit<React.HTMLAttributes<HTMLElement>, keyof StackOwnProps>;

export function Stack({
  direction = 'vertical',
  gap,
  padding,
  paddingInline,
  paddingInlineStart,
  paddingInlineEnd,
  paddingBlock,
  paddingBlockStart,
  paddingBlockEnd,
  isScrollable = false,
  width,
  height,
  maxWidth,
  minHeight,
  hAlign,
  vAlign,
  justify,
  align,
  wrap = 'nowrap',
  as,
  children,
  className,
  style,
  ref,
  ...rest
}: StackProps) {
  const element = as ?? 'div';

  // 与 astryx 一致：hAlign / vAlign 优先；justify / align 是按方向的别名。
  const resolvedHAlign = hAlign ?? (direction === 'horizontal' ? justify : align);
  const resolvedVAlign = vAlign ?? (direction === 'horizontal' ? align : justify);
  const mainAlign = direction === 'horizontal' ? resolvedHAlign : resolvedVAlign;
  const crossAlign = direction === 'horizontal' ? resolvedVAlign : resolvedHAlign;

  // 每边取最具体的值：edge > axis > padding。
  const start = paddingInlineStart ?? paddingInline ?? padding;
  const end = paddingInlineEnd ?? paddingInline ?? padding;
  const top = paddingBlockStart ?? paddingBlock ?? padding;
  const bottom = paddingBlockEnd ?? paddingBlock ?? padding;

  return React.createElement(
    element,
    {
      ...rest,
      ref,
      'data-slot': 'stack',
      'data-direction': direction,
      'data-wrap': wrap,
      ...(gap !== undefined ? { 'data-gap': String(gap) } : {}),
      className: cn(
        'kynthos-stack k:flex',
        directionClasses[direction],
        wrapClasses[wrap],
        gap != null ? gapClasses[gap] : null,
        padding != null ? paddingClasses[padding] : null,
        paddingInline != null ? paddingInlineClasses[paddingInline] : null,
        paddingBlock != null ? paddingBlockClasses[paddingBlock] : null,
        start != null ? paddingStartClasses[start] : null,
        end != null ? paddingEndClasses[end] : null,
        top != null ? paddingTopClasses[top] : null,
        bottom != null ? paddingBottomClasses[bottom] : null,
        mainAlign != null && mainAlign in mainAlignClasses
          ? mainAlignClasses[mainAlign as StackMainAlign]
          : null,
        crossAlign != null && crossAlign in crossAlignClasses
          ? crossAlignClasses[crossAlign as StackCrossAlign]
          : null,
        isScrollable ? 'k:overflow-auto' : null,
        className,
      ),
      style: { ...style, ...sizingStyle(width, height, maxWidth, minHeight) },
    },
    children,
  );
}

Stack.displayName = 'Stack';

export function HStack(props: Omit<StackProps, 'direction'>) {
  return <Stack {...props} direction="horizontal" />;
}

HStack.displayName = 'HStack';

export function VStack(props: Omit<StackProps, 'direction'>) {
  return <Stack {...props} direction="vertical" />;
}

VStack.displayName = 'VStack';

// StackItem：在 Stack 内单独控制一个条目的伸缩与自身对齐。
export type StackItemSize = 'static' | 'fill';

interface StackItemOwnProps {
  size?: StackItemSize;
  isScrollable?: boolean;
  crossAlignSelf?: StackCrossAlign;
  as?: React.ElementType;
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  ref?: React.Ref<HTMLElement>;
}

export type StackItemProps = StackItemOwnProps &
  Omit<React.HTMLAttributes<HTMLElement>, keyof StackItemOwnProps>;

const itemSizeClasses: Record<StackItemSize, string> = {
  static: 'k:flex-none',
  fill: 'k:flex-1',
};

const selfAlignClasses: Record<StackCrossAlign, string> = {
  start: 'k:self-start',
  center: 'k:self-center',
  end: 'k:self-end',
  stretch: 'k:self-stretch',
};

export function StackItem({
  size = 'static',
  isScrollable = false,
  crossAlignSelf,
  as,
  children,
  className,
  style,
  ref,
  ...rest
}: StackItemProps) {
  const element = as ?? 'div';
  return React.createElement(
    element,
    {
      ...rest,
      ref,
      'data-slot': 'stack-item',
      'data-size': size,
      className: cn(
        'kynthos-stack-item',
        itemSizeClasses[size],
        isScrollable ? 'k:min-h-0 k:overflow-auto' : null,
        crossAlignSelf != null ? selfAlignClasses[crossAlignSelf] : null,
        className,
      ),
      style,
    },
    children,
  );
}

StackItem.displayName = 'StackItem';
