import { Search, X } from 'lucide-react';
import * as React from 'react';
import { cn } from '../../lib/cn';
import { Button } from '../Button/Button';
import { Checkbox } from '../Checkbox/Checkbox';
import { Input } from '../Input/Input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../Select/Select';

// 结构化查询输入（PowerSearch）：过滤语法子集的 v1 实现。
//
// 语法与流程：
// - 输入框是 combobox：输入文字过滤字段建议（label / typeaheadAliases），
//   方向键移动、Enter 选中、Escape 关闭；
// - 选中字段后出现草稿面板：算子（原生 select）+ 按算子值类型渲染的编辑
//   控件（string / integer / float / empty / enum / enum_list）；Save 追加为
//   过滤 token，Cancel 放弃；
// - 配置了 contentSearchFieldKey 时，直接输入自由文本并回车会生成一个
//   内容检索过滤（string 算子）；
// - 过滤 token 可单独移除；hasClear 提供清空全部。
//
// v1 未做（记入 PARITY）：astryx 的完整算子值类型（date/time/relative/
// range/entity/nested/custom）、编辑既有 token、typeahead 结果的分组与
// 高亮、token 溢出折叠、bottom-sheet 呈现、自定义 token/editor 组件槽。

type FilterValue =
  | { readonly type: 'empty' }
  | { readonly type: 'string'; readonly value: string }
  | { readonly type: 'string_list'; readonly value: ReadonlyArray<string> }
  | { readonly type: 'integer'; readonly value: number }
  | { readonly type: 'float'; readonly value: number }
  | { readonly type: 'enum'; readonly value: string }
  | { readonly type: 'enum_list'; readonly value: ReadonlyArray<string> };

interface EnumItem {
  readonly value: string;
  readonly label: string;
}

type OperatorValue =
  | { readonly type: 'empty' }
  | { readonly type: 'string'; readonly searchSource?: unknown }
  | { readonly type: 'integer'; readonly minValue?: number; readonly maxValue?: number; readonly units?: string }
  | { readonly type: 'float'; readonly minValue?: number; readonly maxValue?: number; readonly units?: string }
  | { readonly type: 'enum'; readonly values: ReadonlyArray<EnumItem> }
  | { readonly type: 'enum_list'; readonly values: ReadonlyArray<EnumItem> };

interface PowerSearchOperator {
  readonly key: string;
  readonly label: string;
  readonly value: OperatorValue;
}

interface PowerSearchField {
  readonly key: string;
  readonly label: string;
  readonly operators: ReadonlyArray<PowerSearchOperator>;
  readonly defaultOperator?: string;
  readonly group?: string;
  readonly typeaheadAliases?: ReadonlyArray<string>;
}

interface PowerSearchConfig {
  readonly name: string;
  readonly fields: ReadonlyArray<PowerSearchField>;
  readonly contentSearchFieldKey?: string;
}

interface PowerSearchFilter {
  readonly field: string;
  readonly operator: string;
  readonly value: FilterValue;
}

type PowerSearchChangeType = 'add' | 'edit' | 'remove';
type PowerSearchSize = 'sm' | 'md' | 'lg';
type PowerSearchStatus = { type: 'warning' | 'error' | 'success'; message?: string };

interface PowerSearchProps extends Omit<React.ComponentProps<'div'>, 'onChange'> {
  /** 字段与算子的配置。 */
  config: PowerSearchConfig;
  /** 当前过滤条件（受控）。 */
  filters: ReadonlyArray<PowerSearchFilter>;
  /** 过滤条件变化：changeType 与受影响下标（清空全部时为 -1）。 */
  onChange: (
    filters: ReadonlyArray<PowerSearchFilter>,
    changeType: PowerSearchChangeType,
    index: number,
  ) => void;
  /** 输入框的可访问名，默认 Search。 */
  label?: string;
  /** 只给屏幕阅读器保留标签，默认 true。 */
  isLabelHidden?: boolean;
  /** 没有过滤条件时的占位文案。 */
  placeholder?: string;
  /** 挂载后聚焦输入框。 */
  hasAutoFocus?: boolean;
  /** 是否显示清空全部，默认 true。 */
  hasClear?: boolean;
  /** 清空全部按钮的可访问名，默认 "Clear all filters"。 */
  clearLabel?: string;
  /** 单个过滤 token 移除按钮的可访问名前缀，默认 "Remove filter"。 */
  removeLabel?: string;
  /** 只读：可以查看与移除？只读时全部交互禁用。 */
  isReadOnly?: boolean;
  /** 禁用整个控件。 */
  isDisabled?: boolean;
  /** 禁用原因，作为 title 提示。 */
  disabledMessage?: string;
  /** 校验状态。 */
  status?: PowerSearchStatus;
  /** 输入框前的图标。 */
  startIcon?: React.ReactNode;
  /** 字段建议最多显示条数，默认 10。 */
  maxSearchResults?: number;
  /** 结果计数（展示用）。 */
  resultCount?: number | string;
  /** 搜索栏末尾的自定义内容。 */
  endContent?: React.ReactNode;
  /** 尺寸档，默认 md。 */
  size?: PowerSearchSize;
}

const sizeClasses: Record<PowerSearchSize, string> = {
  sm: 'k:min-h-control-sm k:px-2 k:text-xs',
  md: 'k:min-h-control-md k:px-2.5 k:text-sm',
  lg: 'k:min-h-control-lg k:px-3 k:text-sm',
};

const statusClasses: Record<PowerSearchStatus['type'], string> = {
  warning: 'k:text-warning-ink',
  error: 'k:text-danger-ink',
  success: 'k:text-success-ink',
};

interface Draft {
  fieldKey: string;
  operatorKey: string;
  value: string | ReadonlyArray<string>;
}

function initialValue(operator: PowerSearchOperator): string | ReadonlyArray<string> {
  if (operator.value.type === 'enum_list') return [];
  if (operator.value.type === 'enum') return operator.value.values[0]?.value ?? '';
  return '';
}

function buildValue(operator: PowerSearchOperator, draft: Draft): FilterValue | null {
  switch (operator.value.type) {
    case 'empty':
      return { type: 'empty' };
    case 'string': {
      const text = typeof draft.value === 'string' ? draft.value.trim() : '';
      return text === '' ? null : { type: 'string', value: text };
    }
    case 'integer': {
      const number = Number.parseInt(typeof draft.value === 'string' ? draft.value : '', 10);
      return Number.isNaN(number) ? null : { type: 'integer', value: number };
    }
    case 'float': {
      const number = Number.parseFloat(typeof draft.value === 'string' ? draft.value : '');
      return Number.isNaN(number) ? null : { type: 'float', value: number };
    }
    case 'enum': {
      const text = typeof draft.value === 'string' ? draft.value : '';
      return text === '' ? null : { type: 'enum', value: text };
    }
    case 'enum_list': {
      const list = Array.isArray(draft.value) ? draft.value : [];
      return list.length === 0 ? null : { type: 'enum_list', value: list };
    }
    default:
      return null;
  }
}

function formatValue(filter: PowerSearchFilter, field: PowerSearchField | undefined): string {
  const operator = field?.operators.find((candidate) => candidate.key === filter.operator);
  const value = filter.value;
  if (value.type === 'empty') return '';
  if (value.type === 'string' || value.type === 'integer' || value.type === 'float') {
    return String(value.value);
  }
  if (value.type === 'enum') {
    const item = operator?.value.type === 'enum' ? operator.value.values.find((candidate) => candidate.value === value.value) : undefined;
    return item?.label ?? value.value;
  }
  if (value.type === 'enum_list') {
    const items = operator?.value.type === 'enum_list' ? operator.value.values : [];
    return value.value.map((entry) => items.find((candidate) => candidate.value === entry)?.label ?? entry).join(', ');
  }
  if (value.type === 'string_list') return value.value.join(', ');
  return '';
}

function PowerSearch({
  config,
  filters,
  onChange,
  label = 'Search',
  isLabelHidden = true,
  placeholder = 'Search...',
  hasAutoFocus = false,
  hasClear = true,
  clearLabel = 'Clear all filters',
  removeLabel = 'Remove filter',
  isReadOnly = false,
  isDisabled = false,
  disabledMessage,
  status,
  startIcon,
  maxSearchResults = 10,
  resultCount,
  endContent,
  size = 'md',
  className,
  ...props
}: PowerSearchProps) {
  const [query, setQuery] = React.useState('');
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const [activeIndex, setActiveIndex] = React.useState(-1);
  const [draft, setDraft] = React.useState<Draft | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const labelId = React.useId();
  const listboxId = React.useId();
  const statusId = React.useId();
  const operatorLabelId = React.useId();
  const valueLabelId = React.useId();
  const inactive = isDisabled || isReadOnly;

  const fieldByKey = React.useMemo(
    () => new Map(config.fields.map((field) => [field.key, field])),
    [config.fields],
  );

  const matches = React.useMemo(() => {
    const needle = query.trim().toLowerCase();
    return config.fields
      .filter((field) => {
        if (needle === '') return true;
        if (field.label.toLowerCase().includes(needle)) return true;
        return (field.typeaheadAliases ?? []).some((alias) => alias.toLowerCase().includes(needle));
      })
      .slice(0, maxSearchResults);
  }, [config.fields, query, maxSearchResults]);

  const contentField =
    config.contentSearchFieldKey != null ? fieldByKey.get(config.contentSearchFieldKey) : undefined;
  const contentOperator = contentField?.operators.find((operator) => operator.value.type === 'string');
  const freeTextValue = query.trim();
  const showFreeText = contentField != null && contentOperator != null && freeTextValue !== '';
  const optionCount = matches.length + (showFreeText ? 1 : 0);

  const draftField = draft != null ? fieldByKey.get(draft.fieldKey) : undefined;
  const draftOperator = draftField?.operators.find((operator) => operator.key === draft?.operatorKey);

  React.useEffect(() => {
    if (hasAutoFocus && !inactive) inputRef.current?.focus();
  }, [hasAutoFocus, inactive]);

  React.useEffect(() => {
    if (!isMenuOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (rootRef.current?.contains(event.target as Node)) return;
      setIsMenuOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [isMenuOpen]);

  const openDraft = (field: PowerSearchField) => {
    const operator =
      field.operators.find((candidate) => candidate.key === field.defaultOperator) ?? field.operators[0];
    if (operator == null) return;
    setDraft({ fieldKey: field.key, operatorKey: operator.key, value: initialValue(operator) });
    setQuery('');
    setIsMenuOpen(false);
  };

  const commitFreeText = () => {
    if (contentField == null || contentOperator == null || freeTextValue === '') return;
    const filter: PowerSearchFilter = {
      field: contentField.key,
      operator: contentOperator.key,
      value: { type: 'string', value: freeTextValue },
    };
    onChange([...filters, filter], 'add', filters.length);
    setQuery('');
    setIsMenuOpen(false);
  };

  const saveDraft = () => {
    if (draft == null || draftOperator == null) return;
    const value = buildValue(draftOperator, draft);
    if (value == null) return;
    onChange([...filters, { field: draft.fieldKey, operator: draft.operatorKey, value }], 'add', filters.length);
    setDraft(null);
  };

  const removeFilter = (index: number) => {
    if (inactive) return;
    onChange(
      filters.filter((_, position) => position !== index),
      'remove',
      index,
    );
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    // 只读/禁用时输入框仍可聚焦（读屏要能读出当前查询），但不能触发任何写操作。
    if (inactive) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (!isMenuOpen) {
        setIsMenuOpen(true);
        return;
      }
      event.preventDefault();
      const direction = event.key === 'ArrowDown' ? 1 : -1;
      setActiveIndex((previous) => {
        if (optionCount === 0) return -1;
        const start = previous < 0 ? (direction > 0 ? -1 : 0) : previous;
        return (start + direction + optionCount) % optionCount;
      });
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      if (activeIndex < 0) {
        // 没有移动过选项时，回车取第一个可用项：字段优先，其次自由文本。
        if (matches[0] != null) openDraft(matches[0]);
        else if (showFreeText) commitFreeText();
        return;
      }
      const field = matches[activeIndex];
      if (field != null) openDraft(field);
      else if (showFreeText && activeIndex === matches.length) commitFreeText();
      return;
    }
    if (event.key === 'Escape') {
      setIsMenuOpen(false);
      setActiveIndex(-1);
      return;
    }
    if (event.key === 'Backspace' && query === '' && filters.length > 0) {
      removeFilter(filters.length - 1);
    }
  };

  const menuOpen = isMenuOpen && !inactive && draft == null && optionCount > 0;

  return (
    <div
      className={cn('kynthos-power-search k:flex k:flex-col k:gap-1.5', className)}
      data-disabled={isDisabled || undefined}
      data-readonly={isReadOnly || undefined}
      data-size={size}
      data-slot="power-search"
      {...props}
    >
      <span className={cn('k:text-xs k:font-medium k:text-ink', isLabelHidden && 'k:sr-only')} id={labelId}>
        {label}
      </span>
      <div className="k:relative" ref={rootRef}>
        <div
          className={cn(
            'kynthos-power-search-control k:flex k:flex-wrap k:items-center k:gap-1 k:rounded-control k:border k:border-line-control k:bg-field k:py-1',
            // 焦点环画在整条控件框上（focus-within），token 里的移除按钮获得
            // 焦点时也保持同一个外轮廓；内层输入框不再画自己的环。
            'k:focus-within:outline-2 k:focus-within:outline-solid k:focus-within:outline-offset-2 k:focus-within:outline-accent',
            sizeClasses[size],
            // 禁用/只读用 inset 底 + 较弱边界，不叠整体透明度：过滤 token 的文字
            // 必须保持可读（opacity-60 会把文字压到 4.5:1 以下）。
            (isDisabled || isReadOnly) && 'k:bg-inset k:border-line',
            isDisabled && 'k:cursor-not-allowed',
            status?.type === 'error' && 'k:border-danger',
          )}
          data-slot="power-search-control"
          title={disabledMessage}
        >
          {startIcon != null ? (
            <span aria-hidden="true" className="k:flex k:shrink-0 k:items-center k:text-ink-3">
              {startIcon}
            </span>
          ) : (
            <Search aria-hidden="true" className="k:size-3.5 k:shrink-0 k:text-ink-3" />
          )}
          {filters.map((filter, index) => {
            const field = fieldByKey.get(filter.field);
            const operator = field?.operators.find((candidate) => candidate.key === filter.operator);
            const formatted = formatValue(filter, field);
            const text = [field?.label ?? filter.field, operator?.label, formatted]
              .filter((part) => part != null && part !== '')
              .join(' ');
            return (
              <span
                className="kynthos-power-search-token k:inline-flex k:max-w-56 k:items-center k:gap-1 k:rounded-chip k:bg-accent-tint k:px-1.5 k:py-0.5 k:text-xs k:text-accent-ink"
                data-slot="power-search-token"
                key={`${filter.field}-${filter.operator}-${index}`}
              >
                <span className="k:min-w-0 k:truncate">{text}</span>
                <button
                  aria-label={`${removeLabel} ${text}`}
                  className="k:relative k:inline-flex k:size-4 k:shrink-0 k:items-center k:justify-center k:rounded-full k:hover:bg-hover k:disabled:cursor-not-allowed k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-accent"
                  disabled={inactive}
                  onClick={() => removeFilter(index)}
                  type="button"
                >
                  <X aria-hidden="true" className="k:size-3" />
                  {/* 命中区：16px 的视觉按钮向外扩 4px 到 24px，满足 WCAG 2.5.8；
                      绝对定位不占布局，token 高度不受影响。 */}
                  <span
                    aria-hidden="true"
                    className="k:absolute k:-inset-1"
                    data-slot="power-search-token-remove-hit-area"
                  />
                </button>
              </span>
            );
          })}
          <input
            aria-activedescendant={
              menuOpen && activeIndex >= 0 ? `${listboxId}-option-${activeIndex}` : undefined
            }
            aria-autocomplete="list"
            aria-controls={menuOpen ? listboxId : undefined}
            aria-describedby={status?.message != null ? statusId : undefined}
            aria-expanded={menuOpen}
            aria-haspopup="listbox"
            aria-invalid={status?.type === 'error' || undefined}
            aria-label={isLabelHidden ? label : undefined}
            aria-labelledby={isLabelHidden ? undefined : labelId}
            aria-readonly={isReadOnly || undefined}
            autoComplete="off"
            className="k:min-w-24 k:flex-1 k:bg-transparent k:text-ink k:pointer-coarse:text-base k:outline-none k:placeholder:text-ink-3"
            data-slot="power-search-input"
            // 只读用 readOnly 而不是 disabled：值仍可聚焦、被读屏读出，
            // 但不能输入也不能打开建议（busy/只读都不等于 disabled）。
            disabled={isDisabled}
            readOnly={isReadOnly}
            onChange={(event) => {
              setQuery(event.target.value);
              setIsMenuOpen(true);
              setActiveIndex(-1);
            }}
            onFocus={() => {
              if (!inactive) setIsMenuOpen(true);
            }}
            onKeyDown={handleKeyDown}
            placeholder={filters.length === 0 ? placeholder : undefined}
            ref={inputRef}
            role="combobox"
            type="search"
            value={query}
          />
          {resultCount != null ? (
            <span className="k:ms-auto k:shrink-0 k:text-xs k:tabular-nums k:text-ink-3">
              {resultCount} {typeof resultCount === 'number' && resultCount === 1 ? 'result' : 'results'}
            </span>
          ) : null}
          {hasClear && filters.length > 0 ? (
            <button
              aria-label={clearLabel}
              className="k:relative k:shrink-0 k:rounded-chip k:px-1.5 k:text-xs k:text-ink-3 k:hover:bg-hover k:hover:text-ink k:disabled:cursor-not-allowed k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-accent"
              disabled={inactive}
              onClick={() => {
                onChange([], 'remove', -1);
                // Clear 按钮在清空后卸载；先把焦点交给输入框，避免焦点掉到 body。
                inputRef.current?.focus();
              }}
              type="button"
            >
              Clear
              {/* 命中区：文字按钮只有 16px 高，向外扩 4px 到 24px，满足 WCAG 2.5.8；
                  绝对定位不占布局，搜索栏高度不受影响。 */}
              <span
                aria-hidden="true"
                className="k:absolute k:-inset-1"
                data-slot="power-search-clear-hit-area"
              />
            </button>
          ) : null}
          {endContent != null ? <span className="k:shrink-0">{endContent}</span> : null}
        </div>

        {menuOpen ? (
          <ul
            className="k:absolute k:z-overlay k:mt-1 k:max-h-64 k:w-full k:overflow-auto k:rounded-card k:border k:border-line k:bg-surface k:p-1 k:shadow-overlay"
            data-slot="power-search-listbox"
            id={listboxId}
            role="listbox"
            aria-label="Filter fields"
          >
            {matches.map((field, index) => {
              const optionIndex = index;
              return (
                <li
                  aria-selected={activeIndex === optionIndex}
                  className={cn(
                    'k:cursor-pointer k:rounded-chip k:px-2 k:py-1.5 k:text-sm',
                    activeIndex === optionIndex ? 'k:bg-selected k:text-ink' : 'k:text-ink-2',
                  )}
                  data-field={field.key}
                  id={`${listboxId}-option-${optionIndex}`}
                  key={field.key}
                  onClick={() => openDraft(field)}
                  onMouseDown={(event) => event.preventDefault()}
                  role="option"
                >
                  <span className="k:block k:font-medium k:text-ink">{field.label}</span>
                  {field.group != null ? (
                    <span className="k:block k:text-xs k:text-ink-3">{field.group}</span>
                  ) : null}
                </li>
              );
            })}
            {showFreeText ? (
              <li
                aria-selected={activeIndex === matches.length}
                className={cn(
                  'k:flex k:cursor-pointer k:items-center k:gap-2 k:rounded-chip k:px-2 k:py-1.5 k:text-sm',
                  activeIndex === matches.length ? 'k:bg-selected k:text-ink' : 'k:text-ink-2',
                )}
                id={`${listboxId}-option-${matches.length}`}
                key="free-text"
                onClick={commitFreeText}
                onMouseDown={(event) => event.preventDefault()}
                role="option"
              >
                <Search aria-hidden="true" className="k:size-3.5 k:text-ink-3" />
                <span className="k:min-w-0 k:truncate">
                  Search for <span className="k:font-medium k:text-ink">“{freeTextValue}”</span>
                </span>
              </li>
            ) : null}
          </ul>
        ) : null}

        {draft != null && draftField != null && draftOperator != null ? (
          <div
            className="k:absolute k:z-overlay k:mt-1 k:w-full k:rounded-card k:border k:border-line k:bg-surface k:p-3 k:shadow-overlay"
            data-slot="power-search-draft"
          >
            <p className="k:text-xs k:font-medium k:text-ink">{draftField.label}</p>
            <div className="k:mt-2 k:flex k:flex-col k:gap-2">
              {draftField.operators.length > 1 ? (
                <div className="k:flex k:flex-col k:gap-1">
                  <span className="k:text-xs k:text-ink-2" id={operatorLabelId}>
                    Operator
                  </span>
                  <Select
                    aria-labelledby={operatorLabelId}
                    onValueChange={(next) => {
                      const operator =
                        draftField.operators.find((candidate) => candidate.key === next) ??
                        draftOperator;
                      setDraft({
                        fieldKey: draft.fieldKey,
                        operatorKey: operator.key,
                        value: initialValue(operator),
                      });
                    }}
                    value={draft.operatorKey}
                  >
                    <SelectTrigger size="sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {draftField.operators.map((operator) => (
                        <SelectItem key={operator.key} value={operator.key}>
                          {operator.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ) : null}
              {draftOperator.value.type === 'string' ? (
                <div className="k:flex k:flex-col k:gap-1">
                  <span className="k:text-xs k:text-ink-2" id={valueLabelId}>
                    Value
                  </span>
                  <Input
                    aria-labelledby={valueLabelId}
                    autoFocus
                    onChange={(event) => setDraft({ ...draft, value: event.target.value })}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault();
                        saveDraft();
                      }
                    }}
                    size="sm"
                    type="text"
                    value={typeof draft.value === 'string' ? draft.value : ''}
                  />
                </div>
              ) : null}
              {draftOperator.value.type === 'integer' || draftOperator.value.type === 'float' ? (
                <div className="k:flex k:flex-col k:gap-1">
                  <span className="k:text-xs k:text-ink-2" id={valueLabelId}>
                    Value{draftOperator.value.units != null ? ` (${draftOperator.value.units})` : ''}
                  </span>
                  <Input
                    aria-labelledby={valueLabelId}
                    autoFocus
                    max={draftOperator.value.maxValue}
                    min={draftOperator.value.minValue}
                    onChange={(event) => setDraft({ ...draft, value: event.target.value })}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault();
                        saveDraft();
                      }
                    }}
                    size="sm"
                    step={draftOperator.value.type === 'integer' ? 1 : 'any'}
                    type="number"
                    value={typeof draft.value === 'string' ? draft.value : ''}
                  />
                </div>
              ) : null}
              {draftOperator.value.type === 'enum' ? (
                <div className="k:flex k:flex-col k:gap-1">
                  <span className="k:text-xs k:text-ink-2" id={valueLabelId}>
                    Value
                  </span>
                  <Select
                    aria-labelledby={valueLabelId}
                    onValueChange={(next) => setDraft({ ...draft, value: next })}
                    value={typeof draft.value === 'string' ? draft.value : ''}
                  >
                    <SelectTrigger autoFocus size="sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {draftOperator.value.values.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ) : null}
              {draftOperator.value.type === 'enum_list' ? (
                <fieldset className="k:flex k:flex-col k:gap-1">
                  <legend className="k:text-xs k:text-ink-2">Values</legend>
                  {draftOperator.value.values.map((item) => {
                    const selected = Array.isArray(draft.value) && draft.value.includes(item.value);
                    return (
                      <Checkbox
                        checked={selected}
                        key={item.value}
                        label={item.label}
                        onCheckedChange={(next) => {
                          const current = Array.isArray(draft.value) ? draft.value : [];
                          setDraft({
                            ...draft,
                            value: next === true
                              ? [...current, item.value]
                              : current.filter((entry) => entry !== item.value),
                          });
                        }}
                      />
                    );
                  })}
                </fieldset>
              ) : null}
              {draftOperator.value.type !== 'empty' &&
              draftOperator.value.type !== 'string' &&
              draftOperator.value.type !== 'integer' &&
              draftOperator.value.type !== 'float' &&
              draftOperator.value.type !== 'enum' &&
              draftOperator.value.type !== 'enum_list' ? (
                <p className="k:text-xs k:text-warning-ink">
                  This value type is not supported yet; cancel and edit the query elsewhere.
                </p>
              ) : null}
              <div className="k:flex k:justify-end k:gap-2">
                <Button onClick={() => setDraft(null)} size="sm" type="button" variant="ghost">
                  Cancel
                </Button>
                <Button
                  disabled={buildValue(draftOperator, draft) == null}
                  onClick={saveDraft}
                  size="sm"
                  type="button"
                >
                  Save
                </Button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
      {status?.message != null ? (
        <span className={cn('k:text-xs', statusClasses[status.type])} id={statusId} role="status">
          {status.message}
        </span>
      ) : null}
    </div>
  );
}

PowerSearch.displayName = 'PowerSearch';

export { PowerSearch };
export type {
  EnumItem,
  FilterValue,
  OperatorValue,
  PowerSearchChangeType,
  PowerSearchConfig,
  PowerSearchField,
  PowerSearchFilter,
  PowerSearchOperator,
  PowerSearchProps,
  PowerSearchSize,
  PowerSearchStatus,
};
