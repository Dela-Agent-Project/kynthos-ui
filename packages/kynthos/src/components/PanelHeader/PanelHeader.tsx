import { cva, type VariantProps } from 'class-variance-authority';
import type * as React from 'react';
import { cn } from '../../lib/cn';

// 面板顶部栏只负责三件事：横向排布、固定高度、可选的底部分隔线。
// 标题层级与操作按钮由调用方提供，组件不插入 heading 或按钮。
// 稳定类名与 data-* 反射是主题覆盖钩子（AGENTS.md 第 5 节）。
const panelHeaderVariants = cva(
  'kynthos-panel-header k:flex k:shrink-0 k:items-center',
  {
    variants: {
      variant: {
        bordered: 'k:gap-2 k:border-b k:border-line k:px-3',
        plain: 'k:gap-1 k:px-2',
      },
      size: {
        // 高度只走控件档 token：md = 40px，lg = 48px。
        md: 'k:h-control-lg',
        lg: 'k:h-control-xl',
      },
    },
    defaultVariants: {
      variant: 'bordered',
      size: 'md',
    },
  },
);

type PanelHeaderProps = React.ComponentProps<'header'> &
  VariantProps<typeof panelHeaderVariants>;

function PanelHeader({ className, variant, size, ...props }: PanelHeaderProps) {
  return (
    <header
      {...props}
      className={cn(panelHeaderVariants({ variant, size }), className)}
      data-slot="panel-header"
      data-variant={variant ?? 'bordered'}
      data-size={size ?? 'md'}
    />
  );
}

export { PanelHeader, panelHeaderVariants };
export type { PanelHeaderProps };
