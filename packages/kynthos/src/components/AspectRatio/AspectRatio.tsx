import * as React from 'react';
import { cn } from '../../lib/cn';

// 固定宽高比的媒体容器：宽度取自容器，高度按比例推导，子元素绝对定位填满。
//
// 与 astryx 的差别：astryx 把 ratio 编译成类级声明，方便消费者用未分层的
// CSS 在 @container/@media 里覆盖；Kynthos 禁止任意值类，v1 用内联
// aspect-ratio，响应式比例需要消费者用带 !important 的规则或外层容器
// 覆盖。这一条记入 PARITY。
//
// v1 未做：fit 只对直接子元素生效（与 astryx 相同），比例响应式覆盖。

type AspectRatioShape = 'rectangle' | 'ellipse';
type AspectRatioFit = 'cover' | 'contain' | 'center';

interface AspectRatioProps extends Omit<React.ComponentProps<'div'>, 'children'> {
  /** 宽高比，以宽/高表示（16 / 9、1 为正方形）。 */
  ratio: number;
  /** 容器形状，默认 rectangle；ellipse 在比例 1 时为正圆。 */
  shape?: AspectRatioShape;
  /** 子元素的填充方式：cover 裁剪、contain 留边、center 原始尺寸居中。 */
  fit?: AspectRatioFit;
  /** 填满比例框的内容。 */
  children: React.ReactNode;
}

const fitClasses: Record<AspectRatioFit, string> = {
  cover: 'k:*:size-full k:*:object-cover',
  contain: 'k:*:size-full k:*:object-contain',
  center: 'k:flex k:items-center k:justify-center',
};

function AspectRatio({
  ratio,
  shape = 'rectangle',
  fit,
  children,
  className,
  style,
  ...props
}: AspectRatioProps) {
  return (
    <div
      className={cn(
        'kynthos-aspect-ratio k:relative k:w-full k:min-h-0 k:shrink-0 k:overflow-clip',
        shape === 'ellipse' && 'k:rounded-full',
        className,
      )}
      data-fit={fit}
      data-shape={shape}
      data-slot="aspect-ratio"
      style={{ aspectRatio: ratio, ...style }}
      {...props}
    >
      <div
        className={cn('k:absolute k:inset-0 k:size-full', fit != null && fitClasses[fit])}
        data-slot="aspect-ratio-content"
      >
        {children}
      </div>
    </div>
  );
}

AspectRatio.displayName = 'AspectRatio';

export { AspectRatio };
export type { AspectRatioFit, AspectRatioProps, AspectRatioShape };
