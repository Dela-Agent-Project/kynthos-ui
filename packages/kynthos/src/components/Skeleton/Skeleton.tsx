import { cva, type VariantProps } from 'class-variance-authority';
import type * as React from 'react';
import { cn } from '../../lib/cn';

// Skeleton 只画一块装饰性占位：尺寸完全交给调用方的 className（如 h-4 w-32、size-10），
// 组件不提供 width/height；圆角只保留三档语义——文字行、卡片、头像/胶囊。
// 根节点始终 aria-hidden；加载语义必须由页面另外给出（role="status" + sr-only 文案），
// 否则读屏用户只会遇到一片空白。
const skeletonVariants = cva(
  'kynthos-skeleton k:animate-pulse k:bg-fill k:motion-reduce:animate-none',
  {
    variants: {
      radius: {
        chip: 'k:rounded-chip',
        card: 'k:rounded-card',
        full: 'k:rounded-full',
      },
    },
    defaultVariants: {
      radius: 'chip',
    },
  },
);

type SkeletonRadius = NonNullable<VariantProps<typeof skeletonVariants>['radius']>;

type SkeletonProps = Omit<React.ComponentProps<'div'>, 'children'> & {
  /** 占位形状的圆角档：chip = 文字行，card = 卡片，full = 头像/胶囊。 */
  radius?: SkeletonRadius;
};

function Skeleton({ radius = 'chip', className, ...props }: SkeletonProps) {
  return (
    <div
      {...props}
      // aria-hidden 固定在展开之后：占位块不承载内容，意外透传的
      // aria-hidden={false} 不应把它暴露成无名的空盒子。
      aria-hidden="true"
      className={cn(skeletonVariants({ radius }), className)}
      data-slot="skeleton"
      data-radius={radius}
    />
  );
}

export { Skeleton, skeletonVariants };
export type { SkeletonProps, SkeletonRadius };
