import { ChevronDown, Loader2 } from 'lucide-react';
import { Popover as RadixPopover } from 'radix-ui';
import * as React from 'react';
import { cn } from '../../lib/cn';

// 复杂选择器：字段 + 触发器 + 弹层的通用外壳。内容由 render prop 决定，
// 组件本身负责字段外观、触发按钮、弹层锚定、焦点回归与 changeAction 流程。
//
// v1 子集（与 astryx 的差别，记入 PARITY）：本组件只提供外壳；异步搜索、
// 多选与已选摘要由 render prop 内容实现（demo 给出组合写法）。未做
// renderTrigger 自定义触发控件、variant/statusVariant 全档、bottom-sheet
// 呈现、InputGroup/FormLayout 槽位样式与 container/control 的 xstyle 等价槽。
//
// 内容契约：children(value, commit, close, state)：
// - commit(next) 调 onChange 与 changeAction，并在等待 Promise 时置 busy；
// - close() 关闭弹层；state 提供 isOpen 与 isBusy。

type ComplexSelectorSize = 'sm' | 'md' | 'lg';
type ComplexSelectorVariant = 'secondary' | 'ghost' | 'outline';
type ComplexSelectorStatus = { type: 'warning' | 'error' | 'success'; message?: string };

interface ComplexSelectorState {
  isOpen: boolean;
  isBusy: boolean;
}

interface ComplexSelectorHandle {
  open: () => void;
  close: () => void;
  toggle: () => void;
  isOpen: () => boolean;
}

interface ComplexSelectorProps<Value> extends Omit<React.ComponentProps<'div'>, 'children' | 'onChange'> {
  /** 字段标签，同时作为弹层的可访问名。 */
  label: string;
  /** 受控值。 */
  value: Value;
  /** 内容提交新值时回调。 */
  onChange: (value: Value) => void;
  /** 提交后的异步动作；等待期间触发器 aria-busy。 */
  changeAction?: (value: Value) => void | Promise<void>;
  /** 自定义内容。 */
  children: (
    value: Value,
    commit: (next: Value) => void,
    close: () => void,
    state: ComplexSelectorState,
  ) => React.ReactNode;
  /** 收起时触发器里显示的内容。 */
  triggerLabel?: React.ReactNode;
  /** 没有 triggerLabel 时的占位文案。 */
  placeholder?: React.ReactNode;
  /** 只给屏幕阅读器保留标签。 */
  isLabelHidden?: boolean;
  /** 字段下方的说明文字。 */
  description?: string;
  /** 标记可选。 */
  isOptional?: boolean;
  /** 标记必填。 */
  isRequired?: boolean;
  /** 禁用：保留 tab 停靠点但不打开。 */
  isDisabled?: boolean;
  /** 加载中：触发器显示 spinner 并 aria-busy。 */
  isLoading?: boolean;
  /** 校验状态。 */
  status?: ComplexSelectorStatus;
  /** 触发器尺寸，默认 md。 */
  size?: ComplexSelectorSize;
  /** 触发器外观，默认 secondary。 */
  variant?: ComplexSelectorVariant;
  /** 字段宽度（数字 px/字符串）。 */
  width?: number | string;
  /** 弹层相对触发器的位置，默认 bottom。 */
  placement?: 'bottom' | 'top';
  /** 弹层对齐，默认 start。 */
  alignment?: 'start' | 'center' | 'end';
  /** 打开状态变化回调。 */
  onOpenChange?: (isOpen: boolean) => void;
  /** 命令式句柄。 */
  handleRef?: React.Ref<ComplexSelectorHandle>;
}

const sizeClasses: Record<ComplexSelectorSize, string> = {
  sm: 'k:h-control-sm k:px-2.5 k:text-xs',
  md: 'k:h-control-md k:px-3 k:text-sm',
  lg: 'k:h-control-lg k:px-3.5 k:text-sm',
};

const variantClasses: Record<ComplexSelectorVariant, string> = {
  // 选择器是表单控件，默认外观与 Select 一致：field 底 + 控件描边。
  // 占位文字用 ink-3，只有落在 field 上才有 4.5:1 的对比度保证。
  secondary: 'k:bg-field k:text-ink k:border k:border-line-control k:hover:border-ink-3',
  ghost: 'k:bg-transparent k:text-ink-2 k:hover:bg-hover k:hover:text-ink',
  outline: 'k:bg-surface k:text-ink k:shadow-btn k:hover:bg-hover',
};

const statusTextClasses: Record<ComplexSelectorStatus['type'], string> = {
  warning: 'k:text-warning-ink',
  error: 'k:text-danger-ink',
  success: 'k:text-success-ink',
};

function toLength(value: number | string | undefined): string | undefined {
  if (value === undefined) return undefined;
  return typeof value === 'number' ? `${value}px` : value;
}

function ComplexSelector<Value>({
  label,
  value,
  onChange,
  changeAction,
  children,
  triggerLabel,
  placeholder = 'Select…',
  isLabelHidden = false,
  description,
  isOptional = false,
  isRequired = false,
  isDisabled = false,
  isLoading = false,
  status,
  size = 'md',
  variant = 'secondary',
  width,
  placement = 'bottom',
  alignment = 'start',
  onOpenChange,
  handleRef,
  className,
  ...props
}: ComplexSelectorProps<Value>) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [isBusy, setIsBusy] = React.useState(false);
  const labelId = React.useId();
  // WCAG 2.5.3：触发按钮里的可见值/占位文字必须进入可访问名；
  // 隐藏标签时 label 仍在 DOM 里（sr-only），可以被引用。
  const valueId = React.useId();
  const descriptionId = React.useId();
  const statusId = React.useId();

  const setOpen = (next: boolean) => {
    setIsOpen(next);
    onOpenChange?.(next);
  };

  React.useImperativeHandle(
    handleRef,
    () => ({
      open: () => setOpen(true),
      close: () => setOpen(false),
      toggle: () => setOpen(!isOpen),
      isOpen: () => isOpen,
    }),
    [isOpen],
  );

  const commit = (next: Value) => {
    onChange(next);
    if (changeAction == null) return;
    const result = changeAction(next);
    if (result == null || typeof (result as Promise<void>).then !== 'function') return;
    setIsBusy(true);
    void (result as Promise<void>).finally(() => setIsBusy(false));
  };

  const describedBy =
    [description != null ? descriptionId : null, status?.message != null ? statusId : null]
      .filter(Boolean)
      .join(' ') || undefined;
  const busy = isLoading || isBusy;

  return (
    <div
      className={cn('kynthos-complex-selector k:flex k:flex-col k:gap-1.5', className)}
      data-disabled={isDisabled || undefined}
      data-loading={busy || undefined}
      data-size={size}
      data-slot="complex-selector"
      data-variant={variant}
      style={{ width: toLength(width) }}
      {...props}
    >
      <span className={cn('k:text-sm k:font-medium k:text-ink', isLabelHidden && 'k:sr-only')} id={labelId}>
        {label}
        {isRequired ? <span className="k:text-ink-3"> *</span> : null}
        {isOptional && !isRequired ? <span className="k:font-normal k:text-ink-3"> (optional)</span> : null}
      </span>
      <RadixPopover.Root
        onOpenChange={(next) => {
          // 禁用时保留 tab 停靠点，但不允许打开（与 aria-disabled 一致）。
          if (isDisabled && next) return;
          setOpen(next);
        }}
        open={isDisabled ? false : isOpen}
      >
        <RadixPopover.Trigger asChild>
          <button
            aria-busy={busy || undefined}
            aria-describedby={describedBy}
            aria-disabled={isDisabled || undefined}
            aria-invalid={status?.type === 'error' || undefined}
            aria-labelledby={`${labelId} ${valueId}`}
            className={cn(
              'kynthos-complex-selector-trigger k:inline-flex k:w-full k:items-center k:justify-between k:gap-2 k:rounded-control k:text-start k:outline-none k:transition k:duration-base k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:motion-reduce:transition-none',
              sizeClasses[size],
              variantClasses[variant],
              // busy ≠ disabled：加载中只是 spinner + aria-busy，控件仍可聚焦、
              // 仍可打开弹层查看；只有 isDisabled 才压暗并阻止打开。
              isDisabled && 'k:cursor-not-allowed k:opacity-60',
              status?.type === 'error' && 'k:shadow-invalid',
            )}
            data-slot="complex-selector-trigger"
            data-loading={busy || undefined}
            onClick={(event) => {
              if (isDisabled) {
                event.preventDefault();
                return;
              }
            }}
            type="button"
          >
            <span
              id={valueId}
              className={cn('k:min-w-0 k:truncate', triggerLabel == null && 'k:text-ink-3')}
            >
              {triggerLabel ?? placeholder}
            </span>
            {busy ? (
              <Loader2 aria-hidden="true" className="k:size-3.5 k:animate-spin" />
            ) : (
              <ChevronDown aria-hidden="true" className="k:size-3.5 k:shrink-0 k:text-ink-3" />
            )}
            {busy ? (
              // aria-busy 必须配一个 role="status" 的实时区，否则读屏不会播报「加载中」。
              <span className="k:sr-only" role="status">
                Loading
              </span>
            ) : null}
          </button>
        </RadixPopover.Trigger>
        <RadixPopover.Portal>
          <RadixPopover.Content
            align={alignment}
            aria-label={label}
            className="kynthos-complex-selector-popup k:z-overlay k:w-72 k:rounded-card k:border k:border-line k:bg-surface k:p-3 k:text-ink k:shadow-overlay k:outline-none"
            data-slot="complex-selector-popup"
            side={placement}
            sideOffset={6}
          >
            {children(value, commit, () => setOpen(false), { isBusy, isOpen })}
          </RadixPopover.Content>
        </RadixPopover.Portal>
      </RadixPopover.Root>
      {description != null ? (
        <span className="k:text-xs k:text-ink-3" id={descriptionId}>
          {description}
        </span>
      ) : null}
      {status?.message != null ? (
        <span className={cn('k:text-xs', statusTextClasses[status.type])} id={statusId} role="status">
          {status.message}
        </span>
      ) : null}
    </div>
  );
}

ComplexSelector.displayName = 'ComplexSelector';

export { ComplexSelector };
export type {
  ComplexSelectorHandle,
  ComplexSelectorProps,
  ComplexSelectorSize,
  ComplexSelectorState,
  ComplexSelectorStatus,
  ComplexSelectorVariant,
};
