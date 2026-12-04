import { cva, type VariantProps } from 'class-variance-authority';
import { Loader2 } from 'lucide-react';
import { Slot } from 'radix-ui';
import * as React from 'react';
import { cn } from '../../lib/cn';

// 变体词汇与 Input/Select 共用：primary / secondary / outline / ghost / danger / link。
// 稳定类名 + data-* 反射是主题覆盖钩子（AGENTS.md 第 5 节）。
const buttonVariants = cva(
  'kynthos-button k:relative k:inline-flex k:shrink-0 k:select-none k:items-center k:justify-center k:gap-1.5 k:whitespace-nowrap k:rounded-control k:font-medium k:transition k:duration-base k:ease-out-strong k:outline-none k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:active:scale-95 k:disabled:cursor-not-allowed k:disabled:opacity-50 k:motion-reduce:transition-none',
  {
    variants: {
      variant: {
        primary: 'k:bg-accent k:text-on-accent k:shadow-inset-highlight k:not-disabled:hover:bg-accent-hover',
        secondary: 'k:bg-fill k:text-ink k:not-disabled:hover:bg-line-strong',
        outline: 'k:bg-surface k:text-ink k:shadow-btn k:not-disabled:hover:bg-hover',
        ghost: 'k:text-ink-2 k:not-disabled:hover:bg-hover k:not-disabled:hover:text-ink',
        danger: 'k:bg-danger k:text-on-danger k:shadow-inset-highlight k:not-disabled:hover:bg-danger-hover',
        link: 'k:text-accent-ink k:underline-offset-4 k:not-disabled:hover:underline',
      },
      size: {
        '2xs': 'k:h-control-2xs k:gap-1 k:px-2 k:text-xs',
        xs: 'k:h-control-xs k:gap-1 k:px-2 k:text-xs',
        sm: 'k:h-control-sm k:px-2.5 k:text-xs',
        md: 'k:h-control-md k:px-3 k:text-sm',
        lg: 'k:h-control-lg k:rounded-card k:px-4 k:text-sm',
        xl: 'k:h-control-xl k:rounded-card k:px-5 k:text-base',
        'icon-2xs': 'k:size-control-2xs k:rounded-chip',
        'icon-xs': 'k:size-control-xs k:rounded-chip',
        'icon-sm': 'k:size-control-sm',
        'icon-md': 'k:size-control-md',
        'icon-lg': 'k:size-control-lg k:rounded-card',
        'icon-xl': 'k:size-control-xl k:rounded-card',
      },
    },
    compoundVariants: [
      { variant: 'link', className: 'k:active:scale-100' },
      {
        variant: 'ghost',
        size: ['icon-2xs', 'icon-xs', 'icon-sm', 'icon-md', 'icon-lg', 'icon-xl'],
        className:
          'k:text-ink-3 k:aria-pressed:bg-selected k:aria-pressed:text-ink',
      },
    ],
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
);

type ButtonSize = NonNullable<VariantProps<typeof buttonVariants>['size']>;
type IconSize = Extract<ButtonSize, `icon-${string}`>;

type ButtonBaseProps = Omit<React.ComponentProps<'button'>, 'children'> &
  Omit<VariantProps<typeof buttonVariants>, 'size'> & {
    children?: React.ReactNode;
    asChild?: boolean;
    /** 加载中：保持焦点、阻止重复提交、用 aria-busy 播报；不是 disabled。 */
    isLoading?: boolean;
    /** 禁用原因：作为可见 title 与 sr-only 描述，说明为什么不能点。 */
    disabledMessage?: string;
  };

type ButtonProps = ButtonBaseProps &
  (
    | { size?: Exclude<ButtonSize, IconSize> }
    | ({ size: IconSize } & ({ 'aria-label': string } | { 'aria-labelledby': string }))
  );

function Button({
  className,
  variant,
  size,
  asChild = false,
  isLoading = false,
  disabledMessage,
  disabled,
  title,
  'aria-describedby': ariaDescribedBy,
  'aria-disabled': ariaDisabled,
  onClick,
  onClickCapture,
  tabIndex,
  children,
  type,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot.Root : 'button';
  const reasonId = React.useId();
  // Slot 只接受一个子元素，asChild 无法追加描述节点；此时仍保留 title。
  const showReason = !asChild && disabled === true && disabledMessage !== undefined;
  const describedBy =
    [showReason ? reasonId : null, ariaDescribedBy].filter(Boolean).join(' ') || undefined;
  // asChild 把按钮样式合到链接等元素上，原生的 disabled 不会生效，还会在
  // <a> 上留下无效属性。用 aria-disabled + 移出 Tab 序 + 捕获阶段拦截激活，
  // 再加 inert 让浏览器层面的点击、导航与焦点一并失效。
  const blocksChildActivation = asChild && disabled === true;

  return (
    <Comp
      {...props}
      disabled={asChild ? undefined : disabled}
      className={cn(buttonVariants({ variant, size }), className)}
      data-slot="button"
      data-variant={variant ?? 'primary'}
      data-size={size ?? 'md'}
      data-loading={isLoading || undefined}
      data-disabled={disabled || undefined}
      aria-busy={isLoading || undefined}
      aria-describedby={describedBy}
      aria-disabled={blocksChildActivation ? true : ariaDisabled}
      inert={blocksChildActivation || undefined}
      tabIndex={blocksChildActivation ? -1 : tabIndex}
      title={disabledMessage ?? title}
      type={asChild ? undefined : (type ?? 'button')}
      onClickCapture={(event) => {
        onClickCapture?.(event);
        if (blocksChildActivation) {
          event.preventDefault();
          event.stopPropagation();
        }
      }}
      onClick={(event) => {
        if (isLoading) {
          event.preventDefault();
          return;
        }
        onClick?.(event);
      }}
    >
      {asChild ? (
        children
      ) : (
        <>
          {isLoading ? (
            // 绝对居中，不占布局宽度；下方内容用透明度隐藏但保留尺寸与可访问名，
            // 因此 loading 前后按钮宽度一致。
            <Loader2
              className="k:pointer-events-none k:absolute k:inset-0 k:m-auto k:size-3.5 k:animate-spin"
              aria-hidden="true"
            />
          ) : null}
          <span
            className={cn(
              'k:inline-flex k:items-center k:justify-center k:gap-1.5',
              isLoading && 'k:opacity-0',
            )}
            data-slot="button-content"
          >
            {children}
          </span>
          {isLoading ? (
            <span className="k:sr-only" role="status">
              Loading
            </span>
          ) : null}
          {showReason ? (
            // aria-hidden 让它不进可访问名（按钮名只应是可见文字），但仍可被
            // aria-describedby 引用为描述；这正是「不可见描述」的标准用法。
            <span id={reasonId} className="k:sr-only" aria-hidden="true">
              {disabledMessage}
            </span>
          ) : null}
        </>
      )}
    </Comp>
  );
}

export { Button, buttonVariants };
export type { ButtonProps };
