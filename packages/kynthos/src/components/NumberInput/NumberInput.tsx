import { ChevronDown, ChevronUp, X } from 'lucide-react';
import * as React from 'react';
import { cn } from '../../lib/cn';

// 数字输入框：受控 value + 文本草稿。输入过程中不校验，也不每次按键回调；
// 只有 Enter 或失焦时才提交（与 astryx 的 commit 策略一致），因此父组件的值
// 不会在输入中途抖动。非法文本留在框里并显示字段自身的错误，合法值越界时
// clamp 到 min/max。
//
// 范围与取舍（v1）：
// - 支持 min/max/step、整数限定、单位、清除、步进按钮、滚轮步进、格式化显示。
// - 不支持 astryx 的 onEntryErrorChange 细分回调与 statusVariant 三档版式；
//   status 只有 attached 一种，错误文案由组件内置英文。
// - disabledMessage 用原生 title 暴露，字段仍是真的 disabled（astryx 用
//   aria-disabled 保持可聚焦，需要 Tooltip 组合，v1 不做）。
export type NumberInputSize = 'sm' | 'md' | 'lg';
export type NumberInputStatusType = 'error' | 'warning' | 'success';

export interface NumberInputStatus {
  type: NumberInputStatusType;
  message?: React.ReactNode;
}

type NumberInputOwnProps = {
  /** 标签文字，始终渲染；isLabelHidden 只做视觉隐藏。 */
  label: React.ReactNode;
  /** 受控值；null 表示没有值。 */
  value: number | null;
  /** 提交合法数字；用户清空且 hasClear 时报告 null。 */
  onChange: (value: number | null) => void;
  /** 标签下方的说明文字，进入 aria-describedby。 */
  description?: React.ReactNode;
  /** 视觉隐藏标签，读屏仍可访问。 */
  isLabelHidden?: boolean;
  /** 可选标记，与 isRequired 互斥（同时设置时 required 优先）。 */
  isOptional?: boolean;
  /** 必填：给输入框加 aria-required，标签旁显示星号。 */
  isRequired?: boolean;
  isDisabled?: boolean;
  isReadOnly?: boolean;
  /** 禁用原因，写入控件容器的 title。 */
  disabledMessage?: string;
  placeholder?: string;
  /** 校验状态；error 同时把输入框标记为 aria-invalid。 */
  status?: NumberInputStatus;
  min?: number | null;
  max?: number | null;
  /** 步进增量，默认 1；非正数或非有限值回退为 1。 */
  step?: number | null;
  /** 单位后缀，例如 "%" 或 "GB"。 */
  units?: string | null;
  /** 只接受整数；提交小数时报错并保留草稿。 */
  isIntegerOnly?: boolean;
  /** 有值且可编辑时显示清除按钮。 */
  hasClear?: boolean;
  /** 清除按钮的可访问名，默认 "Clear value"。 */
  clearLabel?: string;
  /** 显示上下步进按钮（精细指针设备）；触摸屏隐藏，键盘仍可步进。 */
  hasNumberSteppers?: boolean;
  /** 聚焦时滚轮是否步进，默认 true。 */
  isWheelEnabled?: boolean;
  /** 未聚焦时格式化已提交的值；聚焦编辑时显示普通数字文本。 */
  formatValue?: (value: number) => string;
  /** 原生 name，用于表单提交。 */
  htmlName?: string;
  autoComplete?: string;
  /** Enter 提交后回调。 */
  onEnter?: () => void;
  onFocus?: React.FocusEventHandler<HTMLInputElement>;
  onBlur?: React.FocusEventHandler<HTMLInputElement>;
  size?: NumberInputSize;
  /** 整个字段的宽度：数字按像素，字符串原样使用。 */
  width?: number | string;
  /** 原生 input id；不传时自动生成。 */
  id?: string;
};

export type NumberInputProps = NumberInputOwnProps &
  Omit<React.HTMLAttributes<HTMLDivElement>, keyof NumberInputOwnProps | 'onChange'>;

const controlSizeClasses: Record<NumberInputSize, string> = {
  sm: 'k:h-control-sm k:text-xs',
  md: 'k:h-control-md k:text-sm',
  lg: 'k:h-control-lg k:rounded-card k:text-sm',
};

const inputPaddingClasses: Record<NumberInputSize, string> = {
  sm: 'k:px-2.5',
  md: 'k:px-3',
  lg: 'k:px-4',
};

const stepperButtonClasses =
  'k:flex k:flex-1 k:items-center k:justify-center k:text-ink-3 k:transition-colors k:duration-fast k:hover:bg-hover k:hover:text-ink k:disabled:cursor-not-allowed k:disabled:opacity-50 k:disabled:hover:bg-transparent k:motion-reduce:transition-none';

const statusColorClasses: Record<NumberInputStatusType, string> = {
  error: 'k:text-danger-ink',
  warning: 'k:text-warning-ink',
  success: 'k:text-success-ink',
};

// 取当前 locale 的十进制与分组分隔符；SSR 与浏览器都用 Intl，不读 window。
function getLocaleSeparators(): { decimal: string; group: string } {
  try {
    const parts = new Intl.NumberFormat().formatToParts(1234.5);
    const decimal = parts.find((part) => part.type === 'decimal')?.value ?? '.';
    const group = parts.find((part) => part.type === 'group')?.value ?? ',';
    return { decimal, group };
  } catch {
    return { decimal: '.', group: ',' };
  }
}

// 宽松解析：允许粘贴带分组符与本地小数点的数字。只接受完整数字字符串，
// 不接受 "12abc" 这类部分匹配。
function parseNumericText(text: string, separators: { decimal: string; group: string }): number | null {
  let normalized = text
    .trim()
    .replace(/[\s\u00a0\u202f]/g, '')
    .replace(/\u2212/g, '-');
  if (normalized === '') return null;
  const { decimal, group } = separators;
  if (decimal === ',' && group === '.') {
    normalized = normalized.replaceAll('.', '').replaceAll(',', '.');
  } else if (decimal === '.' && group === ',') {
    normalized = normalized.replaceAll(',', '');
  } else {
    normalized = normalized.replaceAll(group, '').replaceAll(decimal, '.');
  }
  // Number('') 是 0，前面已挡掉空串；Number('12abc') 是 NaN，正好拒绝。
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

function decimalPlaces(value: number): number {
  const [coefficient, exponentText] = String(value).toLowerCase().split('e');
  const fractionLength = coefficient?.split('.')[1]?.length ?? 0;
  const exponent = exponentText == null ? 0 : Number(exponentText);
  return Math.max(0, fractionLength - exponent);
}

function roundTo(value: number, precision: number): number {
  return Number(value.toFixed(Math.min(12, Math.max(0, precision))));
}

function effectiveStep(step: number | null | undefined, isIntegerOnly: boolean): number {
  if (step == null || !Number.isFinite(step) || step <= 0) return 1;
  if (isIntegerOnly && !Number.isInteger(step)) return 1;
  return step;
}

function NumberInput({
  label,
  value,
  onChange,
  description,
  isLabelHidden = false,
  isOptional = false,
  isRequired = false,
  isDisabled = false,
  isReadOnly = false,
  disabledMessage,
  placeholder,
  status,
  min = null,
  max = null,
  step = 1,
  units = null,
  isIntegerOnly = false,
  hasClear = false,
  hasNumberSteppers = false,
  isWheelEnabled = true,
  formatValue,
  htmlName,
  autoComplete,
  onEnter,
  onFocus,
  onBlur,
  size = 'md',
  width,
  id,
  className,
  style,
  ...rest
}: NumberInputProps) {
  const baseId = React.useId();
  const inputId = id ?? `${baseId}-input`;
  const labelId = `${baseId}-label`;
  const descriptionId = `${baseId}-description`;
  const messageId = `${baseId}-message`;

  const inputRef = React.useRef<HTMLInputElement>(null);
  // 清除按钮会在 onChange(null) 传播到父组件之前把焦点交回输入框；此时 value
  // 仍是旧值，onFocus 若按旧值重建 draft，会把刚清空的数字写回输入框。
  // 这次聚焦跳过 draft 同步，draft 保持清除时写入的空串。
  const skipFocusSyncRef = React.useRef(false);
  const [isFocused, setIsFocused] = React.useState(false);
  const [draft, setDraft] = React.useState<string | null>(null);
  const [entryError, setEntryError] = React.useState<string | null>(null);
  const separators = React.useRef(getLocaleSeparators()).current;

  const safeStep = effectiveStep(step, isIntegerOnly);
  const isEditable = !isDisabled && !isReadOnly;
  const isError = entryError != null || status?.type === 'error';
  // astryx 的优先级：带 message 的 error 状态压过字段自身的拒绝提示，
  // warning / success 不覆盖拒绝提示。
  const message = entryError != null && status?.type !== 'error' ? entryError : status?.message;
  const messageType: NumberInputStatusType | null =
    entryError != null && status?.type !== 'error' ? 'error' : status?.type ?? null;

  const committedText =
    value == null ? '' : formatValue != null ? formatValue(value) : String(value);
  const displayValue =
    draft ?? (value == null ? '' : isFocused ? String(value) : committedText);

  const describedBy = [description ? descriptionId : null, message != null ? messageId : null]
    .filter(Boolean)
    .join(' ');

  const clampValue = (next: number): number => {
    let clamped = next;
    if (min != null) clamped = Math.max(min, clamped);
    if (max != null) clamped = Math.min(max, clamped);
    if (isIntegerOnly) clamped = Math.round(clamped);
    return Object.is(clamped, -0) ? 0 : clamped;
  };

  const commit = React.useCallback(
    (textOverride?: string) => {
      const text = textOverride ?? draft;
      if (text == null) return;
      const trimmed = text.trim();
      if (trimmed === '') {
        setDraft(null);
        setEntryError(null);
        if (hasClear && value != null) onChange(null);
        return;
      }
      if (min != null && max != null && min > max) {
        setEntryError('No value fits this range.');
        return;
      }
      const parsed = parseNumericText(trimmed, separators);
      if (parsed == null) {
        setEntryError('Enter a number.');
        return;
      }
      if (isIntegerOnly && !Number.isInteger(parsed)) {
        setEntryError('Enter a whole number.');
        return;
      }
      const next = clampValue(parsed);
      setDraft(null);
      setEntryError(null);
      if (next !== value) onChange(next);
    },
    [draft, hasClear, value, onChange, min, max, isIntegerOnly, separators],
  );

  const stepBy = React.useCallback(
    (direction: 1 | -1, multiplier = 1) => {
      if (!isEditable) return;
      const stepBase = min != null && (!isIntegerOnly || Number.isInteger(min)) ? min : 0;
      const increment = safeStep * multiplier;
      let next: number;
      if (value == null) {
        next = direction === 1 ? (min ?? 0) : (max ?? 0);
        if (isIntegerOnly) next = direction === 1 ? Math.ceil(next) : Math.floor(next);
      } else {
        const position = (value - stepBase) / increment;
        const nextPosition =
          direction === 1 ? Math.floor(position + 1e-9) + 1 : Math.ceil(position - 1e-9) - 1;
        next = stepBase + nextPosition * increment;
      }
      const precision = Math.min(12, Math.max(decimalPlaces(safeStep), decimalPlaces(stepBase)));
      next = clampValue(roundTo(next, precision));
      if (!Number.isFinite(next)) return;
      if (isIntegerOnly && !Number.isInteger(next)) return;
      setEntryError(null);
      if (draft !== null) setDraft(String(next));
      if (next !== value) onChange(next);
    },
    [isEditable, min, max, safeStep, value, isIntegerOnly, clampValue, draft, onChange],
  );

  // React 的 wheel 监听是 passive 的，preventDefault 会被浏览器拒绝；
  // 这里用原生非被动监听，只在输入框自己聚焦时接管滚轮。
  React.useEffect(() => {
    const node = inputRef.current;
    if (node == null || !isWheelEnabled || !isEditable) return;
    const handleWheel = (event: WheelEvent) => {
      if (document.activeElement !== node) return;
      event.preventDefault();
      stepBy(event.deltaY < 0 ? 1 : -1);
    };
    node.addEventListener('wheel', handleWheel, { passive: false });
    return () => node.removeEventListener('wheel', handleWheel);
  }, [isWheelEnabled, isEditable, stepBy]);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setDraft(event.target.value);
    if (entryError != null) setEntryError(null);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case 'Enter':
        event.preventDefault();
        commit();
        onEnter?.();
        break;
      case 'Escape':
        if (draft !== null) {
          event.preventDefault();
          setDraft(null);
          setEntryError(null);
        }
        break;
      case 'ArrowUp':
        event.preventDefault();
        stepBy(1);
        break;
      case 'ArrowDown':
        event.preventDefault();
        stepBy(-1);
        break;
      case 'PageUp':
        event.preventDefault();
        stepBy(1, 10);
        break;
      case 'PageDown':
        event.preventDefault();
        stepBy(-1, 10);
        break;
      default:
        break;
    }
  };

  const rootStyle: React.CSSProperties = {
    ...(width != null ? { width: typeof width === 'number' ? `${width}px` : width } : {}),
    ...style,
  };

  return (
    <div
      data-slot="number-input"
      data-size={size}
      data-invalid={isError || undefined}
      data-disabled={isDisabled || undefined}
      className={cn('kynthos-number-input k:grid k:min-w-0 k:gap-1.5', className)}
      style={rootStyle}
      {...rest}
    >
      <div className="k:flex k:flex-wrap k:items-baseline k:gap-1">
        <label
          id={labelId}
          htmlFor={inputId}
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
      <div
        data-invalid={isError || undefined}
        data-disabled={isDisabled || undefined}
        data-readonly={isReadOnly || undefined}
        title={isDisabled ? disabledMessage : undefined}
        className={cn(
          'kynthos-number-input-control k:flex k:w-full k:min-w-0 k:items-center k:overflow-hidden k:rounded-control k:border k:border-line-control k:bg-field k:py-0 k:transition k:duration-base k:ease-out-strong k:motion-reduce:transition-none',
          // 焦点环画在控件框上（focus-within），输入框、清除按钮与步进按钮共享
          // 同一个外轮廓；内层 input 不再画自己的环（文档 states 已按此描述）。
          'k:focus-within:outline-2 k:focus-within:outline-solid k:focus-within:outline-offset-2 k:focus-within:outline-accent',
          controlSizeClasses[size],
          isEditable && !isError && 'k:hover:border-ink-3',
          isError && 'k:border-danger-ink k:shadow-invalid',
          isEditable && isError && 'k:hover:border-danger-ink',
          isReadOnly && 'k:bg-inset k:hover:border-line-control',
          // 禁用态不叠透明度：整体 opacity 会把值和单位一起淡化到 4.5:1 以下。
          // 用 inset 底 + 较弱边界 + cursor 表达不可编辑，文字保持可读。
          isDisabled && 'k:bg-inset k:border-line k:cursor-not-allowed',
        )}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="text"
          inputMode={isIntegerOnly ? 'numeric' : 'decimal'}
          role="textbox"
          value={displayValue}
          placeholder={placeholder}
          readOnly={isReadOnly || isDisabled}
          disabled={isDisabled}
          name={htmlName}
          autoComplete={autoComplete}
          aria-labelledby={labelId}
          aria-describedby={describedBy || undefined}
          aria-invalid={isError || undefined}
          aria-required={isRequired || undefined}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={(event) => {
            setIsFocused(true);
            if (skipFocusSyncRef.current) {
              skipFocusSyncRef.current = false;
            } else {
              setDraft(value == null ? '' : String(value));
            }
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setIsFocused(false);
            skipFocusSyncRef.current = false;
            commit();
            onBlur?.(event);
          }}
          className={cn(
            // 触屏下字号提到 16px，避免 iOS Safari 聚焦时自动放大页面；
            // 控件框高度由 h-control-* 决定，16px 文本仍能放进 28/32/40px 三档。
            'kynthos-number-input-input k:h-full k:min-w-0 k:flex-1 k:rounded-control k:bg-transparent k:py-0 k:text-ink k:pointer-coarse:text-base k:tabular-nums k:outline-none k:placeholder:text-ink-3',
            inputPaddingClasses[size],
            isDisabled && 'k:cursor-not-allowed',
            isReadOnly && 'k:cursor-default',
          )}
        />
        {units ? (
          <span aria-hidden="true" className="k:shrink-0 k:pe-2.5 k:text-xs k:text-ink-3">
            {units}
          </span>
        ) : null}
        {hasClear && value != null && isEditable ? (
          <button
            type="button"
            aria-label="Clear value"
            onClick={() => {
              skipFocusSyncRef.current = true;
              setDraft('');
              setEntryError(null);
              onChange(null);
              inputRef.current?.focus();
            }}
            className="k:me-1 k:flex k:size-6 k:shrink-0 k:items-center k:justify-center k:rounded-full k:text-ink-3 k:transition-colors k:duration-fast k:hover:bg-hover k:hover:text-ink k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:motion-reduce:transition-none"
          >
            <X aria-hidden="true" className="k:size-3.5" />
          </button>
        ) : null}
        {hasNumberSteppers && isEditable ? (
          <span className="kynthos-number-input-steppers k:hidden k:flex-col k:self-stretch k:border-s k:border-line-control k:pointer-fine:flex">
            <button
              type="button"
              tabIndex={-1}
              aria-label="Increment"
              onClick={() => stepBy(1)}
              className={stepperButtonClasses}
            >
              <ChevronUp aria-hidden="true" className="k:size-3.5" />
            </button>
            <button
              type="button"
              tabIndex={-1}
              aria-label="Decrement"
              onClick={() => stepBy(-1)}
              className={stepperButtonClasses}
            >
              <ChevronDown aria-hidden="true" className="k:size-3.5" />
            </button>
          </span>
        ) : null}
      </div>
      {message != null && message !== '' && messageType != null ? (
        <span
          id={messageId}
          role={messageType === 'error' ? 'alert' : 'status'}
          className={cn('k:wrap-anywhere k:text-xs', statusColorClasses[messageType])}
        >
          {message}
        </span>
      ) : null}
    </div>
  );
}

NumberInput.displayName = 'NumberInput';

export { NumberInput };
