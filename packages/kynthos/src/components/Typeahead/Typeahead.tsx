import { Loader2, Search, X } from 'lucide-react';
import * as React from 'react';
import { Popover } from 'radix-ui';
import { cn } from '../../lib/cn';

// 单值搜索选择器（combobox + listbox）。数据源形状与 Tokenizer 一致：
// search(query) 返回匹配项，bootstrap() 返回聚焦时的初始列表，两者都可同步
// 或异步，cancel() 中止上一次请求。
//
// 交互约定：
// - 焦点始终留在输入框，活动项通过 aria-activedescendant 关联。
// - 方向键移动、Enter 选择、Escape 关闭并把已选标签恢复到输入框。
// - 输入框在「未编辑」时显示已选项标签，开始输入后显示查询文本；关闭或
//   清除后回到标签/占位符。已选项从结果里过滤掉。
// - 打开、选中与清除都通过 aria-live polite 区域播报。
//
// v1 边界：不实现 astryx 的 menu 定制（role=dialog 浮层）、handleRef 命令式
// 句柄、statusVariant 三档、labelTooltip、container/control 样式槽与 renderItem
// 之外的 item 元素；statusVariant 固定为 attached。
export interface TypeaheadItem {
  id: string;
  label: string;
  disabled?: boolean;
}

export interface TypeaheadSearchSource<T extends TypeaheadItem = TypeaheadItem> {
  /** 查询文本；实现方可以返回 Promise。 */
  search(query: string): Promise<T[]> | T[];
  /** 聚焦或空查询时展示的初始列表。 */
  bootstrap(): Promise<T[]> | T[];
  /** 新一轮查询开始或菜单关闭时中止上一次请求。 */
  cancel?(): void;
}

export type TypeaheadSize = 'sm' | 'md' | 'lg';
export type TypeaheadStatusType = 'error' | 'warning' | 'success';

export interface TypeaheadStatus {
  type: TypeaheadStatusType;
  message?: React.ReactNode;
}

type TypeaheadOwnProps<T extends TypeaheadItem> = {
  /** 标签文字，始终渲染；isLabelHidden 只做视觉隐藏。 */
  label: React.ReactNode;
  /** 搜索数据源。 */
  searchSource: TypeaheadSearchSource<T>;
  /** 当前已选项；null 表示未选。 */
  value: T | null;
  /** 选择项或清除时回调。 */
  onChange: (item: T | null) => void;
  placeholder?: string;
  /** 聚焦时在输入前展示 bootstrap 列表。 */
  hasEntriesOnFocus?: boolean;
  /** 有选中项时显示清除按钮，默认开启。 */
  hasClear?: boolean;
  /** 清除按钮的可访问名，默认 "Clear selection"。 */
  clearLabel?: string;
  isDisabled?: boolean;
  /** 禁用原因，写入控件容器的 title。 */
  disabledMessage?: string;
  /** 结果行上限，默认 10。 */
  maxMenuItems?: number;
  /** 查询长度下限，默认 1；低于它不搜索也不打开菜单。 */
  minQueryLength?: number;
  status?: TypeaheadStatus;
  /** 自定义结果行；默认渲染 label。 */
  renderItem?: (item: T) => React.ReactNode;
  isLabelHidden?: boolean;
  description?: React.ReactNode;
  isRequired?: boolean;
  isOptional?: boolean;
  /** 无匹配时的提示，默认 "No results found"。 */
  emptySearchText?: React.ReactNode;
  /** 输入框自动聚焦。 */
  hasAutoFocus?: boolean;
  size?: TypeaheadSize;
  /** 搜索防抖毫秒数，默认 150；同步数据源可设 0。 */
  debounceMs?: number;
  /** 查询文本变化回调。 */
  onChangeQuery?: (query: string) => void;
  /** 菜单开合回调。 */
  onOpenChange?: (isOpen: boolean) => void;
  /** 输入框起始位置的装饰图标。 */
  startIcon?: React.ReactNode;
  /** 整个字段的宽度：数字按像素，字符串原样使用。 */
  width?: number | string;
  /** 原生 input id；不传时自动生成。 */
  id?: string;
};

export type TypeaheadProps<T extends TypeaheadItem> = TypeaheadOwnProps<T> &
  Omit<React.HTMLAttributes<HTMLDivElement>, keyof TypeaheadOwnProps<T>>;

const controlSizeClasses: Record<TypeaheadSize, string> = {
  sm: 'k:h-control-sm k:px-2.5 k:text-xs',
  md: 'k:h-control-md k:px-3 k:text-sm',
  lg: 'k:h-control-lg k:rounded-card k:px-4 k:text-sm',
};

const optionClasses =
  'kynthos-typeahead-option k:flex k:cursor-pointer k:items-center k:gap-2 k:rounded-chip k:px-2.5 k:py-1.5 k:text-sm k:text-ink k:data-active:bg-hover k:data-disabled:pointer-events-none k:data-disabled:opacity-50';

const statusColorClasses: Record<TypeaheadStatusType, string> = {
  error: 'k:text-danger-ink',
  warning: 'k:text-warning-ink',
  success: 'k:text-success-ink',
};

const listboxIdSuffix = '-listbox';
const optionIdSuffix = '-option';

function Typeahead<T extends TypeaheadItem = TypeaheadItem>({
  label,
  searchSource,
  value,
  onChange,
  placeholder = 'Search...',
  hasEntriesOnFocus = false,
  hasClear = true,
  clearLabel = 'Clear selection',
  isDisabled = false,
  disabledMessage,
  maxMenuItems = 10,
  minQueryLength = 1,
  status,
  renderItem,
  isLabelHidden = false,
  description,
  isRequired = false,
  isOptional = false,
  emptySearchText = 'No results found',
  hasAutoFocus = false,
  size = 'md',
  debounceMs = 150,
  onChangeQuery,
  onOpenChange,
  startIcon,
  width,
  id,
  className,
  style,
  ...rest
}: TypeaheadProps<T>) {
  const baseId = React.useId();
  const inputId = id ?? `${baseId}-input`;
  const labelId = `${baseId}-label`;
  const descriptionId = `${baseId}-description`;
  const messageId = `${baseId}-message`;
  const listboxId = `${baseId}${listboxIdSuffix}`;

  const inputRef = React.useRef<HTMLInputElement>(null);
  const controlRef = React.useRef<HTMLDivElement>(null);
  const [query, setQuery] = React.useState('');
  const [hasEdited, setHasEdited] = React.useState(false);
  const [isOpen, setIsOpen] = React.useState(false);
  const [results, setResults] = React.useState<T[]>([]);
  const [isBusy, setIsBusy] = React.useState(false);
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [announcement, setAnnouncement] = React.useState('');

  const trimmedQuery = query.trim();
  const isError = status?.type === 'error';
  const message = status?.message;
  const messageType = status?.type ?? null;
  const describedBy = [description ? descriptionId : null, message != null ? messageId : null]
    .filter(Boolean)
    .join(' ');

  const visibleResults = results
    .filter((item) => item.id !== value?.id)
    .slice(0, maxMenuItems);
  const activeItem = visibleResults[Math.min(activeIndex, visibleResults.length - 1)];
  const inputValue = hasEdited ? query : value?.label ?? '';

  const setOpen = React.useCallback(
    (next: boolean) => {
      setIsOpen(next);
      if (!next) setActiveIndex(0);
      onOpenChange?.(next);
    },
    [onOpenChange],
  );

  const closeMenu = React.useCallback(() => {
    setHasEdited(false);
    setQuery('');
    setOpen(false);
  }, [setOpen]);

  // 数据源查询：debounce 后执行；查询为空时只在 hasEntriesOnFocus 下取
  // bootstrap，否则清空结果。每次 effect 结束都取消上一轮。
  React.useEffect(() => {
    if (!isOpen || isDisabled) {
      setResults([]);
      setIsBusy(false);
      return;
    }
    const canSearch =
      trimmedQuery === '' ? hasEntriesOnFocus : trimmedQuery.length >= minQueryLength;
    if (!canSearch) {
      setResults([]);
      setIsBusy(false);
      return;
    }
    let cancelled = false;
    setIsBusy(true);
    const timer = setTimeout(() => {
      const run = async () => {
        try {
          searchSource.cancel?.();
          const next =
            trimmedQuery === ''
              ? await searchSource.bootstrap()
              : await searchSource.search(trimmedQuery);
          if (!cancelled) setResults(next);
        } catch {
          if (!cancelled) setResults([]);
        } finally {
          if (!cancelled) setIsBusy(false);
        }
      };
      void run();
    }, debounceMs);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      searchSource.cancel?.();
    };
  }, [
    isOpen,
    isDisabled,
    trimmedQuery,
    hasEntriesOnFocus,
    minQueryLength,
    debounceMs,
    searchSource,
  ]);

  React.useEffect(() => {
    if (activeIndex >= visibleResults.length) setActiveIndex(0);
  }, [activeIndex, visibleResults.length]);

  React.useEffect(() => {
    if (!hasAutoFocus) return;
    inputRef.current?.focus();
  }, [hasAutoFocus]);

  const updateQuery = (next: string) => {
    // 选中后输入框显示的是标签。用户再次输入时，浏览器会把新字符拼在标签
    // 后面（"Banana" + "ap"）；这里只保留本次输入的增量，作为一条全新查询，
    // 并重新打开候选列表。Escape 仍会回到已选标签。
    let text = next;
    if (!hasEdited && value != null) {
      const label = value.label;
      text = next.startsWith(label) ? next.slice(label.length) : next;
    }
    setHasEdited(true);
    setQuery(text);
    setActiveIndex(0);
    onChangeQuery?.(text);
    if (!isOpen && !isDisabled) setOpen(true);
  };

  const selectItem = (item: T) => {
    if (isDisabled || item.disabled) return;
    onChange(item);
    setAnnouncement(`${item.label} selected.`);
    closeMenu();
    inputRef.current?.focus();
  };

  const clearSelection = () => {
    if (isDisabled) return;
    onChange(null);
    setAnnouncement('Selection cleared.');
    closeMenu();
    inputRef.current?.focus();
  };

  const openMenu = () => {
    if (isDisabled || isOpen) return;
    setOpen(true);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (isDisabled) return;
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (!isOpen) {
          openMenu();
        } else if (visibleResults.length > 0) {
          setActiveIndex((index) => (index + 1) % visibleResults.length);
        }
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (isOpen && visibleResults.length > 0) {
          setActiveIndex(
            (index) => (index - 1 + visibleResults.length) % visibleResults.length,
          );
        }
        break;
      case 'Enter':
        if (isOpen && activeItem != null) {
          event.preventDefault();
          selectItem(activeItem);
        }
        break;
      case 'Escape':
        if (isOpen) {
          event.preventDefault();
          closeMenu();
        }
        break;
      case 'Tab':
        closeMenu();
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
      data-slot="typeahead"
      data-size={size}
      data-invalid={isError || undefined}
      data-disabled={isDisabled || undefined}
      className={cn('kynthos-typeahead k:grid k:min-w-0 k:gap-1.5', className)}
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
      <Popover.Root
        open={isOpen}
        onOpenChange={(next) => {
          if (!next) {
            setHasEdited(false);
            setQuery('');
          }
          setOpen(next);
        }}
      >
        <Popover.Anchor asChild>
          <div
            ref={controlRef}
            data-invalid={isError || undefined}
            data-disabled={isDisabled || undefined}
            title={isDisabled ? disabledMessage : undefined}
            className={cn(
              'kynthos-typeahead-control k:flex k:w-full k:min-w-0 k:items-center k:gap-2 k:rounded-control k:border k:border-line-control k:bg-field k:transition k:duration-base k:ease-out-strong k:motion-reduce:transition-none',
              controlSizeClasses[size],
              !isDisabled && !isError && 'k:hover:border-ink-3',
              isError && 'k:border-danger-ink k:shadow-invalid',
              !isDisabled && isError && 'k:hover:border-danger-ink',
              isDisabled && 'k:bg-inset k:border-line',
            )}
          >
            <span className="k:flex k:size-4 k:shrink-0 k:items-center k:justify-center k:text-ink-3">
              {startIcon ?? <Search aria-hidden="true" className="k:size-4" />}
            </span>
            <input
              ref={inputRef}
              id={inputId}
              type="text"
              role="combobox"
              value={inputValue}
              placeholder={placeholder}
              readOnly={isDisabled}
              aria-expanded={isOpen}
              aria-controls={isOpen ? listboxId : undefined}
              aria-autocomplete="list"
              aria-activedescendant={
                isOpen && activeItem != null
                  ? `${baseId}${optionIdSuffix}-${activeIndex}`
                  : undefined
              }
              aria-labelledby={labelId}
              aria-describedby={describedBy || undefined}
              aria-invalid={isError || undefined}
              aria-required={isRequired || undefined}
              aria-disabled={isDisabled || undefined}
              autoComplete="off"
              onChange={(event) => updateQuery(event.target.value)}
              onFocus={openMenu}
              onClick={openMenu}
              onKeyDown={handleKeyDown}
              className="kynthos-typeahead-input k:h-full k:min-w-0 k:flex-1 k:bg-transparent k:py-0 k:text-ink k:pointer-coarse:text-base k:outline-none k:placeholder:text-ink-3 k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:-outline-offset-2 k:focus-visible:outline-accent k:disabled:cursor-not-allowed"
            />
            {isBusy ? (
              <Loader2
                aria-hidden="true"
                className="k:size-4 k:shrink-0 k:animate-spin k:text-ink-3"
              />
            ) : null}
            {hasClear && value != null && !isDisabled ? (
              <button
                type="button"
                aria-label={clearLabel}
                onClick={clearSelection}
                className="k:flex k:size-6 k:shrink-0 k:items-center k:justify-center k:rounded-full k:text-ink-3 k:transition-colors k:duration-fast k:hover:bg-hover k:hover:text-ink k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:motion-reduce:transition-none"
              >
                <X aria-hidden="true" className="k:size-3.5" />
              </button>
            ) : null}
          </div>
        </Popover.Anchor>
        <Popover.Portal>
          <Popover.Content
            data-slot="typeahead-popup"
            align="start"
            sideOffset={4}
            collisionPadding={8}
            onOpenAutoFocus={(event) => event.preventDefault()}
            onCloseAutoFocus={(event) => event.preventDefault()}
            // 点击/聚焦输入框本身不应把刚打开的菜单又关掉：Radix 把锚点视为
            // “内容之外”，同一次点击的后续事件会命中 outside 关闭路径。
            onInteractOutside={(event) => {
              if (controlRef.current?.contains(event.target as Node)) event.preventDefault();
            }}
            onFocusOutside={(event) => {
              if (controlRef.current?.contains(event.target as Node)) event.preventDefault();
            }}
            // 弹层宽度跟随触发器：CSS 变量只能走内联 style，不能用 Tailwind 4 的
            // `w-(--var)` 写法（组件里禁止）。
            style={{ width: 'var(--radix-popover-trigger-width)' }}
            className="kynthos-typeahead-popup k:z-overlay k:max-h-72 k:overflow-y-auto k:rounded-card k:border k:border-line k:bg-surface k:p-1 k:text-ink k:shadow-overlay"
          >
            <div
              role="listbox"
              id={listboxId}
              aria-labelledby={labelId}
              className="k:grid k:gap-0.5"
            >
              {visibleResults.map((item, index) => (
                <div
                  key={item.id}
                  id={`${baseId}${optionIdSuffix}-${index}`}
                  role="option"
                  aria-selected={value?.id === item.id || undefined}
                  aria-disabled={item.disabled || undefined}
                  data-active={index === activeIndex || undefined}
                  data-disabled={item.disabled || undefined}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => selectItem(item)}
                  onMouseEnter={() => setActiveIndex(index)}
                  className={optionClasses}
                >
                  {renderItem != null ? renderItem(item) : item.label}
                </div>
              ))}
            </div>
            {!isBusy && visibleResults.length === 0 && emptySearchText !== '' ? (
              <div
                data-slot="typeahead-empty-state"
                className="kynthos-typeahead-empty-state k:px-2.5 k:py-2 k:text-sm k:text-ink-3"
              >
                {emptySearchText}
              </div>
            ) : null}
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
      {message != null && message !== '' && messageType != null ? (
        <span
          id={messageId}
          role={messageType === 'error' ? 'alert' : 'status'}
          className={cn('k:wrap-anywhere k:text-xs', statusColorClasses[messageType])}
        >
          {message}
        </span>
      ) : null}
      <span aria-live="polite" className="k:sr-only">
        {announcement}
      </span>
    </div>
  );
}

Typeahead.displayName = 'Typeahead';

export { Typeahead };
