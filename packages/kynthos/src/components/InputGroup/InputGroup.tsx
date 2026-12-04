import * as React from 'react';
import { cn } from '../../lib/cn';

// 组合型输入组：把单个输入控件与前后缀文本装进一条相连的行。
// astryx 让每个兼容输入读 InputGroupContext 自行去掉边框与圆角；
// Kynthos 组件之间不互相 import，改为在行容器上用 `*:` 变体统一清除
// 直接子元素的边框、圆角与阴影（`:is(.row > *)` 的特异性高于子元素自己的
// 工具类），子元素内部的底色与文字不受影响。
//
// 取舍（v1）：
// - 成员必须是「自身即绘制表面」的单行控件（Input、Button、InputGroupText）。
//   NumberInput / Typeahead 这类外层还有一层带边框容器的组件不会被清理，
//   放进组里会出现双层边框，文档已注明。
// - 组上的 isDisabled 只负责视觉与 aria-disabled；原生 input/button 子元素
//   会被克隆补上 disabled，自研组件需要调用方自己传 isDisabled/disabled。
// - 焦点环画在整行（focus-within），行内成员的独立焦点环被清除，保证环完整
//   可见；astryx 是让聚焦成员抬高层级，效果等价。
// - 分隔线画在 InputGroupText 内层，由组在克隆时按位置告诉它画哪一侧
//   （Tailwind 的 divide-x 用 :where() 展开，特异性为 0，会被 `*:border-0` 清掉）。
// - labelTooltip 未做。
export type InputGroupSize = 'sm' | 'md' | 'lg';
export type InputGroupStatusType = 'error' | 'warning' | 'success';

export interface InputGroupStatus {
  type: InputGroupStatusType;
  message?: React.ReactNode;
}

type GroupContextValue = {
  size: InputGroupSize;
  isDisabled: boolean;
};

const InputGroupContext = React.createContext<GroupContextValue>({
  size: 'md',
  isDisabled: false,
});

const rowSizeClasses: Record<InputGroupSize, string> = {
  sm: 'k:h-control-sm',
  md: 'k:h-control-md',
  lg: 'k:h-control-lg k:rounded-card',
};

const statusColorClasses: Record<InputGroupStatusType, string> = {
  error: 'k:text-danger-ink',
  warning: 'k:text-warning-ink',
  success: 'k:text-success-ink',
};

type InputGroupProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  /** 组标签，始终渲染；isLabelHidden 只做视觉隐藏。 */
  label: React.ReactNode;
  /** 组内成员：InputGroupText、Input、NumberInput、Button 等单行控件。 */
  children: React.ReactNode;
  /** 标签下方的说明文字，进入 aria-describedby。 */
  description?: React.ReactNode;
  isLabelHidden?: boolean;
  isOptional?: boolean;
  isRequired?: boolean;
  /** 整组禁用：视觉 + aria-disabled；原生 input/button 子元素同时补 disabled。 */
  isDisabled?: boolean;
  /** 禁用原因，写入行容器的 title。 */
  disabledMessage?: string;
  /** 组内成员的默认高度档。成员自己的 size 要与它一致。 */
  size?: InputGroupSize;
  /** 校验状态；消息展示在行下方。行边框不随状态改变，由 data-status 供主题使用。 */
  status?: InputGroupStatus;
  /** 整个字段的宽度：数字按像素，字符串原样使用。 */
  width?: number | string;
};

function withNativeDisabled(children: React.ReactNode, isDisabled: boolean): React.ReactNode {
  if (!isDisabled) return children;
  return React.Children.map(children, (child) => {
    if (!React.isValidElement<{ disabled?: boolean }>(child)) return child;
    // 只处理原生控件；自研组件的禁用状态由调用方自己传。
    if (child.type !== 'input' && child.type !== 'button') return child;
    return React.cloneElement(child, { disabled: true });
  });
}

// 依据位置给 InputGroupText 指定分隔线画在哪一侧：最后一个画起始侧（后缀），
// 其余画结束侧（前缀）。非 InputGroupText 的子元素原样返回。
function withDividers(children: React.ReactNode): React.ReactNode {
  const items = React.Children.toArray(children);
  return items.map((child, index) => {
    if (!React.isValidElement(child) || child.type !== InputGroupText) return child;
    const divider: InputGroupTextDivider = index === items.length - 1 ? 'start' : 'end';
    return React.cloneElement(child as React.ReactElement<InputGroupTextProps>, { divider });
  });
}

function InputGroup({
  label,
  children,
  description,
  isLabelHidden = false,
  isOptional = false,
  isRequired = false,
  isDisabled = false,
  disabledMessage,
  size = 'md',
  status,
  width,
  className,
  style,
  ...rest
}: InputGroupProps) {
  const baseId = React.useId();
  const labelId = `${baseId}-label`;
  const descriptionId = `${baseId}-description`;
  const messageId = `${baseId}-message`;
  const requiredId = `${baseId}-required`;

  const isError = status?.type === 'error';
  // role=group 不支持 aria-required（axe aria-allowed-attr）；必填通过隐藏描述
  // 文字传达，可见星号保持 aria-hidden。
  const describedBy = [
    description ? descriptionId : null,
    status?.message != null && status.message !== '' ? messageId : null,
    isRequired ? requiredId : null,
  ]
    .filter(Boolean)
    .join(' ');

  const contextValue = React.useMemo<GroupContextValue>(
    () => ({ size, isDisabled }),
    [size, isDisabled],
  );

  const rootStyle: React.CSSProperties = {
    ...(width != null ? { width: typeof width === 'number' ? `${width}px` : width } : {}),
    ...style,
  };

  return (
    <InputGroupContext.Provider value={contextValue}>
      <div
        data-slot="input-group"
        data-size={size}
        data-status={status?.type}
        data-disabled={isDisabled || undefined}
        className={cn('kynthos-input-group k:grid k:min-w-0 k:gap-1.5', className)}
        style={rootStyle}
        {...rest}
      >
        <div className="k:flex k:flex-wrap k:items-baseline k:gap-1">
          <label
            id={labelId}
            className={cn(
              'k:text-sm k:font-medium k:text-ink',
              isLabelHidden ? 'k:sr-only' : undefined,
            )}
          >
            {label}
          </label>
          {isRequired ? (
            <span aria-hidden="true" className="k:text-sm k:text-ink-3">
              *
            </span>
          ) : isOptional ? (
            <span className="k:text-xs k:text-ink-3">Optional</span>
          ) : null}
        </div>
        {description ? (
          <span id={descriptionId} className="k:text-xs k:text-ink-3">
            {description}
          </span>
        ) : null}
        {isRequired ? (
          <span id={requiredId} className="k:sr-only">
            Required
          </span>
        ) : null}
        <div
          role="group"
          aria-labelledby={labelId}
          aria-describedby={describedBy || undefined}
          aria-disabled={isDisabled || undefined}
          title={isDisabled ? disabledMessage : undefined}
          data-slot="input-group-row"
          data-invalid={isError || undefined}
          data-status={status?.type}
          className={cn(
            'kynthos-input-group-row k:flex k:w-full k:min-w-0 k:items-stretch k:overflow-hidden k:rounded-control k:border k:border-line-control k:bg-field k:transition k:duration-base k:ease-out-strong k:motion-reduce:transition-none',
            rowSizeClasses[size],
            // 行内成员交出边框、圆角与阴影；焦点环改为成员自己的内缩环，
            // 这样聚焦的成员一定带可见环（行 overflow-hidden 会裁掉外扩环）。
            'k:*:h-full k:*:min-w-0 k:*:rounded-none k:*:border-0 k:*:shadow-none',
            'k:*:focus-visible:outline-2 k:*:focus-visible:outline-solid k:*:focus-visible:-outline-offset-2 k:*:focus-visible:outline-accent',
            !isDisabled && !isError && 'k:hover:border-ink-3',
            isError && 'k:border-danger-ink k:shadow-invalid',
            isDisabled && 'k:bg-inset k:border-line k:*:cursor-not-allowed',
          )}
        >
          {withDividers(withNativeDisabled(children, isDisabled))}
        </div>
        {status?.message != null && status.message !== '' ? (
          <span
            id={messageId}
            role={isError ? 'alert' : 'status'}
            className={cn('k:wrap-anywhere k:text-xs', statusColorClasses[status.type])}
          >
            {status.message}
          </span>
        ) : null}
      </div>
    </InputGroupContext.Provider>
  );
}

InputGroup.displayName = 'InputGroup';

export type InputGroupTextDivider = 'start' | 'end' | 'none';

type InputGroupTextProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  /** 短前缀/后缀，例如 "$"、"https://" 或一个装饰图标。 */
  children: React.ReactNode;
  /** 可选的高度档；默认跟随组。单独使用时需要传。 */
  size?: InputGroupSize;
  /** 分隔线画在起始侧、结束侧还是不画；放在 InputGroup 里时由组按位置覆盖。 */
  divider?: InputGroupTextDivider;
};

// 前缀/后缀文本单元格：外层是行的一个直接子元素（会被行规则清掉边框），
// 内层承载底色、内边距与分隔线，因此首尾位置都正确。
function InputGroupText({
  children,
  size,
  divider = 'none',
  className,
  ...rest
}: InputGroupTextProps) {
  const group = React.useContext(InputGroupContext);
  const resolvedSize = size ?? group.size;
  const paddingClasses: Record<InputGroupSize, string> = {
    sm: 'k:px-2.5 k:text-xs',
    md: 'k:px-3 k:text-sm',
    lg: 'k:px-4 k:text-sm',
  };

  return (
    <div
      data-slot="input-group-text"
      data-divider={divider}
      className={cn('kynthos-input-group-text k:flex k:min-w-0 k:items-stretch', className)}
      {...rest}
    >
      <span
        className={cn(
          'k:flex k:items-center k:gap-1.5 k:bg-inset k:whitespace-nowrap k:text-ink-3',
          paddingClasses[resolvedSize],
          divider === 'start' && 'k:border-s k:border-line-control',
          divider === 'end' && 'k:border-e k:border-line-control',
        )}
      >
        {children}
      </span>
    </div>
  );
}

InputGroupText.displayName = 'InputGroupText';

export { InputGroup, InputGroupText };
export type { InputGroupProps, InputGroupTextProps };
