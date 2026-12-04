import { Check, ChevronDown, Search, X } from 'lucide-react';
import * as React from 'react';
import { Popover } from 'radix-ui';
import { cn } from '../../lib/cn';

// 多选下拉：触发器显示已选数量/标签/徽章，面板里是带复选框指示的选项行。
// 与 astryx MultiSelector 对齐的公开面（v1）：options、value/onChange、
// triggerDisplay、hasSelectAll、hasSearch、hasClear、状态与尺寸、htmlName。
//
// 交互与无障碍：
// - 触发器是带 aria-haspopup="listbox" 的按钮；打开后焦点进入搜索框
//   （有搜索时）或第一个选项行。选项是 role="option" 的真实按钮，
//   方向键在行间移动（roving tabindex），Enter/Space 切换，Escape 关闭并回焦。
// - 选中状态用 aria-selected 表达；行首的勾选框只是装饰（aria-hidden）。
// - 变化后通过 aria-live polite 播报新的选择数量。
//
// v1 未做：variant（input/secondary/ghost）、bottom-sheet/adaptive 展示、
// changeAction、hasCreate、renderTrigger/handleRef、action 列网格、
// section/divider 选项、indicatorPosition 与 renderOption。
export interface MultiSelectorOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export type MultiSelectorOptionInput = string | MultiSelectorOption;
export type MultiSelectorSize = 'sm' | 'md' | 'lg';
export type MultiSelectorTriggerDisplay = 'count' | 'labels' | 'badges';
export type MultiSelectorStatusType = 'error' | 'warning' | 'success';

export interface MultiSelectorStatus {
  type: MultiSelectorStatusType;
  message?: React.ReactNode;
}

type MultiSelectorOwnProps = {
  /** 标签文字，始终渲染；isLabelHidden 只做视觉隐藏。 */
  label: React.ReactNode;
  /** 选项列表；字符串等价于 { value: 字符串, label: 同一字符串 }。 */
  options: readonly MultiSelectorOptionInput[];
  /** 已选值集合（受控）。 */
  value: string[];
  /** 选择变化时回调，参数是新的完整集合。 */
  onChange: (value: string[]) => void;
  placeholder?: string;
  size?: MultiSelectorSize;
  /** 触发器里已选项的呈现方式，默认 count。 */
  triggerDisplay?: MultiSelectorTriggerDisplay;
  /** badges 模式下最多显示几个徽章，其余折叠为 +N，默认 3。 */
  maxBadges?: number;
  /** 显示全选行。 */
  hasSelectAll?: boolean;
  /** 全选行的文案，默认 "Select all"。 */
  selectAllLabel?: string;
  /** 在面板顶部显示搜索框。 */
  hasSearch?: boolean;
  /** 搜索框占位文字，默认 "Search..."。 */
  searchPlaceholder?: string;
  /** 搜索框的可访问名，默认 "Search options"。 */
  searchLabel?: string;
  /** 清空搜索按钮的可访问名，默认 "Clear search"。 */
  clearSearchLabel?: string;
  /** 没有选项时的提示，默认 "No options"。 */
  emptyText?: React.ReactNode;
  /** 搜索无匹配时的提示，默认 "No results found"。 */
  emptySearchText?: React.ReactNode;
  /** 有选中值时显示清除按钮。 */
  hasClear?: boolean;
  /** 清除按钮的可访问名，默认 "Clear selection"。 */
  clearLabel?: string;
  isDisabled?: boolean;
  /** 只读：值保持可见、可聚焦、可提交，但不能修改。 */
  isReadOnly?: boolean;
  /** 禁用原因，写入触发器的 title。 */
  disabledMessage?: string;
  status?: MultiSelectorStatus;
  description?: React.ReactNode;
  isLabelHidden?: boolean;
  isRequired?: boolean;
  isOptional?: boolean;
  /** 表单提交名；每个已选值渲染一个隐藏 input（与原生 multiple select 一致）。 */
  htmlName?: string;
  /** 整个字段的宽度：数字按像素，字符串原样使用。 */
  width?: number | string;
  /** 触发按钮 id；不传时自动生成。 */
  id?: string;
};

export type MultiSelectorProps = MultiSelectorOwnProps &
  Omit<React.HTMLAttributes<HTMLDivElement>, keyof MultiSelectorOwnProps>;

const triggerSizeClasses: Record<MultiSelectorSize, string> = {
  sm: 'k:h-control-sm k:px-2.5 k:text-xs',
  md: 'k:h-control-md k:px-3 k:text-sm',
  lg: 'k:h-control-lg k:rounded-card k:px-4 k:text-sm',
};

const statusColorClasses: Record<MultiSelectorStatusType, string> = {
  error: 'k:text-danger-ink',
  warning: 'k:text-warning-ink',
  success: 'k:text-success-ink',
};

function normalizeOptions(
  options: readonly MultiSelectorOptionInput[],
): MultiSelectorOption[] {
  return options.map((option) =>
    typeof option === 'string' ? { value: option, label: option } : option,
  );
}

function MultiSelector({
  label,
  options,
  value,
  onChange,
  placeholder = 'Select...',
  size = 'md',
  triggerDisplay = 'count',
  maxBadges = 3,
  hasSelectAll = false,
  selectAllLabel = 'Select all',
  hasSearch = false,
  searchPlaceholder = 'Search...',
  searchLabel = 'Search options',
  clearSearchLabel = 'Clear search',
  emptyText = 'No options',
  emptySearchText = 'No results found',
  hasClear = false,
  clearLabel = 'Clear selection',
  isDisabled = false,
  isReadOnly = false,
  disabledMessage,
  status,
  description,
  isLabelHidden = false,
  isRequired = false,
  isOptional = false,
  htmlName,
  width,
  id,
  className,
  style,
  ...rest
}: MultiSelectorProps) {
  const baseId = React.useId();
  const triggerId = id ?? `${baseId}-trigger`;
  const labelId = `${baseId}-label`;
  const descriptionId = `${baseId}-description`;
  const messageId = `${baseId}-message`;
  const listboxId = `${baseId}-listbox`;
  const searchId = `${baseId}-search`;

  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const searchRef = React.useRef<HTMLInputElement>(null);
  const optionRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState('');
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [announcement, setAnnouncement] = React.useState('');

  const normalized = React.useMemo(() => normalizeOptions(options), [options]);
  const selectedSet = new Set(value);
  const trimmedQuery = query.trim().toLowerCase();
  const filtered = normalized.filter(
    (option) => trimmedQuery === '' || option.label.toLowerCase().includes(trimmedQuery),
  );
  const selectedOptions = normalized.filter((option) => selectedSet.has(option.value));
  const enabledOptions = normalized.filter((option) => !option.disabled);
  const areAllSelected =
    enabledOptions.length > 0 && enabledOptions.every((option) => selectedSet.has(option.value));
  // 全选行只在未搜索时出现，并且是 listbox 的第一个 option：方向键从它进入
  // 第一条真实选项，焦点顺序与视觉顺序一致。optionRefs 的下标按这个合并顺序编排。
  const showSelectAll = hasSelectAll && trimmedQuery === '';
  const optionCount = filtered.length + (showSelectAll ? 1 : 0);
  const optionOffset = showSelectAll ? 1 : 0;

  const isError = status?.type === 'error';
  const message = status?.message;
  const describedBy = [description ? descriptionId : null, message != null ? messageId : null]
    .filter(Boolean)
    .join(' ');
  const isInteractive = !isDisabled && !isReadOnly;

  function commit(next: string[], text: string) {
    onChange(next);
    setAnnouncement(text);
  }

  function toggleOption(option: MultiSelectorOption) {
    if (option.disabled || !isInteractive) return;
    const next = selectedSet.has(option.value)
      ? value.filter((entry) => entry !== option.value)
      : [...value, option.value];
    commit(
      next,
      `${option.label} ${selectedSet.has(option.value) ? 'deselected' : 'selected'}. ${next.length} selected.`,
    );
  }

  function toggleAll() {
    if (!isInteractive) return;
    if (areAllSelected) {
      commit(
        value.filter((entry) => !enabledOptions.some((option) => option.value === entry)),
        'All options deselected.',
      );
      return;
    }
    const next = [...value];
    for (const option of enabledOptions) {
      if (!next.includes(option.value)) next.push(option.value);
    }
    commit(next, `All options selected. ${next.length} selected.`);
  }

  function clearAll() {
    commit([], 'All selections cleared.');
    triggerRef.current?.focus();
  }

  // 面板打开时由 Radix 的 FocusScope 聚焦内容里第一个可聚焦元素：有搜索时是
  // 搜索框，否则是第一个选项行（或全选行）。键盘移动由下面的 moveActive 直接
  // 把焦点交给目标行，不再用 effect 抢焦点。
  function focusOption(index: number) {
    setActiveIndex(index);
    optionRefs.current[index]?.focus();
  }

  function moveActive(delta: number) {
    if (optionCount === 0) return;
    focusOption((activeIndex + delta + optionCount) % optionCount);
  }

  function handleListKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      moveActive(1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      moveActive(-1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      focusOption(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      focusOption(Math.max(0, optionCount - 1));
    }
  }

  function handleSearchKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      optionRefs.current[activeIndex]?.focus();
    } else if (event.key === 'Enter') {
      if (showSelectAll && activeIndex === 0) {
        event.preventDefault();
        toggleAll();
        return;
      }
      const option = filtered[activeIndex - optionOffset];
      if (option != null) {
        event.preventDefault();
        toggleOption(option);
      }
    }
  }

  const triggerLabel = (() => {
    if (selectedOptions.length === 0) {
      return <span className="k:text-ink-3">{placeholder}</span>;
    }
    if (triggerDisplay === 'labels') {
      return <span className="k:truncate">{selectedOptions.map((o) => o.label).join(', ')}</span>;
    }
    if (triggerDisplay === 'badges') {
      const shown = selectedOptions.slice(0, maxBadges);
      const overflow = selectedOptions.length - shown.length;
      return (
        <span className="k:flex k:min-w-0 k:flex-wrap k:items-center k:gap-1">
          {shown.map((option) => (
            <span
              key={option.value}
              className="k:inline-flex k:max-w-40 k:items-center k:rounded-full k:border k:border-line k:bg-inset k:px-2 k:py-0.5 k:text-xs k:text-ink"
            >
              <span className="k:truncate">{option.label}</span>
            </span>
          ))}
          {overflow > 0 ? <span className="k:text-xs k:text-ink-3">+{overflow}</span> : null}
        </span>
      );
    }
    return (
      <span>
        {selectedOptions.length === 1
          ? selectedOptions[0]?.label
          : `${selectedOptions.length} selected`}
      </span>
    );
  })();

  const rootStyle: React.CSSProperties = {
    ...(width != null ? { width: typeof width === 'number' ? `${width}px` : width } : {}),
    ...style,
  };

  return (
    <div
      data-slot="multi-selector"
      data-size={size}
      data-invalid={isError || undefined}
      data-disabled={isDisabled || undefined}
      data-readonly={isReadOnly || undefined}
      className={cn('kynthos-multi-selector k:grid k:min-w-0 k:gap-1.5', className)}
      style={rootStyle}
      {...rest}
    >
      <div className="k:flex k:flex-wrap k:items-baseline k:gap-1">
        <label id={labelId} htmlFor={triggerId} className={cn('k:text-sm k:font-medium k:text-ink', isLabelHidden ? 'k:sr-only' : undefined)}>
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
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) setQuery('');
        }}
      >
        <div className="k:relative k:w-full k:min-w-0">
          <Popover.Trigger asChild>
            <button
              ref={triggerRef}
              type="button"
              id={triggerId}
              disabled={isDisabled}
              title={isDisabled ? disabledMessage : undefined}
              role="combobox"
              aria-haspopup="listbox"
              aria-expanded={open}
              aria-controls={open ? listboxId : undefined}
              aria-labelledby={labelId}
              aria-describedby={describedBy || undefined}
              aria-invalid={isError || undefined}
              aria-required={isRequired || undefined}
              aria-readonly={isReadOnly || undefined}
              onClick={(event) => {
                if (isReadOnly) event.preventDefault();
              }}
              onPointerDown={(event) => {
                if (isReadOnly) event.preventDefault();
              }}
              onKeyDown={(event) => {
                if (isReadOnly && (event.key === 'Enter' || event.key === ' ')) {
                  event.preventDefault();
                }
              }}
              data-slot="multi-selector-trigger"
              className={cn(
                'kynthos-multi-selector-trigger k:flex k:w-full k:min-w-0 k:items-center k:gap-2 k:rounded-control k:border k:border-line-control k:bg-field k:text-left k:text-ink k:transition k:duration-base k:ease-out-strong k:outline-none k:hover:border-ink-3 k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:disabled:cursor-not-allowed k:disabled:bg-inset k:disabled:border-line k:read-only:bg-inset k:aria-invalid:border-danger-ink k:aria-invalid:shadow-invalid k:motion-reduce:transition-none',
                triggerSizeClasses[size],
                hasClear && value.length > 0 && isInteractive ? 'k:pe-16' : undefined,
              )}
            >
              <span className="k:flex k:min-w-0 k:flex-1 k:items-center k:gap-2 k:truncate">
                {triggerLabel}
              </span>
              {!isReadOnly ? (
                <ChevronDown
                  aria-hidden="true"
                  className={cn(
                    'k:size-3.5 k:shrink-0 k:text-ink-3 k:transition-transform k:duration-fast k:motion-reduce:transition-none',
                    open && 'k:rotate-180',
                  )}
                />
              ) : null}
            </button>
          </Popover.Trigger>
          {hasClear && value.length > 0 && isInteractive ? (
            <button
              type="button"
              aria-label={clearLabel}
              onClick={clearAll}
              className="k:absolute k:end-8 k:top-1/2 k:flex k:size-6 k:-translate-y-1/2 k:items-center k:justify-center k:rounded-full k:text-ink-3 k:transition-colors k:duration-fast k:hover:bg-hover k:hover:text-ink k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:motion-reduce:transition-none"
            >
              <X aria-hidden="true" className="k:size-3.5" />
            </button>
          ) : null}
        </div>
        <Popover.Portal>
          <Popover.Content
            data-slot="multi-selector-popup"
            align="start"
            sideOffset={4}
            collisionPadding={8}
            onOpenAutoFocus={(event) => {
              // 有搜索时聚焦搜索框；否则让 Radix 聚焦第一个选项行。这里统一
              // 阻止默认，再手动交给目标，避免聚焦到面板容器本身。
              event.preventDefault();
              if (hasSearch) searchRef.current?.focus();
              else optionRefs.current[0]?.focus();
            }}
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              triggerRef.current?.focus();
            }}
            // 弹层宽度跟随触发器：CSS 变量只能走内联 style，不能用 Tailwind 4 的
            // `w-(--var)` 写法（组件里禁止）。
            style={{ width: 'var(--radix-popover-trigger-width)' }}
            className="kynthos-multi-selector-popup k:z-overlay k:flex k:max-h-80 k:flex-col k:overflow-hidden k:rounded-card k:border k:border-line k:bg-surface k:text-ink k:shadow-overlay"
          >
            {hasSearch ? (
              <div className="k:flex k:items-center k:gap-2 k:border-b k:border-line k:px-2.5 k:py-1.5">
                <Search aria-hidden="true" className="k:size-4 k:shrink-0 k:text-ink-3" />
                <input
                  ref={searchRef}
                  id={searchId}
                  type="text"
                  value={query}
                  placeholder={searchPlaceholder}
                  aria-label={searchLabel}
                  aria-controls={listboxId}
                  autoComplete="off"
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setActiveIndex(0);
                  }}
                  onKeyDown={handleSearchKeyDown}
                  className="k:h-8 k:min-w-0 k:flex-1 k:bg-transparent k:text-sm k:pointer-coarse:text-base k:text-ink k:outline-none k:placeholder:text-ink-3"
                />
                {query !== '' ? (
                  <button
                    type="button"
                    aria-label={clearSearchLabel}
                    onClick={() => {
                      setQuery('');
                      setActiveIndex(0);
                      searchRef.current?.focus();
                    }}
                    className="k:flex k:size-6 k:shrink-0 k:items-center k:justify-center k:rounded-full k:text-ink-3 k:hover:bg-hover k:hover:text-ink"
                  >
                    <X aria-hidden="true" className="k:size-3.5" />
                  </button>
                ) : null}
              </div>
            ) : null}
            <div
              role="listbox"
              id={listboxId}
              aria-labelledby={labelId}
              aria-multiselectable="true"
              onKeyDown={handleListKeyDown}
              className="k:min-h-0 k:flex-1 k:overflow-y-auto k:p-1"
            >
              {showSelectAll ? (
                <button
                  ref={(node) => {
                    optionRefs.current[0] = node;
                  }}
                  type="button"
                  role="option"
                  aria-selected={areAllSelected}
                  data-active={activeIndex === 0 || undefined}
                  tabIndex={activeIndex === 0 ? 0 : -1}
                  onFocus={() => setActiveIndex(0)}
                  onClick={toggleAll}
                  className="kynthos-multi-selector-option k:flex k:w-full k:items-center k:gap-2 k:rounded-chip k:px-2.5 k:py-1.5 k:text-left k:text-sm k:font-medium k:text-ink k:data-active:bg-hover k:hover:bg-hover k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:-outline-offset-2 k:focus-visible:outline-accent"
                >
                  <span
                    aria-hidden="true"
                    data-checked={areAllSelected || undefined}
                    className={cn(
                      'k:grid k:size-4 k:shrink-0 k:place-items-center k:rounded-chip k:border k:border-line-control k:bg-field',
                      areAllSelected && 'k:border-accent k:bg-accent k:text-on-accent',
                    )}
                  >
                    {areAllSelected ? <Check className="k:size-3" strokeWidth={3} /> : null}
                  </span>
                  {selectAllLabel}
                </button>
              ) : null}
              {filtered.map((option, index) => {
                const isSelected = selectedSet.has(option.value);
                const entryIndex = index + optionOffset;
                return (
                  <button
                    key={option.value}
                    ref={(node) => {
                      optionRefs.current[entryIndex] = node;
                    }}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    aria-disabled={option.disabled || undefined}
                    data-active={entryIndex === activeIndex || undefined}
                    data-selected={isSelected || undefined}
                    tabIndex={entryIndex === activeIndex ? 0 : -1}
                    onFocus={() => setActiveIndex(entryIndex)}
                    onClick={() => toggleOption(option)}
                    className={cn(
                      'kynthos-multi-selector-option k:flex k:w-full k:items-center k:gap-2 k:rounded-chip k:px-2.5 k:py-1.5 k:text-left k:text-sm k:text-ink k:data-active:bg-hover k:aria-disabled:pointer-events-none k:aria-disabled:opacity-50 k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:-outline-offset-2 k:focus-visible:outline-accent',
                    )}
                  >
                    <span
                      aria-hidden="true"
                      data-checked={isSelected || undefined}
                      className={cn(
                        'k:grid k:size-4 k:shrink-0 k:place-items-center k:rounded-chip k:border k:border-line-control k:bg-field',
                        isSelected && 'k:border-accent k:bg-accent k:text-on-accent',
                      )}
                    >
                      {isSelected ? <Check className="k:size-3" strokeWidth={3} /> : null}
                    </span>
                    <span className="k:min-w-0 k:flex-1 k:truncate">{option.label}</span>
                  </button>
                );
              })}
              {filtered.length === 0 ? (
                <div
                  data-slot="multi-selector-empty-state"
                  className="kynthos-multi-selector-empty-state k:px-2.5 k:py-2 k:text-sm k:text-ink-3"
                >
                  {trimmedQuery === '' ? emptyText : emptySearchText}
                </div>
              ) : null}
            </div>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
      {message != null && message !== '' && status != null ? (
        <span
          id={messageId}
          role={isError ? 'alert' : 'status'}
          className={cn('k:wrap-anywhere k:text-xs', statusColorClasses[status.type])}
        >
          {message}
        </span>
      ) : null}
      <span role="status" aria-live="polite" className="k:sr-only">
        {announcement}
      </span>
      {htmlName != null
        ? value.map((entry) => (
            <input key={entry} type="hidden" name={htmlName} value={entry} />
          ))
        : null}
    </div>
  );
}

MultiSelector.displayName = 'MultiSelector';

export { MultiSelector };
