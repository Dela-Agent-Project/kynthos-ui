import { Search, X } from 'lucide-react';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type * as React from 'react';
import { cn } from '../../lib/cn';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '../Dialog/Dialog';
import { Kbd } from '../Kbd/Kbd';

// 命令面板（CommandPalette）：Dialog + 搜索输入 + listbox 结果列表的组合型组件
// （AGENTS.md 第 2 节登记例外：Dialog、Kbd）。
//
// 键盘与语义按 combobox + listbox 模式：
// - 输入框 role="combobox"，aria-expanded / aria-controls / aria-activedescendant
//   指向当前高亮项；选项 role="option" + aria-selected。
// - ArrowDown/ArrowUp 在可用项之间移动（跳过禁用项，两端循环），Enter 执行，
//   Esc 由 Dialog 关闭。点选项保持输入焦点并执行。
// - 结果按 item.group 自动分组；每组一个可见标题。
//
// v1 未做（记录在 PARITY）：异步 searchSource（远程搜索、bootstrap、loading 态）、
// 受控选中值（picker 模式）、自定义 renderItem、最近使用记录与拖拽。

interface CommandPaletteItem {
  /** 唯一 id。 */
  id: string;
  /** 主文字。 */
  label: string;
  /** 次要说明。 */
  description?: string;
  /** 分组名；相同分组名连续渲染在一起。 */
  group?: string;
  /** 标签前的图标。 */
  icon?: React.ReactNode;
  /** 右侧快捷键提示，例如 "⌘K"。 */
  shortcut?: string;
  /** 参与搜索的额外关键词。 */
  keywords?: string[];
  /** 禁用：可被看到但不会被方向键选中，也不能执行。 */
  isDisabled?: boolean;
  /** 选中该项时调用（在面板关闭前）。 */
  onSelect?: () => void;
}

type CommandPaletteProps = {
  /** 受控打开状态。 */
  open: boolean;
  /** 打开状态变化；Esc、点遮罩与执行命令都会报告 false。 */
  onOpenChange: (open: boolean) => void;
  /** 全部可搜索项。 */
  items: CommandPaletteItem[];
  /** 执行某项时调用；面板随后关闭。 */
  onSelect?: (item: CommandPaletteItem) => void;
  /** 对话框的可访问名，默认 "Command palette"。 */
  label?: string;
  /** 搜索框占位文字，默认 "Type a command or search…"。 */
  placeholder?: string;
  /** 没有匹配结果时的文字，默认 "No results"。 */
  emptyText?: string;
  /** 自定义底部区域；省略时显示键盘提示。 */
  footer?: React.ReactNode;
  /** 自定义匹配函数；默认不区分大小写匹配 label/description/keywords。 */
  filter?: (item: CommandPaletteItem, query: string) => boolean;
  /** 面板宽度（数字按像素），默认 640；不超过 min(width, 100vw - 32px)。 */
  width?: number | string;
  /** 结果区域最大高度（数字按像素），默认 480；不超过 min(maxHeight, 100dvh - 32px)。 */
  maxHeight?: number | string;
  className?: string;
};

interface CommandPaletteGroup {
  name: string | null;
  entries: { item: CommandPaletteItem; index: number }[];
}

// 默认匹配按相关度排序：完整命中 label 的项（例如输入 “table” 时的 Table）
// 必须排在只命中 description / keywords 的项前面，否则用户在精确输入组件名
// 后按 Enter 会被带进一个弱匹配的结果。返回 -1 表示不匹配。
function matchScore(item: CommandPaletteItem, query: string): number {
  const needle = query.trim().toLowerCase();
  if (needle === '') return 0;
  const label = item.label.toLowerCase();
  if (label === needle) return 100;
  if (label.startsWith(needle)) return 80;
  if (label.includes(needle)) return 60;
  const keywords = (item.keywords ?? []).map((value) => value.toLowerCase());
  if (keywords.includes(needle)) return 50;
  if (keywords.some((value) => value.startsWith(needle))) return 40;
  if (keywords.some((value) => value.includes(needle))) return 30;
  if ((item.description ?? '').toLowerCase().includes(needle)) return 20;
  return -1;
}

function defaultFilter(item: CommandPaletteItem, query: string): boolean {
  return matchScore(item, query) >= 0;
}

function groupEntries(
  filtered: CommandPaletteItem[],
): CommandPaletteGroup[] {
  const groups: CommandPaletteGroup[] = [];
  const byName = new Map<string | null, CommandPaletteGroup>();
  filtered.forEach((item, index) => {
    const name = item.group ?? null;
    let group = byName.get(name);
    if (group == null) {
      group = { name, entries: [] };
      byName.set(name, group);
      groups.push(group);
    }
    group.entries.push({ item, index });
  });
  return groups;
}

function CommandPalette({
  open,
  onOpenChange,
  items,
  onSelect,
  label = 'Command palette',
  placeholder = 'Type a command or search…',
  emptyText = 'No results',
  footer,
  filter = defaultFilter,
  width = 640,
  maxHeight = 480,
  className,
}: CommandPaletteProps) {
  const baseId = useId();
  const listId = `${baseId}-listbox`;
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(-1);

  const filtered = useMemo(() => {
    const matched = items.filter((item) => filter(item, query));
    // 自定义 filter 只决定“是否出现”，排序交给调用方；默认 filter 额外按
    // 相关度稳定排序，同分保留调用方给的顺序。
    if (filter !== defaultFilter || query.trim() === '') return matched;
    return matched
      .map((item, index) => ({ item, index, score: matchScore(item, query) }))
      .sort((a, b) => b.score - a.score || a.index - b.index)
      .map((entry) => entry.item);
  }, [items, query, filter]);
  const groups = useMemo(() => groupEntries(filtered), [filtered]);

  // 查询变化后把高亮落到第一个可用项；没有可用项时为 -1。
  useEffect(() => {
    setActiveIndex(filtered.findIndex((item) => item.isDisabled !== true));
  }, [filtered]);

  // 关闭后清空查询，下次打开从完整列表开始。
  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  // 高亮项滚入视野。
  useEffect(() => {
    if (activeIndex < 0) return;
    const option = listRef.current?.querySelector<HTMLElement>(
      `[data-option-index="${activeIndex}"]`,
    );
    option?.scrollIntoView?.({ block: 'nearest' });
  }, [activeIndex]);

  function moveActive(direction: 1 | -1) {
    const enabled = filtered
      .map((item, index) => (item.isDisabled === true ? -1 : index))
      .filter((index) => index >= 0);
    if (enabled.length === 0) return;
    const current = enabled.indexOf(activeIndex);
    const nextPosition =
      current === -1
        ? direction === 1
          ? 0
          : enabled.length - 1
        : (current + direction + enabled.length) % enabled.length;
    setActiveIndex(enabled[nextPosition] ?? -1);
  }

  function select(index: number) {
    const item = filtered[index];
    if (item == null || item.isDisabled === true) return;
    item.onSelect?.();
    onSelect?.(item);
    onOpenChange(false);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      moveActive(1);
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      moveActive(-1);
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      select(activeIndex);
    }
  }

  const activeOptionId =
    activeIndex >= 0 ? `${baseId}-option-${activeIndex}` : undefined;
  const widthValue = typeof width === 'number' ? `${width}px` : width;
  const maxHeightValue = typeof maxHeight === 'number' ? `${maxHeight}px` : maxHeight;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        hasCloseButton={false}
        data-slot="command-palette"
        className={cn(
          'kynthos-command-palette k:mt-20 k:flex k:flex-col k:gap-0 k:overflow-hidden k:p-0',
          className,
        )}
        onOpenAutoFocus={(event) => {
          // 记录 opener 必须发生在焦点进入面板之前；input 不用 autoFocus，
          // 由这里在 DialogContent 记录完 opener 之后主动聚焦。
          event.preventDefault();
          inputRef.current?.focus();
        }}
        style={{
          // 375px 屏幕时收到 343px；高度同样按视口封顶，结果区内部滚动，
          // 输入、清除按钮与页脚始终可见。
          // 面板带 mt-20（80px），定位容器另有 p-4（上下各 16px）：
          // 可用高度 = 100dvh - 32px - 80px，矮视口（812×375、375×420）
          // 才不会让 footer 被裁掉。
          width: `min(${widthValue}, calc(100vw - 32px))`,
          maxWidth: 'calc(100vw - 32px)',
          maxHeight: `min(${maxHeightValue}, calc(100dvh - 112px))`,
        }}
      >
        <DialogTitle className="k:sr-only">{label}</DialogTitle>
        <DialogDescription className="k:sr-only">
          Type to filter the list, use the arrow keys to move, press Enter to run a command,
          or press Escape to close.
        </DialogDescription>
        <div
          data-slot="command-palette-input"
          className="k:flex k:shrink-0 k:items-center k:gap-2 k:border-b k:border-line k:px-3"
        >
          <Search aria-hidden="true" className="k:size-4 k:shrink-0 k:text-ink-3" />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded={filtered.length > 0}
            aria-controls={filtered.length > 0 ? listId : undefined}
            aria-activedescendant={activeOptionId}
            aria-autocomplete="list"
            aria-label={label}
            placeholder={placeholder}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={handleKeyDown}
            data-slot="command-palette-search"
            className="k:h-control-xl k:min-w-0 k:flex-1 k:bg-transparent k:text-sm k:text-ink k:outline-none k:placeholder:text-ink-3 k:pointer-coarse:text-base"
          />
          {query !== '' ? (
            <button
              type="button"
              aria-label="Clear search"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              data-slot="command-palette-clear"
              className="k:inline-flex k:size-control-sm k:shrink-0 k:items-center k:justify-center k:rounded-control k:text-ink-3 k:transition-colors k:duration-fast k:hover:bg-hover k:hover:text-ink k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:motion-reduce:transition-none"
            >
              <X aria-hidden="true" className="k:size-3.5" />
            </button>
          ) : null}
          {/* 触屏没有 Esc 键，给一个可见的关闭出口；桌面保持原样
              （hidden 只在 pointer: coarse 下被 inline-flex 覆盖）。 */}
          <DialogClose
            aria-label="Close search"
            data-slot="command-palette-close"
            className="k:hidden k:size-control-lg k:shrink-0 k:items-center k:justify-center k:rounded-control k:text-ink-3 k:transition-colors k:duration-fast k:hover:bg-hover k:hover:text-ink k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:pointer-coarse:inline-flex k:motion-reduce:transition-none"
          >
            <X aria-hidden="true" className="k:size-4" />
          </DialogClose>
        </div>
        <div
          ref={listRef}
          data-slot="command-palette-results"
          className="k:min-h-0 k:flex-1 k:overflow-y-auto k:p-2"
        >
          {filtered.length === 0 ? (
            <div
              role="status"
              data-slot="command-palette-empty"
              className="k:px-3 k:py-8 k:text-center k:text-sm k:text-ink-3"
            >
              {emptyText}
            </div>
          ) : (
            <div
              id={listId}
              role="listbox"
              aria-label={label}
              data-slot="command-palette-listbox"
              className="k:flex k:flex-col"
            >
              {groups.map((group, groupIndex) => (
                <div
                  key={group.name ?? '__ungrouped'}
                  role="group"
                  aria-labelledby={
                    group.name != null ? `${baseId}-group-${groupIndex}` : undefined
                  }
                  data-slot="command-palette-group"
                >
                  {group.name != null ? (
                    <div
                      id={`${baseId}-group-${groupIndex}`}
                      role="presentation"
                      className="k:px-2 k:pb-1 k:pt-2 k:text-2xs k:font-medium k:text-ink-3"
                    >
                      {group.name}
                    </div>
                  ) : null}
                  {group.entries.map(({ item, index }) => {
                    const isActive = index === activeIndex;
                    const isDisabled = item.isDisabled === true;
                    return (
                      <div
                        key={item.id}
                        id={`${baseId}-option-${index}`}
                        role="option"
                        aria-selected={isActive}
                        aria-disabled={isDisabled || undefined}
                        data-option-index={index}
                        data-active={isActive || undefined}
                        data-disabled={isDisabled || undefined}
                        data-slot="command-palette-option"
                        onMouseMove={() => {
                          if (!isDisabled) setActiveIndex(index);
                        }}
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => select(index)}
                        className={cn(
                          'k:flex k:min-h-control-md k:cursor-pointer k:select-none k:items-center k:gap-2 k:rounded-control k:px-2 k:py-1.5 k:text-sm',
                          isActive
                            ? 'k:bg-selected k:text-ink'
                            : 'k:text-ink-2 k:hover:bg-hover k:hover:text-ink',
                          isDisabled &&
                            'k:cursor-not-allowed k:text-ink-3 k:opacity-60 k:hover:bg-transparent',
                        )}
                      >
                        {item.icon != null ? (
                          <span
                            aria-hidden="true"
                            className="k:flex k:size-4 k:shrink-0 k:items-center k:justify-center k:text-ink-3"
                          >
                            {item.icon}
                          </span>
                        ) : null}
                        <span className="k:min-w-0 k:flex-1">
                          <span className="k:block k:truncate">{item.label}</span>
                          {item.description != null ? (
                            <span
                              className={cn(
                                'k:block k:truncate k:text-xs',
                                isActive ? 'k:text-ink-2' : 'k:text-ink-3',
                              )}
                            >
                              {item.description}
                            </span>
                          ) : null}
                        </span>
                        {item.shortcut != null ? (
                          <span className="k:flex k:shrink-0 k:items-center">
                            <Kbd size="sm">{item.shortcut}</Kbd>
                          </span>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          )}
        </div>
        <div
          data-slot="command-palette-footer"
          className="k:flex k:shrink-0 k:flex-wrap k:items-center k:justify-end k:gap-3 k:border-t k:border-line k:px-3 k:py-2 k:text-2xs k:text-ink-3"
        >
          {footer ?? (
            <>
              <span className="k:inline-flex k:items-center k:gap-1">
                <Kbd size="sm" label="Up arrow">
                  ↑
                </Kbd>
                <Kbd size="sm" label="Down arrow">
                  ↓
                </Kbd>
                to navigate
              </span>
              <span className="k:inline-flex k:items-center k:gap-1">
                <Kbd size="sm">Enter</Kbd>
                to select
              </span>
              <span className="k:inline-flex k:items-center k:gap-1">
                <Kbd size="sm">Esc</Kbd>
                to close
              </span>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export { CommandPalette };
export type { CommandPaletteItem, CommandPaletteProps };
