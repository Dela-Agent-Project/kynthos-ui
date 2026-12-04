import { cva, type VariantProps } from 'class-variance-authority';
import type * as React from 'react';
import { cn } from '../../lib/cn';

// 变体词汇与 Input 对齐：outline 是带控件边框的默认形态，ghost 去掉边框、
// 只用底色反馈。错误态由原生 aria-invalid 触发，Field 负责把它注入子控件。
// 与 Input 的差别只在高度：textarea 的高度由内容决定，size 因此控制内边距、
// 字号与最小高度，而不是 h-control-* 的固定高度。
// 与 Input 一致：触屏下字号提到 16px，避免 iOS Safari 聚焦时自动放大页面。
const textareaVariants = cva(
  'kynthos-textarea k:block k:w-full k:min-w-0 k:resize-y k:rounded-control k:border k:bg-transparent k:text-ink k:pointer-coarse:text-base k:transition k:duration-base k:ease-out-strong k:outline-none k:placeholder:text-ink-3 k:selection:bg-selection k:selection:text-selection-fg k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:disabled:cursor-not-allowed k:disabled:opacity-50 k:read-only:cursor-default k:read-only:bg-inset k:aria-invalid:border-danger-ink k:aria-invalid:shadow-invalid k:motion-reduce:transition-none',
  {
    variants: {
      variant: {
        // hover 把控件边界从 line-control 加强到 ink-3；启用禁用时不响应 hover，
        // 避免给出「还能操作」的假信号。错误边框在 hover 时保持不变。
        outline:
          'k:border-line-control k:bg-field k:hover:border-ink-3 k:disabled:hover:border-line-control k:aria-invalid:hover:border-danger-ink',
        ghost:
          'k:border-transparent k:bg-transparent k:hover:bg-hover k:disabled:hover:bg-transparent',
      },
      // resize-y 只允许纵向拖动：横向拖动会把控件撑出容器宽度，破坏表单布局。
      // 调用方需要固定高度时用 className 覆盖成 resize-none。
      // 不实现 autoResize：它要在每次输入后读取 scrollHeight 再写内联高度，
      // 与受控 value 的程序化修改和 SSR 首帧冲突，也会在长表单里反复触发布局；
      // 原生纵向 resize 已经把高度控制权交给用户。
      size: {
        sm: 'k:min-h-20 k:px-2.5 k:py-1.5 k:text-xs',
        md: 'k:min-h-24 k:px-3 k:py-2 k:text-sm',
        lg: 'k:min-h-28 k:rounded-card k:px-4 k:py-2.5 k:text-sm',
      },
    },
    defaultVariants: {
      variant: 'outline',
      size: 'md',
    },
  },
);

// textarea 没有原生 size 属性，Omit 仅用于和 Input 的类型写法保持一致。
type TextareaProps = Omit<React.ComponentProps<'textarea'>, 'size'> &
  VariantProps<typeof textareaVariants>;

function Textarea({ className, variant, size, ...props }: TextareaProps) {
  return (
    <textarea
      data-slot="textarea"
      data-variant={variant ?? 'outline'}
      data-size={size ?? 'md'}
      className={cn(textareaVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export { Textarea, textareaVariants };
export type { TextareaProps };
