import { cva } from 'class-variance-authority';
import { Switch as SwitchPrimitive } from 'radix-ui';
import * as React from 'react';
import { cn } from '../../lib/cn';

// 尺寸词汇与 Button/Input 对齐：sm / md 两档。
// 轨道高度 16/20px，宽度 28/36px；内边距 p-0.5 固定 2px，拇指 12/16px，
// 因此两种尺寸的行程恰好是 12px（translate-x-3）与 16px（translate-x-4）。
// 选中/未选中用 Radix 写在根节点上的 aria-checked 判定：
// - 自身颜色：aria-checked:bg-accent
// - 拇指：group-aria-checked: 变体（祖先 .group[aria-checked="true"]），
//   不用 Radix 的 state data 属性的任意值变体——lint 纪律禁止任意值。
const switchVariants = cva(
  'kynthos-switch k:group k:inline-flex k:shrink-0 k:cursor-pointer k:items-center k:rounded-full k:bg-line-control k:p-0.5 k:outline-none k:transition k:duration-base k:ease-out-strong k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:aria-checked:bg-accent k:not-disabled:hover:bg-ink-3 k:aria-checked:not-disabled:hover:bg-accent-hover k:not-disabled:active:scale-95 k:disabled:cursor-not-allowed k:disabled:opacity-50 k:motion-reduce:transition-none',
  {
    variants: {
      size: {
        sm: 'k:h-4 k:w-7',
        md: 'k:h-5 k:w-9',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  },
);

// 拇指的颜色与位移都挂在 group-aria-checked 上：未选中的拇指用 bg-surface，
// 选中后换成 --on-accent（压在强填充上的反差内容色），保证两种主题下都看得清。
const switchThumbVariants = cva(
  'kynthos-switch-thumb k:pointer-events-none k:block k:rounded-full k:bg-surface k:shadow-hairline k:transition-transform k:duration-base k:ease-out-strong k:group-aria-checked:bg-on-accent k:motion-reduce:transition-none',
  {
    variants: {
      size: {
        sm: 'k:size-3 k:group-aria-checked:translate-x-3',
        md: 'k:size-4 k:group-aria-checked:translate-x-4',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  },
);

// 接受 Radix Root 的全部开关 props（checked/defaultChecked/onCheckedChange/
// disabled/required/name/value 以及原生 button 属性）。
// 有意去掉 children 与 asChild：Root 必须渲染我们自己的 Thumb，把样式合并到
// 任意子元素会破坏开关结构。
type SwitchBaseProps = Omit<
  React.ComponentProps<typeof SwitchPrimitive.Root>,
  'children' | 'asChild'
> & {
  /** 可见标签；提供后文字以原生 <label> 通过 htmlFor 关联到开关按钮。 */
  label?: React.ReactNode;
  /** 标签下方的说明文字，进入 aria-describedby，不参与可访问名。 */
  description?: string;
  /** 轨道尺寸档，词汇与 Button/Input 的 sm/md 一致。 */
  size?: 'sm' | 'md';
};

// 没有可见标签时必须由 aria-label 命名，类型层直接要求，运行时不兜底。
type SwitchProps = SwitchBaseProps &
  (
    | { label: React.ReactNode }
    | { label?: undefined; 'aria-label': string }
  );

function Switch({
  label,
  description,
  size = 'md',
  className,
  id,
  disabled,
  required,
  'aria-describedby': ariaDescribedBy,
  'aria-required': ariaRequired,
  ...props
}: SwitchProps) {
  const baseId = React.useId();
  const controlId = id ?? baseId;
  const descriptionId = `${baseId}-description`;
  // 调用方传入的 aria-describedby 优先保留，再叠加 description。
  const describedBy =
    [ariaDescribedBy, description ? descriptionId : null]
      .filter(Boolean)
      .join(' ') || undefined;

  const control = (
    <SwitchPrimitive.Root
      {...props}
      id={controlId}
      disabled={disabled}
      aria-describedby={describedBy}
      // 关闭也是一种回答：required 只表达给读屏，不落到 Radix 的隐藏 input，
      // 因此不会让未开启的开关阻止原生表单提交。
      aria-required={ariaRequired ?? (required || undefined)}
      data-slot="switch"
      data-size={size}
      className={switchVariants({ size })}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        data-size={size}
        className={switchThumbVariants({ size })}
      />
    </SwitchPrimitive.Root>
  );

  return (
    <div
      data-slot="switch-field"
      data-size={size}
      data-disabled={disabled || undefined}
      className={cn(
        'kynthos-switch-field k:grid k:w-fit k:max-w-full k:gap-1.5',
        className,
      )}
    >
      {label != null ? (
        // 控件与 label 是同级元素：label 用 htmlFor 指向按钮 id，点文字仍然
        // 切换开关，但 Radix 的隐藏 input 不会和按钮一起变成 label 的后代。
        <div className="k:flex k:w-fit k:max-w-full k:items-center k:gap-2">
          {control}
          <label
            htmlFor={controlId}
            className={cn(
              // 触屏下把文字标签变成 44px 高的居中点击区：轨道本身保持 20px
              // 视觉不变，但点标签任意位置都能切换。桌面端不生效。
              'k:wrap-anywhere k:text-sm k:text-ink k:pointer-coarse:inline-flex k:pointer-coarse:min-h-11 k:pointer-coarse:items-center',
              disabled ? 'k:cursor-not-allowed' : 'k:cursor-pointer',
            )}
          >
            {label}
          </label>
        </div>
      ) : (
        control
      )}
      {description ? (
        <span id={descriptionId} className="k:wrap-anywhere k:text-xs k:text-ink-3">
          {description}
        </span>
      ) : null}
    </div>
  );
}

export { Switch, switchThumbVariants, switchVariants };
export type { SwitchProps };
