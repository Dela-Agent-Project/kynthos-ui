import { cloneElement, useId } from 'react';
import type * as React from 'react';
import { cn } from '../../lib/cn';

type FieldControlProps = {
  id?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: React.AriaAttributes['aria-invalid'];
  'aria-labelledby'?: string;
  'aria-required'?: React.AriaAttributes['aria-required'];
};

type FieldProps = Omit<React.ComponentProps<'div'>, 'children'> & {
  /** 标签文字，始终渲染；必填。 */
  label: React.ReactNode;
  /** 控件下方的说明文字，进入 aria-describedby。 */
  hint?: React.ReactNode;
  /** 校验错误文字；存在时给子控件加 aria-invalid 并用 role=alert 播报。 */
  error?: React.ReactNode;
  /** 必填：给子控件加 aria-required，标签旁显示星号。不设置原生 required。 */
  required?: boolean;
  /** 可选标记文字（例如「可选」），仅作可见标注；与 required 同时出现时 required 优先。 */
  optional?: React.ReactNode;
  /** 单个表单控件元素；id 与 aria-* 关联通过 cloneElement 注入。 */
  children: React.ReactElement;
};

function Field({
  label,
  hint,
  error,
  required = false,
  optional,
  children,
  className,
  ...props
}: FieldProps) {
  const baseId = useId();
  const generatedControlId = `${baseId}-control`;
  const labelId = `${baseId}-label`;
  const hintId = `${baseId}-hint`;
  const errorId = `${baseId}-error`;

  // 子控件自带的 id / aria-describedby 优先保留，再叠加 Field 的描述。
  const childProps = children.props as FieldControlProps;
  const controlId = childProps.id ?? generatedControlId;
  const hasError = Boolean(error);
  const describedBy = [
    childProps['aria-describedby'],
    hint ? hintId : null,
    hasError ? errorId : null,
  ]
    .filter(Boolean)
    .join(' ');
  // 用 cloneElement 而不是 Slot：这里必须覆盖子控件已给的 aria-describedby，
  // 把外部说明与 Field 的 hint/error 合并，而不是让其中一方整体胜出。
  // aria-labelledby 让非 <label> 能标注的组合控件（例如 RadioGroup 的
  // role=radiogroup div）也能拿到可访问名；单个可聚焦控件还会通过 label 的
  // htmlFor 关联，两条路径指向同一段可见标签。子控件显式提供的
  // aria-labelledby 优先，避免覆盖调用方自己的命名。
  const control = cloneElement(children as React.ReactElement<FieldControlProps>, {
    id: controlId,
    'aria-describedby': describedBy || undefined,
    'aria-invalid': hasError ? true : childProps['aria-invalid'],
    'aria-labelledby': childProps['aria-labelledby'] ?? labelId,
    'aria-required': required ? true : childProps['aria-required'],
  });

  return (
    <div
      data-slot="field"
      data-invalid={hasError || undefined}
      data-required={required || undefined}
      className={cn('kynthos-field k:grid k:min-w-0 k:gap-1.5', className)}
      {...props}
    >
      <div className="k:flex k:flex-wrap k:items-baseline k:gap-1">
        <label id={labelId} htmlFor={controlId} className="k:text-sm k:font-medium k:text-ink">
          {label}
        </label>
        {required ? (
          <span aria-hidden="true" className="k:text-sm k:text-ink-3">
            *
          </span>
        ) : optional ? (
          <span className="k:text-xs k:text-ink-3">{optional}</span>
        ) : null}
      </div>
      {control}
      {hint ? (
        <span id={hintId} className="k:wrap-anywhere k:text-xs k:text-ink-3">
          {hint}
        </span>
      ) : null}
      {hasError ? (
        <span
          id={errorId}
          role="alert"
          className="k:wrap-anywhere k:text-xs k:text-danger-ink"
        >
          {error}
        </span>
      ) : null}
    </div>
  );
}

export { Field };
export type { FieldProps };
