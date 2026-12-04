import { cva } from 'class-variance-authority';
import type * as React from 'react';
import { RadioGroup as RadioGroupPrimitive } from 'radix-ui';
import { cn } from '../../lib/cn';

// 组合式 API：Root 只管组的语义与选择状态，Item 只管一个 16px 的圆点。
// 可见文字由调用方用原生 <label> 组合（demo 里演示），Item 不带 children。
// 语义全部沿用 Radix：
// - orientation 默认 vertical，方向键只响应上下；horizontal 时只响应左右；
// - loop 默认 true，方向键从最后一个可用项继续会绕回第一个；
// - 方向键把焦点移到某一项时会顺带选中它（Radix 在焦点落定时补一次 click）；
// - Space 选中；Enter 被 Radix 拦下，不会误触发表单提交。
// 稳定类名 + data-* 反射是主题覆盖钩子（AGENTS.md 第 5 节）。

const radioGroupVariants = cva('kynthos-radio-group k:group/radio-group k:min-w-0', {
  variants: {
    orientation: {
      vertical: 'k:grid k:gap-2',
      horizontal: 'k:flex k:flex-wrap k:items-start k:gap-x-4 k:gap-y-2',
    },
  },
  defaultVariants: {
    orientation: 'vertical',
  },
});

type RadioGroupProps = React.ComponentProps<typeof RadioGroupPrimitive.Root>;

function RadioGroup({
  className,
  orientation = 'vertical',
  ...props
}: RadioGroupProps) {
  return (
    <RadioGroupPrimitive.Root
      data-slot="radio-group"
      data-orientation={orientation}
      orientation={orientation}
      className={cn(radioGroupVariants({ orientation }), className)}
      {...props}
    />
  );
}

// 圆点的全部外观都在这里：16px 圆、line-control 边框、field 底。
// 可见圆点（含 1px 边框）外再铺一层向外扩 6px 的透明热区：控件 padding box
// 是 14px，14 + 6 + 6 = 26px，超过 WCAG 2.5.8 的 24px 下限；
// label 行本身也是点击目标，实际可点范围只会更大。
// 选中靠 aria-checked（Radix 设置），错误靠 aria-invalid（调用方设置）。
// 组级错误由根元素上的 aria-invalid 经 group-aria-invalid 传递到每个 Item；
// 这样 Field 的 error 注入到根上时，圆点也一起变红。选中项还要一条同时带
// aria-checked 的组合规则，否则单选本身的 accent 边框会和错误边框同权重、
// 在生成顺序里压过错误色，出现“组已标错、选中项仍是正常蓝”的分裂状态。
// Item 是 <button role="radio">：原生 <label> 只能扩大点击区域，
// 不会给按钮提供可访问名，所以调用方要用 aria-labelledby 指向可见文字。
const radioItemClassName =
  'kynthos-radio k:relative k:inline-flex k:size-4 k:shrink-0 k:cursor-pointer k:items-center k:justify-center k:rounded-full k:border k:border-line-control k:bg-field k:transition k:duration-base k:ease-out-strong k:outline-none k:not-disabled:hover:bg-hover-strong k:aria-checked:border-accent k:aria-invalid:border-danger-ink k:aria-checked:aria-invalid:border-danger-ink k:group-aria-invalid/radio-group:border-danger-ink k:group-aria-invalid/radio-group:aria-checked:border-danger-ink k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:disabled:cursor-not-allowed k:disabled:opacity-50 k:motion-reduce:transition-none';

type RadioGroupItemProps = Omit<
  React.ComponentProps<typeof RadioGroupPrimitive.Item>,
  'children'
>;

function RadioGroupItem({ className, ...props }: RadioGroupItemProps) {
  return (
    <RadioGroupPrimitive.Item
      data-slot="radio-group-item"
      className={cn(radioItemClassName, className)}
      {...props}
    >
      <RadioGroupPrimitive.Indicator
        data-slot="radio-group-indicator"
        className="kynthos-radio-indicator k:block k:size-2 k:rounded-full k:bg-accent"
      />
      {/* 纯指针命中层：视觉上透明，不进可访问树，也不参与可访问名。 */}
      <span
        data-slot="radio-group-hit-area"
        aria-hidden="true"
        className="k:absolute k:-inset-1.5"
      />
    </RadioGroupPrimitive.Item>
  );
}

export { RadioGroup, RadioGroupItem, radioGroupVariants };
export type { RadioGroupProps, RadioGroupItemProps };
