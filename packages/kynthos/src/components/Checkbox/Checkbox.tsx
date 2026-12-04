import { Check, Minus } from 'lucide-react';
import { Checkbox as CheckboxPrimitive } from 'radix-ui';
import * as React from 'react';
import { cn } from '../../lib/cn';

// 视觉约定：
// - 选中态读 Radix 写在根按钮上的 aria-checked="true"；
// - mixed 态的 aria-checked 是 "mixed"，aria-checked 变体命中不了，
//   所以另挂 data-indeterminate 布尔属性，用裸 data 变体上底色
//   （禁止方括号形式的 data-state 任意变体，lint 会拦）。
// - 未选中 hover 才加强边框；选中 / mixed hover 换 accent-hover 填充，
//   排除 disabled、invalid 与选中态，避免几组选择器互相打架。
// - 16px 的视觉方框（含 1px 边框）上再铺一层向外扩 6px 的透明热区：
//   控件 padding box 是 14px，14 + 6 + 6 = 26px，超过 WCAG 2.5.8 的 24px 下限；
//   label 行本身也是点击目标，触控热区只会更大。
const checkboxClasses =
  'kynthos-checkbox k:relative k:inline-flex k:size-4 k:shrink-0 k:items-center k:justify-center k:rounded-chip k:border k:border-line-control k:bg-field k:text-on-accent k:outline-none k:transition k:duration-base k:ease-out-strong k:not-disabled:active:scale-95 k:hover:not-disabled:not-aria-checked:not-data-indeterminate:not-aria-invalid:border-ink-3 k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:disabled:cursor-not-allowed k:disabled:opacity-50 k:aria-checked:border-accent k:aria-checked:bg-accent k:aria-checked:text-on-accent k:aria-checked:not-disabled:hover:bg-accent-hover k:aria-invalid:border-danger-ink k:aria-invalid:aria-checked:border-danger-ink k:aria-invalid:data-indeterminate:border-danger-ink k:data-indeterminate:border-accent k:data-indeterminate:bg-accent k:data-indeterminate:text-on-accent k:data-indeterminate:not-disabled:hover:bg-accent-hover k:motion-reduce:transition-none';

type CheckboxProps = Omit<React.ComponentProps<typeof CheckboxPrimitive.Root>, 'className'> & {
  /** 标签文字。省略时调用方必须用 aria-label 提供可访问名。 */
  label?: React.ReactNode;
  /** 方框下方的说明文字，进入 aria-describedby，不进入可访问名。 */
  description?: string;
  /** 受控的 mixed 展示：true 时 aria-checked="mixed" 并显示减号；优先于 checked。 */
  indeterminate?: boolean;
  /** 追加到最外层元素：有 label/description 时是字段容器，否则是方框本身。 */
  className?: string;
};

function Checkbox({
  className,
  label,
  description,
  indeterminate = false,
  checked,
  defaultChecked,
  onCheckedChange,
  id,
  'aria-describedby': ariaDescribedBy,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  ...props
}: CheckboxProps) {
  const baseId = React.useId();
  const controlId = id ?? `${baseId}-control`;
  const descriptionId = `${baseId}-description`;
  const labelId = `${baseId}-label`;
  // 未受控的 defaultChecked="indeterminate" 只描述首屏：用户第一次交互后
  // Radix 会落到明确的 true/false，图标也要离开 Minus，所以记一个交互标记。
  const [hasInteracted, setHasInteracted] = React.useState(false);
  const isIndeterminate =
    indeterminate ||
    checked === 'indeterminate' ||
    (checked === undefined &&
      !indeterminate &&
      defaultChecked === 'indeterminate' &&
      !hasInteracted);

  const hasLabel = label !== undefined && label !== null;
  const describedBy =
    [ariaDescribedBy, description ? descriptionId : null].filter(Boolean).join(' ') || undefined;
  // label 与控件是同级元素，用 htmlFor 指向控件 id（控件始终有 id，缺省时
  // useId 兜底）；再用 aria-labelledby 指回标签文字，保证可访问名。
  // 这样 Radix 的隐藏 input 不会和按钮一起变成 label 的后代。
  // 调用方自带 aria-label / aria-labelledby 时不覆盖。
  const labelledBy = hasLabel && !ariaLabel && !ariaLabelledBy ? labelId : ariaLabelledBy;

  const control = (
    <CheckboxPrimitive.Root
      id={controlId}
      {...props}
      checked={indeterminate ? 'indeterminate' : checked}
      defaultChecked={indeterminate ? undefined : defaultChecked}
      onCheckedChange={(next) => {
        setHasInteracted(true);
        onCheckedChange?.(next);
      }}
      aria-describedby={describedBy}
      aria-label={ariaLabel}
      aria-labelledby={labelledBy}
      data-slot="checkbox"
      data-indeterminate={isIndeterminate || undefined}
      // className 归最外层元素：没有字段容器时直接落在方框上。
      className={cn(checkboxClasses, !hasLabel && !description ? className : undefined)}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="k:grid k:place-items-center"
      >
        {isIndeterminate ? (
          <Minus className="k:size-3" strokeWidth={3} aria-hidden="true" />
        ) : (
          <Check className="k:size-3" strokeWidth={3} aria-hidden="true" />
        )}
      </CheckboxPrimitive.Indicator>
      <span data-slot="checkbox-hit-area" aria-hidden="true" className="k:absolute k:-inset-1.5" />
    </CheckboxPrimitive.Root>
  );

  if (!hasLabel && !description) {
    return control;
  }

  return (
    <div
      data-slot="checkbox-field"
      className={cn('kynthos-checkbox-field k:grid k:min-w-0 k:gap-1', className)}
    >
      {hasLabel ? (
        // 控件与 label 同级：htmlFor 把标签文字的点击交给控件，
        // label 不再是按钮与 Radix 隐藏 input 的祖先。
        <div className="k:flex k:min-w-0 k:items-center k:gap-2">
          {control}
          <label id={labelId} htmlFor={controlId} className="k:min-w-0 k:text-sm k:text-ink">
            {label}
          </label>
        </div>
      ) : (
        control
      )}
      {description ? (
        <span id={descriptionId} className={cn('k:text-xs k:text-ink-3', hasLabel && 'k:pl-6')}>
          {description}
        </span>
      ) : null}
    </div>
  );
}

export { Checkbox };
export type { CheckboxProps };
