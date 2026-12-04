import * as React from 'react';
import { cn } from '../../lib/cn';

// 表单字段的排列容器。只管空间，不管状态与提交：外层仍然用原生 <form>。
// direction 词汇沿用 astryx：vertical 纵向堆叠、horizontal 每个字段一个
// 等宽网格轨道、horizontal-labels 标签在行内起始侧。
//
// v1 边界：astryx 的 defaultOptionality / defaultEntryErrorBehavior 需要
// 各字段读取 context，本版没有实现，字段只认自己的 isRequired/isOptional。
export type FormLayoutDirection = 'vertical' | 'horizontal' | 'horizontal-labels';

type FormLayoutProps = React.ComponentProps<'div'> & {
  /** 字段排列方式，默认 vertical。 */
  direction?: FormLayoutDirection;
};

function FormLayout({ direction = 'vertical', className, style, ...props }: FormLayoutProps) {
  return (
    <div
      data-slot="form-layout"
      data-direction={direction}
      className={cn(
        'kynthos-form-layout k:min-w-0',
        direction === 'vertical' && 'k:flex k:flex-col k:gap-4',
        direction === 'horizontal' && 'k:grid k:auto-cols-fr k:grid-flow-col k:gap-4',
        direction === 'horizontal-labels' &&
          // 窄于 sm（640px）时折回纵向；astryx 的阈值是 480px，这里用现成的
          // 断点，避免写任意值变体（lint 纪律）。
          'k:flex k:flex-col k:gap-4 k:sm:grid k:sm:gap-x-4 k:sm:items-start',
        className,
      )}
      style={
        direction === 'horizontal-labels'
          ? { gridTemplateColumns: 'auto 1fr', ...style }
          : style
      }
      {...props}
    />
  );
}

FormLayout.displayName = 'FormLayout';

export { FormLayout };
export type { FormLayoutProps };
