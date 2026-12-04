import { cva } from 'class-variance-authority';
import type * as React from 'react';
import { cn } from '../../lib/cn';

// 可见错误文字 + 立即播报，只负责这两件事：
// - 输入框的 aria-invalid 与 aria-describedby 由调用方或 Field 负责，本组件不碰任何控件；
// - hint、说明文字不属于这里（Field 的 hint 或普通文本更适合）。
// role 固定 alert，不提供关闭/隐藏逻辑：错误消失时由调用方停止渲染。
const errorTextVariants = cva('kynthos-error-text k:wrap-anywhere k:text-danger-ink', {
  variants: {
    size: {
      xs: 'k:text-xs',
      sm: 'k:text-sm',
    },
  },
  defaultVariants: {
    size: 'xs',
  },
});

type ErrorTextSize = 'xs' | 'sm';

type ErrorTextProps = React.ComponentProps<'p'> & {
  /** 字号档：xs 与 Field 的错误行一致（12px）；sm 用于独立展示、较长的错误文案（14px）。 */
  size?: ErrorTextSize;
};

function ErrorText({ className, size = 'xs', ...props }: ErrorTextProps) {
  return (
    <p
      className={cn(errorTextVariants({ size }), className)}
      {...props}
      // role 与 data-slot 放在展开之后：alert 是组件的契约，不允许被调用方改掉。
      role="alert"
      data-slot="error-text"
      data-size={size}
    />
  );
}

export { ErrorText, errorTextVariants };
export type { ErrorTextProps, ErrorTextSize };
