import * as React from 'react';
import { cn } from '../../lib/cn';

// 单轴/双轴居中容器。纯布局，不加 role 与可访问名。
//
// 内边距解析与 Section 一致：单边 > 轴向 > 总 padding，每条边只输出
// 一个最终类，避免类互相覆盖。
//
// v1 未做（记入 PARITY）：书写模式相关的物理/逻辑轴差异说明
// （Kynthos 用 flex 主轴/交叉轴，与 astryx 当前实现一致）。

type CenterAxis = 'both' | 'horizontal' | 'vertical';
type CenterPadding = 0 | 0.5 | 1 | 1.5 | 2 | 3 | 4 | 5 | 6 | 8 | 10;
type CenterSize = number | string;

interface CenterProps extends Omit<React.ComponentProps<'div'>, 'children'> {
  /** 居中轴：both 双轴（默认）、horizontal 主轴、vertical 交叉轴。 */
  axis?: CenterAxis;
  width?: CenterSize;
  height?: CenterSize;
  maxWidth?: CenterSize;
  minHeight?: CenterSize;
  /** 四边内边距。 */
  padding?: CenterPadding;
  /** 逻辑行向内边距，覆盖 padding。 */
  paddingInline?: CenterPadding;
  /** 逻辑行首内边距，覆盖 paddingInline。 */
  paddingInlineStart?: CenterPadding;
  /** 逻辑行尾内边距，覆盖 paddingInline。 */
  paddingInlineEnd?: CenterPadding;
  /** 逻辑块向内边距，覆盖 padding。 */
  paddingBlock?: CenterPadding;
  /** 逻辑块首内边距，覆盖 paddingBlock。 */
  paddingBlockStart?: CenterPadding;
  /** 逻辑块尾内边距，覆盖 paddingBlock。 */
  paddingBlockEnd?: CenterPadding;
  /** 使用 inline-flex，适用于行内文本/图标。 */
  isInline?: boolean;
  children?: React.ReactNode;
}

const paddingTopClasses: Record<CenterPadding, string> = {
  0: 'k:pt-0', 0.5: 'k:pt-0.5', 1: 'k:pt-1', 1.5: 'k:pt-1.5', 2: 'k:pt-2', 3: 'k:pt-3',
  4: 'k:pt-4', 5: 'k:pt-5', 6: 'k:pt-6', 8: 'k:pt-8', 10: 'k:pt-10',
};
const paddingBottomClasses: Record<CenterPadding, string> = {
  0: 'k:pb-0', 0.5: 'k:pb-0.5', 1: 'k:pb-1', 1.5: 'k:pb-1.5', 2: 'k:pb-2', 3: 'k:pb-3',
  4: 'k:pb-4', 5: 'k:pb-5', 6: 'k:pb-6', 8: 'k:pb-8', 10: 'k:pb-10',
};
const paddingStartClasses: Record<CenterPadding, string> = {
  0: 'k:ps-0', 0.5: 'k:ps-0.5', 1: 'k:ps-1', 1.5: 'k:ps-1.5', 2: 'k:ps-2', 3: 'k:ps-3',
  4: 'k:ps-4', 5: 'k:ps-5', 6: 'k:ps-6', 8: 'k:ps-8', 10: 'k:ps-10',
};
const paddingEndClasses: Record<CenterPadding, string> = {
  0: 'k:pe-0', 0.5: 'k:pe-0.5', 1: 'k:pe-1', 1.5: 'k:pe-1.5', 2: 'k:pe-2', 3: 'k:pe-3',
  4: 'k:pe-4', 5: 'k:pe-5', 6: 'k:pe-6', 8: 'k:pe-8', 10: 'k:pe-10',
};

function toLength(value: CenterSize | undefined): string | undefined {
  if (value === undefined) return undefined;
  return typeof value === 'number' ? `${value}px` : value;
}

function Center({
  axis = 'both',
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
  isInline = false,
  children,
  className,
  style,
  ...props
}: CenterProps) {
  const top = paddingBlockStart ?? paddingBlock ?? padding;
  const bottom = paddingBlockEnd ?? paddingBlock ?? padding;
  const start = paddingInlineStart ?? paddingInline ?? padding;
  const end = paddingInlineEnd ?? paddingInline ?? padding;

  return (
    <div
      className={cn(
        'kynthos-center',
        isInline ? 'k:inline-flex' : 'k:flex',
        (axis === 'both' || axis === 'vertical') && 'k:items-center',
        (axis === 'both' || axis === 'horizontal') && 'k:justify-center',
        top != null && paddingTopClasses[top],
        bottom != null && paddingBottomClasses[bottom],
        start != null && paddingStartClasses[start],
        end != null && paddingEndClasses[end],
        className,
      )}
      data-axis={axis}
      data-slot="center"
      style={{
        width: toLength(width),
        height: toLength(height),
        maxWidth: toLength(maxWidth),
        minHeight: toLength(minHeight),
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  );
}

Center.displayName = 'Center';

export { Center };
export type { CenterAxis, CenterPadding, CenterProps, CenterSize };
