import { ChevronDown } from 'lucide-react';
import { createContext, useContext, useId, useRef, useState } from 'react';
import type * as React from 'react';
import { cn } from '../../lib/cn';

// 树形列表（TreeList）：按 WAI-ARIA APG Tree View 模式实现。
// - 根是 role="tree"（有 header 时用 aria-labelledby 关联），每行 role="treeitem"，
//   aria-level 表示层级，父行用 aria-expanded 表示展开状态。
// - roving tabindex：同一时刻只有一行在 Tab 顺序里；方向键在可见行之间移动。
// - ArrowRight 展开父行或进入第一个子行，ArrowLeft 收起父行或回到父行，
//   Home/End 到首/尾可见行，Enter/Space 激活（父行切换展开并触发回调）。
// - 展开状态在内部保存，初始值来自每项的 isExpanded；点击行或箭头都会切换。
//
// v1 未做（记录在 PARITY）：typeahead 按字符跳转、多选（aria-multiselectable）、
// 受控展开/选择、展开动画与 useAnimatedLayout、拖拽排序。

type TreeListDensity = 'compact' | 'balanced' | 'spacious';
type TreeListVariant = 'lineGuides' | 'noGuides';

interface TreeListItemData {
  /** 唯一 id，用于展开状态、键盘定位与 React key。 */
  id: string;
  /** 主标签。 */
  label: React.ReactNode;
  /** 标签下方的次要文字。 */
  description?: string;
  /** 标签前的内容（图标、头像）。 */
  startContent?: React.ReactNode;
  /** 行尾内容（徽标、计数）。 */
  endContent?: React.ReactNode;
  /** 子节点；有子节点时该行可展开。 */
  children?: TreeListItemData[];
  /** 激活回调（点击或 Enter/Space）。 */
  onClick?: (event: React.MouseEvent<HTMLElement> | React.KeyboardEvent<HTMLElement>) => void;
  /** 目标地址；提供时行内渲染一个隐藏链接，激活时触发导航。 */
  href?: string;
  /** 链接的 target，仅在提供 href 时生效。 */
  target?: string;
  /** 是否禁用：仍可用方向键到达，但不展开、不导航、不触发回调。 */
  isDisabled?: boolean;
  /** 是否为选中行：写 aria-selected 并高亮。 */
  isSelected?: boolean;
  /** 是否初始展开；只对有子节点的项有意义。 */
  isExpanded?: boolean;
  /** 追加到行元素的类名。 */
  className?: string;
  /** 行元素的内联样式。 */
  style?: React.CSSProperties;
}

type TreeListProps = {
  /** 递归的树数据。 */
  items: TreeListItemData[];
  /** 行高与字号档，默认 balanced。 */
  density?: TreeListDensity;
  /** lineGuides 画层级连接线；noGuides 只保留缩进。 */
  variant?: TreeListVariant;
  /** 树标题；渲染在树上方并通过 aria-labelledby 关联。 */
  header?: React.ReactNode;
  /** 没有 header 时的可访问名。 */
  label?: string;
  /** 激活某行时调用（父行切换展开后）。 */
  onSelect?: (item: TreeListItemData) => void;
  className?: string;
  style?: React.CSSProperties;
};

interface TreeListContextValue {
  density: TreeListDensity;
  variant: TreeListVariant;
  hasExpandable: boolean;
  expandedIds: ReadonlySet<string>;
  activeId: string | null;
  setActiveId: (id: string) => void;
  toggle: (id: string) => void;
  activate: (
    item: TreeListItemData,
    event: React.MouseEvent<HTMLElement> | React.KeyboardEvent<HTMLElement>,
    row: HTMLElement,
  ) => void;
}

const TreeListContext = createContext<TreeListContextValue | null>(null);

function useTreeListContext(): TreeListContextValue {
  const context = useContext(TreeListContext);
  if (context == null) {
    throw new Error('TreeList 的行组件必须在 <TreeList> 内部渲染（Kynthos TreeList）。');
  }
  return context;
}

function collectExpandedIds(items: TreeListItemData[], target: Set<string>) {
  for (const item of items) {
    if (item.children != null && item.children.length > 0) {
      if (item.isExpanded === true) target.add(item.id);
      collectExpandedIds(item.children, target);
    }
  }
  return target;
}

function hasExpandableItem(items: TreeListItemData[]): boolean {
  return items.some(
    (item) =>
      (item.children != null && item.children.length > 0) ||
      (item.children != null && hasExpandableItem(item.children)),
  );
}

function findItemById(
  items: TreeListItemData[],
  id: string,
): TreeListItemData | undefined {
  for (const item of items) {
    if (item.id === id) return item;
    if (item.children != null) {
      const found = findItemById(item.children, id);
      if (found != null) return found;
    }
  }
  return undefined;
}

const densityClasses: Record<TreeListDensity, string> = {
  compact: 'k:min-h-control-sm k:py-0.5 k:text-xs',
  balanced: 'k:min-h-control-md k:py-1 k:text-sm',
  spacious: 'k:min-h-control-lg k:py-1.5 k:text-sm',
};

function TreeListRow({
  item,
  depth,
  parentId,
}: {
  item: TreeListItemData;
  depth: number;
  parentId?: string;
}) {
  const tree = useTreeListContext();
  const hasChildren = item.children != null && item.children.length > 0;
  const isExpanded = hasChildren && tree.expandedIds.has(item.id);
  const isSelected = item.isSelected === true;
  const isDisabled = item.isDisabled === true;
  const isActive = tree.activeId === item.id;

  function handleFocus() {
    tree.setActiveId(item.id);
  }

  function handleClick(event: React.MouseEvent<HTMLDivElement>) {
    if (isDisabled) return;
    tree.activate(item, event, event.currentTarget);
  }

  return (
    <div
      data-slot="tree-list-item"
      className="kynthos-tree-list-item k:flex k:flex-col k:gap-0.5"
    >
      <div
        role="treeitem"
        data-id={item.id}
        data-parent-id={parentId}
        data-slot="tree-list-item-row"
        data-selected={isSelected || undefined}
        data-disabled={isDisabled || undefined}
        aria-level={depth + 1}
        aria-expanded={hasChildren ? isExpanded : undefined}
        aria-selected={isSelected || undefined}
        aria-disabled={isDisabled || undefined}
        tabIndex={isActive ? 0 : -1}
        onClick={handleClick}
        onFocus={handleFocus}
        style={item.style}
        className={cn(
          'kynthos-tree-list-row k:relative k:flex k:w-full k:cursor-pointer k:items-center k:gap-1.5 k:rounded-control k:px-2 k:text-left k:transition-colors k:duration-fast k:ease-out-strong k:motion-reduce:transition-none',
          densityClasses[tree.density],
          isSelected
            ? 'k:bg-selected k:font-medium k:text-ink'
            : 'k:text-ink-2 k:hover:bg-hover k:hover:text-ink',
          // 禁用态靠 ink-3 降级（与 Text/Link 的 color="disabled" 一致），不再叠 opacity。
          isDisabled && 'k:cursor-not-allowed k:text-ink-3 k:hover:bg-transparent',
          'k:outline-none k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent',
          item.className,
        )}
      >
        {hasChildren ? (
          <span
            aria-hidden="true"
            data-slot="tree-list-chevron"
            data-state={isExpanded ? 'expanded' : 'collapsed'}
            onClick={(event) => {
              event.stopPropagation();
              if (!isDisabled) tree.toggle(item.id);
            }}
            className="kynthos-tree-list-chevron k:flex k:size-4 k:shrink-0 k:items-center k:justify-center k:text-ink-3"
          >
            <ChevronDown
              className={cn(
                'k:size-4 k:transition-transform k:duration-fast k:ease-out-strong k:motion-reduce:transition-none',
                !isExpanded && 'k:-rotate-90',
              )}
            />
          </span>
        ) : tree.hasExpandable ? (
          <span aria-hidden="true" className="k:size-4 k:shrink-0" />
        ) : null}
        {item.startContent != null ? (
          <span aria-hidden="true" className="k:flex k:size-4 k:shrink-0 k:items-center k:justify-center">
            {item.startContent}
          </span>
        ) : null}
        <span className="k:min-w-0 k:flex-1">
          <span className="k:block k:truncate">{item.label}</span>
          {item.description != null ? (
            <span className="k:block k:truncate k:text-2xs k:font-normal k:text-ink-3">
              {item.description}
            </span>
          ) : null}
        </span>
        {item.endContent != null ? (
          <span className="k:flex k:shrink-0 k:items-center">{item.endContent}</span>
        ) : null}
        {item.href != null ? (
          <a
            href={item.href}
            target={item.target}
            tabIndex={-1}
            aria-hidden="true"
            data-slot="tree-list-item-anchor"
            className="k:hidden"
          />
        ) : null}
      </div>
      {hasChildren ? (
        <div
          role="group"
          hidden={!isExpanded}
          data-slot="tree-list-item-children"
          className={cn(
            'k:flex k:flex-col k:gap-0.5',
            tree.variant === 'lineGuides'
              ? 'k:ml-3 k:border-l k:border-line k:pl-2'
              : 'k:pl-5',
          )}
        >
          {item.children?.map((child) => (
            <TreeListRow key={child.id} item={child} depth={depth + 1} parentId={item.id} />
          ))}
        </div>
      ) : null}
    </div>
  );
}

function TreeList({
  items,
  density = 'balanced',
  variant = 'lineGuides',
  header,
  label,
  onSelect,
  className,
  style,
}: TreeListProps) {
  const headerId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() =>
    collectExpandedIds(items, new Set<string>()),
  );
  const [activeId, setActiveId] = useState<string | null>(null);
  const currentActiveId = activeId ?? items[0]?.id ?? null;
  const hasExpandable = hasExpandableItem(items);

  function toggle(id: string) {
    setExpandedIds((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function activate(
    item: TreeListItemData,
    event: React.MouseEvent<HTMLElement> | React.KeyboardEvent<HTMLElement>,
    row: HTMLElement,
  ) {
    if (item.isDisabled === true) return;
    if (item.children != null && item.children.length > 0) toggle(item.id);
    item.onClick?.(event);
    onSelect?.(item);
    if (item.href != null) {
      row.querySelector<HTMLAnchorElement>('[data-slot="tree-list-item-anchor"]')?.click();
    }
  }

  function visibleRows(): HTMLElement[] {
    const root = containerRef.current;
    if (root == null) return [];
    return Array.from(root.querySelectorAll<HTMLElement>('[role="treeitem"]')).filter(
      (row) => row.closest('[hidden]') == null,
    );
  }

  function focusRow(row: HTMLElement | undefined) {
    if (row == null) return;
    row.focus();
    const id = row.dataset.id;
    if (id != null) setActiveId(id);
  }

  function firstChildRow(row: HTMLElement): HTMLElement | undefined {
    const wrapper = row.closest('[data-slot="tree-list-item"]');
    if (wrapper == null) return undefined;
    return Array.from(wrapper.querySelectorAll<HTMLElement>('[role="treeitem"]')).find(
      (candidate) => candidate !== row && candidate.closest('[hidden]') == null,
    );
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const target = event.target as HTMLElement;
    const row = target.closest<HTMLElement>('[role="treeitem"]');
    if (row == null) return;
    const rows = visibleRows();
    const index = rows.indexOf(row);
    if (index === -1) return;
    const id = row.dataset.id;
    const item = id != null ? findItemById(items, id) : undefined;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      focusRow(rows[index + 1]);
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      focusRow(rows[index - 1]);
      return;
    }
    if (event.key === 'Home') {
      event.preventDefault();
      focusRow(rows[0]);
      return;
    }
    if (event.key === 'End') {
      event.preventDefault();
      focusRow(rows[rows.length - 1]);
      return;
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      if (row.getAttribute('aria-expanded') === 'false' && id != null) {
        toggle(id);
      } else if (row.getAttribute('aria-expanded') === 'true') {
        focusRow(firstChildRow(row));
      }
      return;
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      if (row.getAttribute('aria-expanded') === 'true' && id != null) {
        toggle(id);
      } else {
        const rowParentId = row.dataset.parentId;
        if (rowParentId != null) {
          focusRow(rows.find((candidate) => candidate.dataset.id === rowParentId));
        }
      }
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (item != null) activate(item, event, row);
    }
  }

  return (
    <TreeListContext.Provider
      value={{
        density,
        variant,
        hasExpandable,
        expandedIds,
        activeId: currentActiveId,
        setActiveId,
        toggle,
        activate,
      }}
    >
      <div
        data-slot="tree-list"
        data-density={density}
        data-variant={variant}
        className={cn('kynthos-tree-list k:w-full k:text-ink', className)}
        style={style}
      >
      {header != null ? (
        <div
          id={headerId}
          data-slot="tree-list-header"
          className="k:pb-2 k:text-sm k:font-medium k:text-ink"
        >
          {header}
        </div>
      ) : null}
      <div
        ref={containerRef}
        role="tree"
        aria-label={header == null ? label : undefined}
        aria-labelledby={header != null ? headerId : undefined}
        data-slot="tree-list-tree"
        onKeyDown={handleKeyDown}
        className="k:flex k:flex-col k:gap-0.5"
      >
        {items.map((item) => (
          <TreeListRow key={item.id} item={item} depth={0} />
        ))}
      </div>
      </div>
    </TreeListContext.Provider>
  );
}

export { TreeList };
export type {
  TreeListItemData,
  TreeListProps,
  TreeListDensity,
  TreeListVariant,
};
