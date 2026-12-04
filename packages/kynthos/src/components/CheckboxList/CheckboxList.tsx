import * as React from 'react';
import { cn } from '../../lib/cn';
import { Checkbox } from '../Checkbox/Checkbox';

// 组合型组件（AGENTS.md 第 2 节登记例外）：CheckboxList 组合 Checkbox 成组。
// Field 把 id/aria-* 注入单个表单控件，不适合多行的复选组，因此组标签、
// 说明与状态由本组件内联实现（视觉与 Field/NumberInput 的字段外壳一致）。
//
// v1 边界：不做 changeAction 的乐观更新与行内 spinner；align（start/first-line）
// 未做，行内容统一按顶部对齐；isReadOnly 通过阻止变更 + aria-readonly 表达，
// 视觉不淡化（与 astryx 一致）。
export type CheckboxListStatusType = 'error' | 'warning' | 'success';
export type CheckboxListDensity = 'compact' | 'balanced' | 'spacious';

export interface CheckboxListStatus {
  type: CheckboxListStatusType;
  message?: React.ReactNode;
}

type CheckboxListContextValue = {
  selected: ReadonlySet<string>;
  isDisabled: boolean;
  isReadOnly: boolean;
  toggle: (value: string, checked: boolean) => void;
};

const CheckboxListContext = React.createContext<CheckboxListContextValue | null>(null);

const statusColorClasses: Record<CheckboxListStatusType, string> = {
  error: 'k:text-danger-ink',
  warning: 'k:text-warning-ink',
  success: 'k:text-success-ink',
};

const densityClasses: Record<CheckboxListDensity, string> = {
  compact: 'k:gap-1',
  balanced: 'k:gap-2',
  spacious: 'k:gap-3',
};

type CheckboxListProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children' | 'onChange'> & {
  /** 组标签，始终渲染；isLabelHidden 只做视觉隐藏。 */
  label: React.ReactNode;
  /** CheckboxListItem 子项。 */
  children: React.ReactNode;
  /** 已选值集合（受控）。 */
  value: string[];
  /** 集合变化时回调，参数是新的完整集合。 */
  onChange: (value: string[]) => void;
  /** 组标签下方的说明文字，进入 aria-describedby。 */
  description?: React.ReactNode;
  isLabelHidden?: boolean;
  isOptional?: boolean;
  /** 至少选一项的语义：标签旁显示星号并给组加 aria-required。 */
  isRequired?: boolean;
  /** 行间距，默认 balanced。 */
  density?: CheckboxListDensity;
  /** 行间显示分隔线。 */
  hasDividers?: boolean;
  /** 整组禁用。 */
  isDisabled?: boolean;
  /** 整组只读：值保持可读，但切换被阻止；组带 aria-readonly。 */
  isReadOnly?: boolean;
  /** 禁用原因，写入组容器的 title。 */
  disabledMessage?: string;
  status?: CheckboxListStatus;
  /** 整个字段的宽度：数字按像素，字符串原样使用。 */
  width?: number | string;
};

function CheckboxList({
  label,
  children,
  value,
  onChange,
  description,
  isLabelHidden = false,
  isOptional = false,
  isRequired = false,
  density = 'balanced',
  hasDividers = false,
  isDisabled = false,
  isReadOnly = false,
  disabledMessage,
  status,
  width,
  className,
  style,
  ...rest
}: CheckboxListProps) {
  const baseId = React.useId();
  const labelId = `${baseId}-label`;
  const descriptionId = `${baseId}-description`;
  const messageId = `${baseId}-message`;
  const stateId = `${baseId}-state`;

  const selected = React.useMemo(() => new Set(value), [value]);
  const isError = status?.type === 'error';
  // role=group 不支持 aria-required / aria-readonly（axe aria-allowed-attr），
  // 必填与只读通过隐藏描述文字传达，可见星号保持 aria-hidden。
  const stateText = [isRequired ? 'Required' : null, isReadOnly ? 'Read only' : null]
    .filter(Boolean)
    .join(' ');
  const describedBy = [
    description ? descriptionId : null,
    status?.message != null && status.message !== '' ? messageId : null,
    stateText === '' ? null : stateId,
  ]
    .filter(Boolean)
    .join(' ');

  const contextValue = React.useMemo<CheckboxListContextValue>(
    () => ({
      selected,
      isDisabled,
      isReadOnly,
      toggle: (itemValue, checked) => {
        if (isDisabled || isReadOnly) return;
        onChange(
          checked
            ? [...value.filter((entry) => entry !== itemValue), itemValue]
            : value.filter((entry) => entry !== itemValue),
        );
      },
    }),
    [selected, isDisabled, isReadOnly, value, onChange],
  );

  const rootStyle: React.CSSProperties = {
    ...(width != null ? { width: typeof width === 'number' ? `${width}px` : width } : {}),
    ...style,
  };

  return (
    <CheckboxListContext.Provider value={contextValue}>
      <div
        data-slot="checkbox-list"
        data-invalid={isError || undefined}
        data-disabled={isDisabled || undefined}
        data-readonly={isReadOnly || undefined}
        className={cn('kynthos-checkbox-list k:grid k:min-w-0 k:gap-1.5', className)}
        style={rootStyle}
        {...rest}
      >
        <div className="k:flex k:flex-wrap k:items-baseline k:gap-1">
          <span
            id={labelId}
            className={cn(
              'k:text-sm k:font-medium k:text-ink',
              isLabelHidden ? 'k:sr-only' : undefined,
            )}
          >
            {label}
          </span>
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
        {stateText === '' ? null : (
          <span id={stateId} className="k:sr-only">
            {stateText}
          </span>
        )}
        <div
          role="group"
          aria-labelledby={labelId}
          aria-describedby={describedBy || undefined}
          aria-disabled={isDisabled || undefined}
          title={isDisabled ? disabledMessage : undefined}
          className={cn(
            'kynthos-checkbox-list-options k:grid k:min-w-0',
            densityClasses[density],
            hasDividers && 'k:divide-y k:divide-line',
          )}
        >
          {children}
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
    </CheckboxListContext.Provider>
  );
}

CheckboxList.displayName = 'CheckboxList';

type CheckboxListItemProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'> & {
  /** 选项主标签。 */
  label: React.ReactNode;
  /** 选项值；在组的 value 数组里出现即选中。 */
  value: string;
  /** 选项说明，进入复选框的 aria-describedby；Checkbox 只接受字符串。 */
  description?: string;
  /** 行尾内容，例如数量或链接。 */
  endContent?: React.ReactNode;
  /** 单项禁用；组禁用时整组禁用。 */
  isDisabled?: boolean;
  /** 独立使用时受控的选中态；在组内由组接管。 */
  isChecked?: boolean;
  /** 独立使用时的变更回调；在组内由组接管。 */
  onCheck?: (checked: boolean) => void;
};

function CheckboxListItem({
  label,
  value,
  description,
  endContent,
  isDisabled = false,
  isChecked,
  onCheck,
  className,
  ...rest
}: CheckboxListItemProps) {
  const list = React.useContext(CheckboxListContext);
  const checked = list != null ? list.selected.has(value) : Boolean(isChecked);
  const disabled = isDisabled || (list?.isDisabled ?? false);
  const isReadOnly = list?.isReadOnly ?? false;

  return (
    <div
      data-slot="checkbox-list-item"
      data-checked={checked || undefined}
      data-disabled={disabled || undefined}
      className={cn('kynthos-checkbox-list-item k:flex k:min-w-0 k:items-start k:gap-2', className)}
      {...rest}
    >
      <Checkbox
        label={label}
        description={description}
        checked={checked}
        disabled={disabled}
        aria-readonly={isReadOnly || undefined}
        onCheckedChange={(next) => {
          if (isReadOnly) return;
          if (list != null) list.toggle(value, next === true);
          else onCheck?.(next === true);
        }}
        className="k:min-w-0 k:flex-1"
      />
      {endContent != null ? (
        <span className="k:shrink-0 k:self-center k:text-xs k:text-ink-3">{endContent}</span>
      ) : null}
    </div>
  );
}

CheckboxListItem.displayName = 'CheckboxListItem';

export { CheckboxList, CheckboxListItem };
export type { CheckboxListProps };
