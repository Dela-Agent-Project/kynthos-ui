import { cva, type VariantProps } from 'class-variance-authority';
import type * as React from 'react';
import { cn } from '../../lib/cn';

// 变体词汇与 Button 对齐：outline 是带控件边框的默认形态，ghost 去掉边框、
// 只用底色反馈。错误态由原生 aria-invalid 触发，Field 负责把它注入子控件。
// 触屏（pointer: coarse）下字号统一提到 16px：iOS Safari 在聚焦字号小于 16px
// 的输入框时会自动放大页面，且放大后不会自动缩回，破坏整页布局。
const inputVariants = cva(
  'kynthos-input k:w-full k:min-w-0 k:rounded-control k:border k:bg-transparent k:py-0 k:text-ink k:pointer-coarse:text-base k:transition k:duration-base k:ease-out-strong k:outline-none k:placeholder:text-ink-3 k:selection:bg-selection k:selection:text-selection-fg k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:disabled:cursor-not-allowed k:disabled:opacity-50 k:read-only:cursor-default k:read-only:bg-inset k:aria-invalid:border-danger-ink k:aria-invalid:shadow-invalid k:motion-reduce:transition-none',
  {
    variants: {
      variant: {
        // hover 把控件边界从 line-control 加强到 ink-3；line / line-strong 在亮色下更浅，不适合作为增强方向。
        // 禁用时不响应 hover，避免给出“还能操作”的假信号。
        outline:
          'k:border-line-control k:bg-field k:hover:border-ink-3 k:disabled:hover:border-line-control k:aria-invalid:hover:border-danger-ink',
        ghost:
          'k:border-transparent k:bg-transparent k:hover:bg-hover k:disabled:hover:bg-transparent',
      },
      size: {
        sm: 'k:h-control-sm k:px-2.5 k:text-xs',
        md: 'k:h-control-md k:px-3 k:text-sm',
        lg: 'k:h-control-lg k:rounded-card k:px-4 k:text-sm',
      },
    },
    defaultVariants: {
      variant: 'outline',
      size: 'md',
    },
  },
);

type InputProps = Omit<React.ComponentProps<'input'>, 'size'> &
  VariantProps<typeof inputVariants>;

function Input({ className, variant, size, ...props }: InputProps) {
  return (
    <input
      data-slot="input"
      data-variant={variant ?? 'outline'}
      data-size={size ?? 'md'}
      className={cn(inputVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export { Input, inputVariants };
export type { InputProps };
