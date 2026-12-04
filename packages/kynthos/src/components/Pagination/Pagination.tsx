import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import type * as React from 'react';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { cn } from '../../lib/cn';

// 分页导航：<nav> 地标 + 上一页/下一页 + 页码窗口。variant 覆盖 astryx 的
// pages / count / compact / dots / input / none 六种呈现；每页条数与总条数
// 用于计算页数与读数。页码按钮用 aria-current="page" 标当前页。
//
// v1 未做：getPageHref 链接渲染（与 LinkProvider 一起做）、changeAction 乐观
// 更新、游标分页的 hasMore 完整读数（cursor 模式只保证上一页/下一页可用）。
// 每页大小选择器用原生 <select>，不额外引入组合组件。

type PaginationVariant = 'pages' | 'count' | 'compact' | 'dots' | 'input' | 'none';
type PaginationSize = 'sm' | 'md';

type PaginationProps = {
  /** 当前页（从 1 开始，受控）。 */
  page: number;
  /** 页码变化回调；上一页/下一页/页码/首页末页/输入框都会走到这里。 */
  onValueChange?: (page: number) => void;
  /**
   * @deprecated 与兄弟组件的命名对齐后统一用 onValueChange；保留别名是为了
   * 兼容 Table 等既有调用方，同时传时以 onValueChange 为准。
   */
  onChange?: (page: number) => void;
  /** 总条数；未给 totalPages 时用它和 pageSize 计算页数。 */
  totalItems?: number;
  /** 总页数；优先于 totalItems。 */
  totalPages?: number;
  /** 每页条数，默认 10。 */
  pageSize?: number;
  /** 每页条数选项；提供时显示原生选择器。 */
  pageSizeOptions?: readonly number[];
  /** 每页条数变化回调；之后组件会报告第 1 页。 */
  onPageSizeChange?: (pageSize: number) => void;
  /** 页码与读数之间的呈现方式，默认 pages。 */
  variant?: PaginationVariant;
  /** input 变体里数字框前的名词，默认 "Page"。 */
  pageLabel?: string;
  /** 显示首页/末页按钮。input 默认显示，compact 默认隐藏，其他变体忽略。 */
  hasFirstLast?: boolean;
  /** 上一页/下一页一次前进的页数，默认 1；越界时落到首末页。 */
  step?: number;
  /** pages 变体里当前页两侧各显示几个页码，默认 1。 */
  siblingCount?: number;
  size?: PaginationSize;
  isDisabled?: boolean;
  /** nav 地标名，默认 "Pagination"。 */
  label?: string;
  className?: string;
} & Omit<React.ComponentProps<'nav'>, 'children' | 'className' | 'aria-label' | 'onChange'>;

const iconButtonClass =
  'kynthos-pagination-item k:inline-flex k:min-w-0 k:items-center k:justify-center k:gap-1 k:rounded-control k:border k:border-line-control k:bg-field k:text-ink k:outline-none k:transition-colors k:duration-fast k:ease-out-strong k:hover:bg-hover k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:disabled:cursor-not-allowed k:disabled:border-line k:disabled:bg-inset k:disabled:text-ink-3 k:disabled:hover:bg-inset k:motion-reduce:transition-none';

const sizeClasses: Record<PaginationSize, string> = {
  sm: 'k:h-control-sm k:min-w-control-sm k:px-2 k:text-xs',
  md: 'k:h-control-md k:min-w-control-md k:px-2.5 k:text-sm',
};

const scrollFocusClasses =
  'k:outline-none k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent';

// 输入框与每页选择器跟随 size 档位；md 与页码按钮同为 32px。
const fieldHeightClasses: Record<PaginationSize, string> = {
  sm: 'k:h-control-sm',
  md: 'k:h-control-md',
};

function clampPage(page: number, totalPages: number | undefined): number {
  if (totalPages == null || totalPages < 1) return Math.max(1, page);
  return Math.min(Math.max(1, page), totalPages);
}

// 页码窗口：始终保留第 1 页与最后一页，中间用省略号收拢。
function buildPageItems(
  current: number,
  totalPages: number,
  siblingCount: number,
): (number | 'ellipsis')[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }
  const start = Math.max(2, current - siblingCount);
  const end = Math.min(totalPages - 1, current + siblingCount);
  const items: (number | 'ellipsis')[] = [1];
  if (start > 2) {
    items.push('ellipsis');
  } else {
    for (let value = 2; value < start; value += 1) items.push(value);
  }
  for (let value = start; value <= end; value += 1) items.push(value);
  if (end < totalPages - 1) {
    items.push('ellipsis');
  } else {
    for (let value = end + 1; value < totalPages; value += 1) items.push(value);
  }
  items.push(totalPages);
  return items;
}

function Pagination({
  page,
  onValueChange,
  onChange,
  totalItems,
  totalPages,
  pageSize = 10,
  pageSizeOptions,
  onPageSizeChange,
  variant = 'pages',
  pageLabel = 'Page',
  hasFirstLast,
  step = 1,
  siblingCount = 1,
  size = 'md',
  isDisabled = false,
  label = 'Pagination',
  className,
  ...props
}: PaginationProps) {
  const baseId = useId();
  const inputId = `${baseId}-page-input`;
  const pageSizeId = `${baseId}-page-size`;
  // onValueChange 是正式回调；onChange 只作为兼容别名，优先级更低。
  const reportPage = onValueChange ?? onChange;
  const knownTotalPages =
    totalPages ?? (totalItems != null ? Math.max(1, Math.ceil(totalItems / pageSize)) : undefined);
  const lastPage = knownTotalPages ?? Math.max(page, 1);
  const canGoPrevious = !isDisabled && page > 1;
  const canGoNext = !isDisabled && (knownTotalPages == null || page < lastPage);
  const showFirstLast =
    hasFirstLast ?? (variant === 'input' && knownTotalPages != null);
  const stride = Math.max(1, Math.trunc(step));

  // input 变体的输入框是半受控：提交（Enter/失焦）时钳制并报告。
  const [pageInput, setPageInput] = useState(String(page));
  useEffect(() => {
    setPageInput(String(page));
  }, [page]);

  // 横向溢出时 nav 自己进入 Tab 序（axe scrollable-region-focusable）：全部按钮
  // 被禁用时内部没有可聚焦内容，键盘用户否则滚不动这条导航。
  const navRef = useRef<HTMLElement | null>(null);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const checkOverflow = useCallback(() => {
    const element = navRef.current;
    if (element == null) return;
    setIsOverflowing(element.scrollWidth > element.clientWidth + 1);
  }, []);
  useEffect(() => {
    checkOverflow();
  });
  useEffect(() => {
    const element = navRef.current;
    if (element == null || typeof ResizeObserver === 'undefined') return;
    checkOverflow();
    const observer = new ResizeObserver(checkOverflow);
    observer.observe(element);
    return () => observer.disconnect();
  }, [checkOverflow]);

  function goTo(next: number) {
    if (isDisabled) return;
    const clamped = clampPage(next, knownTotalPages);
    if (clamped !== page) reportPage?.(clamped);
  }

  function commitPageInput() {
    const parsed = Number.parseInt(pageInput, 10);
    if (Number.isNaN(parsed)) {
      setPageInput(String(page));
      return;
    }
    const clamped = clampPage(parsed, knownTotalPages);
    setPageInput(String(clamped));
    goTo(clamped);
  }

  const pageButtonClass = (isCurrent: boolean) =>
    cn(
      'kynthos-pagination-item k:inline-flex k:items-center k:justify-center k:rounded-control k:border k:outline-none k:transition-colors k:duration-fast k:ease-out-strong k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:motion-reduce:transition-none',
      sizeClasses[size],
      isCurrent
        ? 'k:border-accent k:bg-accent k:font-medium k:text-on-accent k:hover:bg-accent-hover'
        : 'k:border-line-control k:bg-field k:text-ink k:hover:bg-hover',
    );

  const readout = (() => {
    if (totalItems != null) {
      const start = (page - 1) * pageSize + 1;
      const end = Math.min(page * pageSize, totalItems);
      return `${start}–${end} of ${totalItems}`;
    }
    if (knownTotalPages != null) return `Page ${page} of ${knownTotalPages}`;
    return `Page ${page}`;
  })();

  // 窄屏保持一行：整条导航不换行，空间不足时在导航内部横向滚动，
  // 不会把「下一页」单独挤到第二行，也不产生页面级横向溢出。
  return (
    <nav
      {...props}
      ref={navRef}
      aria-label={label}
      data-slot="pagination"
      data-variant={variant}
      data-size={size}
      data-disabled={isDisabled || undefined}
      data-overflowing={isOverflowing || undefined}
      tabIndex={isOverflowing ? 0 : undefined}
      className={cn(
        'kynthos-pagination k:flex k:min-w-0 k:flex-nowrap k:items-center k:gap-2 k:overflow-x-auto k:overscroll-x-contain k:text-ink',
        isOverflowing && scrollFocusClasses,
        className,
      )}
    >
      <div
        className={cn(
          'k:flex k:items-center k:gap-1',
          // 点阵需要收窄后换行，上一页/下一页才不会被撑到滚动区外；
          // 其余变体保持一组不收缩，由 nav 横向滚动承接溢出。
          variant === 'dots' ? 'k:min-w-0 k:flex-1' : 'k:shrink-0',
        )}
      >
        {showFirstLast ? (
          <button
            type="button"
            aria-label="First page"
            disabled={isDisabled || page <= 1}
            onClick={() => goTo(1)}
            className={cn(iconButtonClass, sizeClasses[size])}
          >
            <ChevronsLeft aria-hidden="true" className="k:size-4" />
          </button>
        ) : null}
        <button
          type="button"
          aria-label={stride > 1 ? `Previous ${stride} pages` : 'Previous page'}
          disabled={!canGoPrevious}
          onClick={() => goTo(page - stride)}
          className={cn(iconButtonClass, sizeClasses[size])}
        >
          <ChevronLeft aria-hidden="true" className="k:size-4" />
        </button>

        {variant === 'pages' ? (
          <ol className="k:flex k:items-center k:gap-1">
            {buildPageItems(page, lastPage, Math.max(0, Math.trunc(siblingCount))).map(
              (item, index) =>
                item === 'ellipsis' ? (
                  <li
                    key={`ellipsis-${index}`}
                    aria-hidden="true"
                    data-slot="pagination-ellipsis"
                    className="kynthos-pagination-ellipsis k:px-1 k:text-ink-3"
                  >
                    …
                  </li>
                ) : (
                  <li key={item}>
                    <button
                      type="button"
                      aria-label={`Page ${item}`}
                      aria-current={item === page ? 'page' : undefined}
                      data-selected={item === page || undefined}
                      disabled={isDisabled}
                      onClick={() => goTo(item)}
                      className={pageButtonClass(item === page)}
                    >
                      {item}
                    </button>
                  </li>
                ),
            )}
          </ol>
        ) : variant === 'count' ? (
          <span data-slot="pagination-readout" className="k:px-1 k:text-sm k:tabular-nums">
            {readout}
          </span>
        ) : variant === 'compact' ? (
          <span data-slot="pagination-readout" className="k:px-1 k:text-sm k:tabular-nums">
            {knownTotalPages != null ? `Page ${page} of ${knownTotalPages}` : `Page ${page}`}
          </span>
        ) : variant === 'dots' ? (
          <ol className="k:flex k:min-w-0 k:flex-wrap k:items-center k:gap-1.5 k:px-1">
            {Array.from({ length: lastPage }, (_, index) => index + 1).map((value) => (
              <li key={value}>
                <button
                  type="button"
                  aria-label={`Page ${value}`}
                  aria-current={value === page ? 'page' : undefined}
                  disabled={isDisabled}
                  onClick={() => goTo(value)}
                  className="kynthos-pagination-dot k:grid k:size-control-xs k:place-items-center k:rounded-full k:border-0 k:bg-transparent k:p-0 k:outline-none k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:disabled:cursor-not-allowed"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      'k:size-2.5 k:rounded-full k:transition-colors k:duration-fast k:motion-reduce:transition-none',
                      value === page ? 'k:bg-accent' : 'k:bg-line-control',
                    )}
                  />
                </button>
              </li>
            ))}
          </ol>
        ) : variant === 'input' ? (
          <span className="k:flex k:items-center k:gap-1.5 k:px-1 k:text-sm">
            <label htmlFor={inputId} className="k:text-ink">
              {pageLabel}
            </label>
            <input
              id={inputId}
              type="number"
              min={1}
              max={knownTotalPages}
              value={pageInput}
              disabled={isDisabled || knownTotalPages == null}
              onChange={(event) => setPageInput(event.target.value)}
              onBlur={commitPageInput}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  commitPageInput();
                }
              }}
              className={cn(
                'k:w-16 k:rounded-control k:border k:border-line-control k:bg-field k:px-2 k:text-center k:text-ink k:tabular-nums k:outline-none k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:disabled:cursor-not-allowed k:disabled:border-line k:disabled:bg-inset k:pointer-coarse:text-base',
                fieldHeightClasses[size],
              )}
            />
            <span className="k:text-ink-3">/ {knownTotalPages ?? '—'}</span>
          </span>
        ) : null}

        <button
          type="button"
          aria-label={stride > 1 ? `Next ${stride} pages` : 'Next page'}
          disabled={!canGoNext}
          onClick={() => goTo(page + stride)}
          className={cn(iconButtonClass, sizeClasses[size])}
        >
          <ChevronRight aria-hidden="true" className="k:size-4" />
        </button>
        {showFirstLast ? (
          <button
            type="button"
            aria-label="Last page"
            disabled={isDisabled || knownTotalPages == null || page >= lastPage}
            onClick={() => goTo(lastPage)}
            className={cn(iconButtonClass, sizeClasses[size])}
          >
            <ChevronsRight aria-hidden="true" className="k:size-4" />
          </button>
        ) : null}
      </div>
      {pageSizeOptions != null && pageSizeOptions.length > 0 ? (
        <span className="k:flex k:shrink-0 k:items-center k:gap-1.5 k:text-xs k:text-ink-3">
          <label htmlFor={pageSizeId}>Per page</label>
          <select
            id={pageSizeId}
            value={pageSizeOptions.includes(pageSize) ? pageSize : (pageSizeOptions[0] ?? pageSize)}
            disabled={isDisabled}
            onChange={(event) => {
              const next = Number.parseInt(event.target.value, 10);
              if (Number.isNaN(next)) return;
              onPageSizeChange?.(next);
              // 与 astryx 一致：换每页条数后回到第 1 页。
              if (page !== 1) reportPage?.(1);
            }}
            className={cn(
              'k:rounded-control k:border k:border-line-control k:bg-field k:px-1.5 k:text-xs k:text-ink k:outline-none k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:pointer-coarse:text-base',
              fieldHeightClasses[size],
            )}
          >
            {pageSizeOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </span>
      ) : null}
    </nav>
  );
}

export { Pagination };
export type { PaginationProps, PaginationSize, PaginationVariant };
