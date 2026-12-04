import { ChevronDown, Loader2, X } from 'lucide-react';
import { Popover } from 'radix-ui';
import * as React from 'react';
import { cn } from '../../lib/cn';

// 多值搜索输入：搜索 → 选择 → 可移除的 chip，适合标签、成员、过滤器。
// 数据源沿用 astryx 的 SearchSource 形状：search(query) 返回匹配项，
// bootstrap() 返回聚焦时的初始列表；两者都可同步或异步，cancel 可中止
// 上一次请求。
//
// 交互约定：
// - 菜单是 listbox，焦点始终留在输入框，活动项通过 aria-activedescendant
//   关联；方向键移动、Enter 选择、Escape 关闭、Backspace 在空查询时删除
//   最后一枚 token。
// - 已选项从结果里过滤掉；hasCreate 时额外提供 “Create …” 行。
// - 增删都通过 aria-live polite 区域播报（WCAG 4.1.3）。
//
// v1 边界：不实现 astryx 的 bottom-sheet 展示、tokenOverflowBehavior、
// handleRef 命令式句柄与 renderItem 之外的 menu 定制；hasCreate 生成的新项
// 只带 id 与 label，不调用远端创建接口。
export interface TokenizerItem {
  id: string;
  label: string;
  disabled?: boolean;
}

export interface TokenizerSearchSource<T extends TokenizerItem = TokenizerItem> {
  /** 查询文本；实现方可以返回 Promise。 */
  search(query: string): Promise<T[]> | T[];
  /** 聚焦或空查询时展示的初始列表。 */
  bootstrap(): Promise<T[]> | T[];
  /** 新一轮查询开始或菜单关闭时中止上一次请求。 */
  cancel?(): void;
}

export type TokenizerChange<T extends TokenizerItem> =
  | { item: T; type: 'add' | 'create' | 'remove' }
  | { type: 'reorder' };

export type TokenizerSize = 'sm' | 'md' | 'lg';
export type TokenizerStatusType = 'error' | 'warning' | 'success';

export interface TokenizerStatus {
  type: TokenizerStatusType;
  message?: React.ReactNode;
}

type TokenizerOwnProps<T extends TokenizerItem> = {
  /** 标签文字，始终渲染；isLabelHidden 只做视觉隐藏。 */
  label: React.ReactNode;
  /** 搜索数据源。 */
  searchSource: TokenizerSearchSource<T>;
  /** 当前已选项。 */
  value: T[];
  /** 选择发生变化时回调；change 说明增、删、创建的类型。 */
  onChange: (items: T[], change: TokenizerChange<T>) => void;
  placeholder?: string;
  /** 最多可选数量；达到后输入框转为只读并保持焦点，移除一枚 chip 后恢复输入。 */
  maxEntries?: number;
  /** 有值时显示清除全部按钮。 */
  hasClear?: boolean;
  /** 清除全部按钮的可访问名，默认 "Clear all"。 */
  clearLabel?: string;
  /** 单枚 token 移除按钮的可访问名前缀，默认 "Remove"。 */
  removeLabel?: string;
  /** 自定义已选 token；默认渲染带移除按钮的 chip。 */
  renderToken?: (item: T, onRemove: () => void) => React.ReactNode;
  /** 自定义结果行；默认渲染 label。 */
  renderItem?: (item: T) => React.ReactNode;
  isDisabled?: boolean;
  /** 禁用原因，写入控件容器的 title。 */
  disabledMessage?: string;
  status?: TokenizerStatus;
  description?: React.ReactNode;
  isLabelHidden?: boolean;
  isRequired?: boolean;
  isOptional?: boolean;
  /** 表单提交名；每个已选项渲染一个隐藏 input。 */
  htmlName?: string;
  /** 聚焦时在输入前展示 bootstrap 列表。 */
  hasEntriesOnFocus?: boolean;
  /** 结果行上限，默认 10。 */
  maxMenuItems?: number;
  /** 查询长度下限，默认 1；hasCreate 时非空查询可直接创建。 */
  minQueryLength?: number;
  /** 无匹配时的提示，默认 "No results found"。 */
  emptySearchText?: React.ReactNode;
  /** 输入框自动聚焦。 */
  hasAutoFocus?: boolean;
  size?: TokenizerSize;
  /** 搜索防抖毫秒数，默认 150；同步数据源可设 0。 */
  debounceMs?: number;
  /** 允许从自由文本创建新项。 */
  hasCreate?: boolean;
  /** 查询文本变化时回调。 */
  onChangeQuery?: (query: string) => void;
  /** 输入框起始图标。 */
  startIcon?: React.ReactNode;
  /** 输入行末尾内容（按钮、计数等）。 */
  endContent?: React.ReactNode;
  /** 整个字段的宽度：数字按像素，字符串原样使用。 */
  width?: number | string;
  id?: string;
};

export type TokenizerProps<T extends TokenizerItem = TokenizerItem> = TokenizerOwnProps<T> &
  Omit<
    React.HTMLAttributes<HTMLDivElement>,
    keyof TokenizerOwnProps<T> | 'onChange' | 'children'
  >;

const controlSizeClasses: Record<TokenizerSize, string> = {
  sm: 'k:min-h-control-sm k:px-2 k:py-1 k:text-xs',
  md: 'k:min-h-control-md k:px-2.5 k:py-1.5 k:text-sm',
  lg: 'k:min-h-control-lg k:rounded-card k:px-3 k:py-2 k:text-sm',
};

const statusColorClasses: Record<TokenizerStatusType, string> = {
  error: 'k:text-danger-ink',
  warning: 'k:text-warning-ink',
  success: 'k:text-success-ink',
};

const optionClasses =
  'kynthos-tokenizer-option k:flex k:cursor-pointer k:items-center k:gap-2 k:rounded-chip k:px-2.5 k:py-1.5 k:text-sm k:text-ink k:data-active:bg-hover k:data-disabled:pointer-events-none k:data-disabled:opacity-50';

const listboxIdSuffix = '-listbox';
const optionIdSuffix = '-option';

function Tokenizer<T extends TokenizerItem = TokenizerItem>({
  label,
  searchSource,
  value,
  onChange,
  placeholder = 'Search...',
  maxEntries,
  hasClear = false,
  clearLabel = 'Clear all',
  removeLabel = 'Remove',
  renderToken,
  renderItem,
  isDisabled = false,
  disabledMessage,
  status,
  description,
  isLabelHidden = false,
  isRequired = false,
  isOptional = false,
  htmlName,
  hasEntriesOnFocus = false,
  maxMenuItems = 10,
  minQueryLength = 1,
  emptySearchText = 'No results found',
  hasAutoFocus = false,
  size = 'md',
  debounceMs = 150,
  hasCreate = false,
  onChangeQuery,
  startIcon,
  endContent,
  width,
  id,
  className,
  style,
  ...rest
}: TokenizerProps<T>) {
  const baseId = React.useId();
  const inputId = id ?? `${baseId}-input`;
  const labelId = `${baseId}-label`;
  const descriptionId = `${baseId}-description`;
  const messageId = `${baseId}-message`;
  const listboxId = `${baseId}${listboxIdSuffix}`;

  const inputRef = React.useRef<HTMLInputElement>(null);
  const controlRef = React.useRef<HTMLDivElement>(null);
  const [query, setQuery] = React.useState('');
  const [isOpen, setIsOpen] = React.useState(false);
  const [results, setResults] = React.useState<T[]>([]);
  const [isBusy, setIsBusy] = React.useState(false);
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [announcement, setAnnouncement] = React.useState('');

  const limitReached = maxEntries != null && value.length >= maxEntries;
  const selectedIds = new Set(value.map((item) => item.id));
  const trimmedQuery = query.trim();
  const isError = status?.type === 'error';
  const message = status?.message;
  const messageType = status?.type ?? null;
  const describedBy = [description ? descriptionId : null, message != null ? messageId : null]
    .filter(Boolean)
    .join(' ');

  const visibleResults = results
    .filter((item) => !selectedIds.has(item.id))
    .slice(0, maxMenuItems);
  const createItem: T | null =
    hasCreate &&
    trimmedQuery !== '' &&
    !visibleResults.some(
      (item) => item.label.toLowerCase() === trimmedQuery.toLowerCase(),
    ) &&
    !value.some((item) => item.label.toLowerCase() === trimmedQuery.toLowerCase())
      ? ({ id: `create:${trimmedQuery}`, label: trimmedQuery } as T)
      : null;

  type MenuEntry = { kind: 'item' | 'create'; item: T };
  const menuEntries: MenuEntry[] = [
    ...visibleResults.map((item) => ({ kind: 'item' as const, item })),
    ...(createItem != null ? [{ kind: 'create' as const, item: createItem }] : []),
  ];
  const activeEntry = menuEntries[Math.min(activeIndex, menuEntries.length - 1)];

  const announce = React.useCallback((text: string) => {
    setAnnouncement(text);
  }, []);

  const closeMenu = React.useCallback(() => {
    setIsOpen(false);
    setActiveIndex(0);
  }, []);

  // 数据源查询：debounce 后执行；查询为空时只在 hasEntriesOnFocus 下取
  // bootstrap，否则清空结果。每次 effect 结束都取消上一轮。
  React.useEffect(() => {
    if (!isOpen || isDisabled) {
      setResults([]);
      setIsBusy(false);
      return;
    }
    const canSearch =
      trimmedQuery === ''
        ? hasEntriesOnFocus
        : trimmedQuery.length >= minQueryLength || hasCreate;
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
    hasCreate,
    debounceMs,
    searchSource,
  ]);

  React.useEffect(() => {
    if (activeIndex >= menuEntries.length) setActiveIndex(0);
  }, [activeIndex, menuEntries.length]);

  // 达到上限时关闭菜单：输入框改为只读，菜单已无法继续添加，不能留一个
  // 没有焦点的浮层悬在页面上。
  React.useEffect(() => {
    if (limitReached) closeMenu();
  }, [limitReached, closeMenu]);

  const updateQuery = (next: string) => {
    setQuery(next);
    setActiveIndex(0);
    onChangeQuery?.(next);
  };

  const focusInput = () => {
    inputRef.current?.focus();
  };

  const addItem = (item: T, type: 'add' | 'create') => {
    if (isDisabled || limitReached) return;
    const nextValue = [...value, item];
    onChange(nextValue, { item, type });
    announce(`${item.label} added.`);
    updateQuery('');
    const nextLimitReached = maxEntries != null && nextValue.length >= maxEntries;
    setIsOpen(!nextLimitReached && hasEntriesOnFocus);
    setActiveIndex(0);
    focusInput();
  };

  const removeItem = (item: T) => {
    if (isDisabled) return;
    onChange(
      value.filter((entry) => entry.id !== item.id),
      { item, type: 'remove' },
    );
    announce(`${item.label} removed.`);
    focusInput();
  };

  const clearAll = () => {
    if (isDisabled || value.length === 0) return;
    // astryx 的 onChange 每次只点名一个 item；清除全部时点名最后一项。
    const last = value[value.length - 1];
    if (last == null) return;
    onChange([], { item: last, type: 'remove' });
    announce('All selections removed.');
    focusInput();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (isDisabled) return;
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (limitReached) break;
        if (!isOpen) {
          if (hasEntriesOnFocus || query !== '') setIsOpen(true);
        } else if (menuEntries.length > 0) {
          setActiveIndex((index) => (index + 1) % menuEntries.length);
        }
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (isOpen && menuEntries.length > 0) {
          setActiveIndex((index) => (index - 1 + menuEntries.length) % menuEntries.length);
        }
        break;
      case 'Enter':
        if (isOpen && activeEntry != null) {
          event.preventDefault();
          addItem(activeEntry.item, activeEntry.kind === 'create' ? 'create' : 'add');
        }
        break;
      case 'Escape':
        if (isOpen) {
          event.preventDefault();
          closeMenu();
        }
        break;
      case 'Backspace':
        if (query === '' && value.length > 0) {
          const last = value[value.length - 1];
          if (last != null) {
            event.preventDefault();
            removeItem(last);
          }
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
      data-slot="tokenizer"
      data-size={size}
      data-invalid={isError || undefined}
      data-disabled={isDisabled || undefined}
      className={cn('kynthos-tokenizer k:grid k:min-w-0 k:gap-1.5', className)}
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
          setIsOpen(next);
          if (!next) setActiveIndex(0);
        }}
      >
        <Popover.Anchor asChild>
          <div
            ref={controlRef}
            title={isDisabled ? disabledMessage : undefined}
            data-invalid={isError || undefined}
            data-disabled={isDisabled || undefined}
            className={cn(
              'kynthos-tokenizer-control k:flex k:w-full k:min-w-0 k:flex-wrap k:items-center k:gap-1 k:rounded-control k:border k:border-line-control k:bg-field k:transition k:duration-base k:ease-out-strong k:motion-reduce:transition-none',
              // 焦点环画在控件框上（focus-within），与 NumberInput 一致；
              // chip 删除按钮获得焦点时也保持同一个外轮廓，内层 input 不画环。
              'k:focus-within:outline-2 k:focus-within:outline-solid k:focus-within:outline-offset-2 k:focus-within:outline-accent',
              controlSizeClasses[size],
              !isDisabled && 'k:hover:border-ink-3',
              isError && 'k:border-danger-ink k:shadow-invalid',
              !isDisabled && isError && 'k:hover:border-danger-ink',
              // 禁用态用 inset 底 + 较弱边界，不叠整体透明度：
              // 已选 chip 的文字必须保持可读。
              isDisabled && 'k:bg-inset k:border-line',
            )}
          >
            {startIcon != null ? (
              <span className="k:flex k:size-4 k:shrink-0 k:items-center k:justify-center k:text-ink-3">
                {startIcon}
              </span>
            ) : null}
            {value.map((item) => {
              const handleRemove = () => removeItem(item);
              if (renderToken != null) {
                return (
                  <React.Fragment key={item.id}>{renderToken(item, handleRemove)}</React.Fragment>
                );
              }
              return (
                <span
                  key={item.id}
                  data-slot="tokenizer-token"
                  className="kynthos-tokenizer-token k:inline-flex k:max-w-full k:items-center k:gap-1 k:rounded-full k:border k:border-line k:bg-inset k:ps-2 k:pe-1 k:py-0.5 k:text-xs k:text-ink"
                >
                  <span className="k:min-w-0 k:truncate">{item.label}</span>
                  <button
                    type="button"
                    aria-label={`${removeLabel} ${item.label}`}
                    disabled={isDisabled}
                    onClick={handleRemove}
                    className="k:relative k:flex k:size-4 k:shrink-0 k:items-center k:justify-center k:rounded-full k:text-ink-3 k:hover:bg-hover-strong k:hover:text-ink k:disabled:cursor-not-allowed k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-1 k:focus-visible:outline-accent"
                  >
                    <X aria-hidden="true" className="k:size-3" />
                    {/* 命中区：16px 按钮视觉不变，向外扩 4px 到 24px（WCAG 2.5.8 对
                        所有指针类型生效，不只是触屏）；绝对定位不占布局。 */}
                    <span
                      aria-hidden="true"
                      data-slot="tokenizer-token-remove-hit-area"
                      className="k:absolute k:-inset-1"
                    />
                  </button>
                </span>
              );
            })}
            <input
              ref={inputRef}
              id={inputId}
              type="text"
              role="combobox"
              aria-expanded={isOpen}
              aria-controls={isOpen ? listboxId : undefined}
              aria-autocomplete="list"
              aria-activedescendant={
                isOpen && activeEntry != null
                  ? `${baseId}${optionIdSuffix}-${activeIndex}`
                  : undefined
              }
              aria-labelledby={labelId}
              aria-describedby={describedBy || undefined}
              aria-invalid={isError || undefined}
              aria-required={isRequired || undefined}
              aria-disabled={isDisabled || limitReached || undefined}
              readOnly={isDisabled || limitReached}
              disabled={isDisabled}
              autoFocus={hasAutoFocus}
              autoComplete="off"
              placeholder={value.length === 0 ? placeholder : undefined}
              value={query}
              onChange={(event) => {
                if (limitReached) return;
                updateQuery(event.target.value);
                if (event.target.value !== '' || hasEntriesOnFocus) setIsOpen(true);
              }}
              onFocus={() => {
                if (limitReached) return;
                if (hasEntriesOnFocus || query !== '') setIsOpen(true);
              }}
              onKeyDown={handleKeyDown}
              className={cn(
                // 触屏下字号提到 16px，避免 iOS Safari 聚焦放大；输入框高度 h-6
                // 与 text-base 的 24px 行高一致，不会撑破控件。
                'kynthos-tokenizer-input k:h-6 k:min-w-16 k:flex-1 k:rounded-chip k:bg-transparent k:px-1 k:py-0 k:text-ink k:pointer-coarse:text-base k:outline-none k:placeholder:text-ink-3',
                size === 'sm' ? 'k:text-xs' : 'k:text-sm',
                isDisabled && 'k:cursor-not-allowed k:placeholder:text-ink-2',
                limitReached && 'k:cursor-not-allowed',
              )}
            />
            {isBusy ? (
              <Loader2
                aria-hidden="true"
                className="k:size-3.5 k:shrink-0 k:animate-spin k:text-ink-3"
              />
            ) : null}
            {endContent != null ? (
              <span className="k:ms-auto k:flex k:shrink-0 k:items-center k:gap-1 k:text-ink-3">
                {endContent}
              </span>
            ) : null}
            {hasClear && value.length > 0 && !isDisabled ? (
              <button
                type="button"
                aria-label={clearLabel}
                onClick={clearAll}
                className="k:flex k:size-6 k:shrink-0 k:items-center k:justify-center k:rounded-full k:text-ink-3 k:transition-colors k:duration-fast k:hover:bg-hover k:hover:text-ink k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:motion-reduce:transition-none"
              >
                <X aria-hidden="true" className="k:size-3.5" />
              </button>
            ) : (
              <ChevronDown
                aria-hidden="true"
                className="k:ms-auto k:size-3.5 k:shrink-0 k:text-ink-3"
              />
            )}
          </div>
        </Popover.Anchor>
        <Popover.Portal>
          <Popover.Content
            data-slot="tokenizer-menu"
            align="start"
            sideOffset={6}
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
            style={{
              minWidth: 'var(--radix-popover-trigger-width)',
              ...(typeof width === 'number' ? { width: `${width}px` } : {}),
            }}
            className="kynthos-tokenizer-menu k:z-overlay k:flex k:max-h-96 k:min-w-40 k:flex-col k:overflow-hidden k:rounded-card k:border k:border-line k:bg-surface k:p-1 k:text-ink k:shadow-overlay"
          >
            <ul
              role="listbox"
              id={listboxId}
              aria-label={typeof label === 'string' ? label : undefined}
              className="k:m-0 k:max-h-80 k:list-none k:overflow-y-auto k:p-0"
            >
              {menuEntries.map((entry, index) => (
                <li
                  key={`${entry.kind}-${entry.item.id}`}
                  id={`${baseId}${optionIdSuffix}-${index}`}
                  role="option"
                  aria-selected={false}
                  aria-disabled={entry.item.disabled || undefined}
                  data-active={index === Math.min(activeIndex, menuEntries.length - 1) || undefined}
                  data-disabled={entry.item.disabled || undefined}
                  className={optionClasses}
                  onMouseDown={(event) => event.preventDefault()}
                  onMouseMove={() => setActiveIndex(index)}
                  onClick={() => {
                    if (entry.item.disabled) return;
                    addItem(entry.item, entry.kind === 'create' ? 'create' : 'add');
                  }}
                >
                  {entry.kind === 'create' ? (
                    <span className="k:truncate">Create “{entry.item.label}”</span>
                  ) : renderItem != null ? (
                    renderItem(entry.item)
                  ) : (
                    <span className="k:truncate">{entry.item.label}</span>
                  )}
                </li>
              ))}
            </ul>
            {!isBusy && menuEntries.length === 0 ? (
              <div
                role="presentation"
                className="k:px-2.5 k:py-2 k:text-xs k:text-ink-3"
              >
                {emptySearchText}
              </div>
            ) : null}
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
      <span role="status" aria-live="polite" className="k:sr-only">
        {announcement}
      </span>
      {htmlName != null
        ? value.map((item) => (
            <input key={item.id} type="hidden" name={htmlName} value={item.id} />
          ))
        : null}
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

Tokenizer.displayName = 'Tokenizer';

export { Tokenizer };
