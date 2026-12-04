import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import * as React from 'react';
import { cn } from '../../lib/cn';
import { Checkbox } from '../Checkbox/Checkbox';
import { EmptyState } from '../EmptyState/EmptyState';
import { Pagination } from '../Pagination/Pagination';

// 数据表格 Table：1.0 子集 = 核心表格 + 选择 + 排序 + 分页。
//
// 两种用法：
// - 数据模式：传 data 与 columns，自动渲染 colgroup、表头、空态与滚动容器；
// - children 模式：自己组合 TableHeader/TableBody/TableFooter/Row/Cell，
//   行必须放进 section（<table> 直接含 <tr> 会被浏览器插入隐式 tbody）。
//
// 语义与取舍：
// - 原生 <table>，列头 <th scope="col">；排序控件是 <th> 里的 button，
//   方向写在 th 的 aria-sort（未排序不写）；
// - 选择：表头全选（可 mixed）、行复选框、选中行 aria-selected；行名由
//   selection.getRowLabel 提供，缺省 "Select row N"；
// - 分页由外部受控，渲染在表格下方，复用 Pagination；
// - 横向溢出时滚动容器进入 Tab 顺序并成为命名 region；不溢出时不占 Tab；
// - 没有 onRowClick：要打开详情请把链接/按钮放进单元格（与 astryx 一致）。
//
// v1 未做（记录在 PARITY）：虚拟化、树形行、列筛选（PowerSearch）、列设置、
// 列宽拖拽、固定列、行号/行状态、分组、无限滚动、行展开与插件协议。

type TableDensity = 'compact' | 'balanced' | 'spacious';
type TableDividers = 'rows' | 'columns' | 'grid' | 'none';
type TableVerticalAlign = 'middle' | 'top' | 'bottom';
type TableTextOverflow = 'wrap' | 'truncate';

type TableColumnWidth =
  | { kind: 'proportional'; value: number }
  | { kind: 'pixel'; value: number };

/** 按比例分配剩余宽度；数字越大占比越高。 */
function proportional(value = 1, _options?: { minWidth?: number }): TableColumnWidth {
  return { kind: 'proportional', value };
}

/** 固定像素宽度。 */
function pixel(value: number): TableColumnWidth {
  return { kind: 'pixel', value };
}

interface TableColumn<T> {
  /** 数据字段名；也是默认列头文本与单元格取值来源。 */
  key: string;
  /** 自定义列头内容。 */
  header?: React.ReactNode;
  /** 列宽；省略按 proportional(1)。 */
  width?: TableColumnWidth;
  /** 表头与单元格对齐。 */
  align?: 'start' | 'center' | 'end';
  /** 富内容渲染器。 */
  renderCell?: (item: T) => React.ReactNode;
  /** 该列可排序（需要 onSortChange 才有交互）。 */
  sortable?: boolean;
}

interface TableSort {
  sortKey: string;
  direction: 'asc' | 'desc';
}

interface TableSelection<T> {
  /** 已选行键，受控。 */
  selectedKeys: string[];
  /** 选择变化时报告新数组。 */
  onSelectionChange: (keys: string[]) => void;
  /** 行复选框的可访问名。 */
  getRowLabel?: (item: T, index: number) => string;
  /** 行是否可选；返回 false 的行不渲染复选框且不参与全选。 */
  isRowSelectable?: (item: T) => boolean;
}

interface TablePagination {
  /** 当前页，从 1 开始。 */
  page: number;
  /** 总页数；省略时用 totalItems/pageSize 计算。 */
  totalPages?: number;
  /** 总条数。 */
  totalItems?: number;
  /** 每页条数，默认 10。 */
  pageSize?: number;
  /** 页码变化回调。 */
  onPageChange: (page: number) => void;
  /** 分页地标的可访问名，默认 "Table pagination"。 */
  label?: string;
}

interface TableSharedProps {
  /** 行内边距与字号，默认 balanced。 */
  density?: TableDensity;
  /** 分隔线：仅行、仅列、网格或无。 */
  dividers?: TableDividers;
  /** 偶数行底色（表体）。 */
  isStriped?: boolean;
  /** 指针设备上的行 hover 高亮。 */
  hasHover?: boolean;
  /** 单元格垂直对齐，默认 middle。 */
  verticalAlign?: TableVerticalAlign;
  /** 单元格文字换行或截断，默认 wrap。 */
  textOverflow?: TableTextOverflow;
  /** 表格的可访问名。 */
  label?: string;
  className?: string;
}

interface TableDataProps<T> extends TableSharedProps {
  /** 行数据。 */
  data: T[];
  /** 列定义；省略时按首行对象的 key 生成。 */
  columns?: TableColumn<T>[];
  /** 行标识：字段名或取值函数；缺省退回索引。 */
  idKey?: (keyof T & string) | ((item: T) => string | number);
  /** 空数据时的内容，默认 <EmptyState title="No data" />。 */
  emptyState?: React.ReactNode;
  /** 首个表体行的 ARIA 行号（1 基），默认 1。 */
  rowIndexStart?: number;
  /** 总行数，写入 aria-rowcount。 */
  rowCount?: number;
  /** 行选择。 */
  selection?: TableSelection<T>;
  /** 当前排序（受控）。 */
  sort?: TableSort | null;
  /** 排序变化回调；点击可排序列表头时按 asc → desc → none 循环。 */
  onSortChange?: (sort: TableSort | null) => void;
  /** 分页。 */
  pagination?: TablePagination;
  children?: undefined;
}

interface TableChildrenProps extends TableSharedProps {
  /** 自己组合的 thead/tbody/tfoot。 */
  children: React.ReactNode;
  data?: undefined;
}

type TableProps<T> = TableDataProps<T> | TableChildrenProps;

interface TableContextValue {
  density: TableDensity;
  dividers: TableDividers;
  hasHover: boolean;
  textOverflow: TableTextOverflow;
  verticalAlign: TableVerticalAlign;
}

const TableContext = React.createContext<TableContextValue>({
  density: 'balanced',
  dividers: 'rows',
  hasHover: false,
  textOverflow: 'wrap',
  verticalAlign: 'middle',
});

// 横向溢出时首列吸顶在滚动容器左缘（RTL 下自动镜像到右缘）。
// 首列必须有实色背景，否则滚动时下方单元格会透出来；斑马纹与 hover
// 通过行上下文同步到 sticky 单元格。没有用边缘渐隐：在 table 的
// border-collapse 下叠加伪元素容易与边框冲突，先保证内容与边框正确。
const TableScrollOverflowContext = React.createContext(false);

interface TableRowContextValue {
  isStriped: boolean;
  hasHover: boolean;
}

const TableRowContext = React.createContext<TableRowContextValue>({
  isStriped: false,
  hasHover: false,
});

function useTableScrollOverflow(): boolean {
  return React.useContext(TableScrollOverflowContext);
}

const densityCellClasses: Record<TableDensity, string> = {
  compact: 'k:px-2 k:py-1 k:text-xs',
  balanced: 'k:px-3 k:py-2 k:text-sm',
  spacious: 'k:px-4 k:py-3 k:text-sm',
};

const alignClasses: Record<NonNullable<TableColumn<unknown>['align']>, string> = {
  start: 'k:text-left',
  center: 'k:text-center',
  end: 'k:text-right',
};

const verticalAlignClasses: Record<TableVerticalAlign, string> = {
  middle: 'k:align-middle',
  top: 'k:align-top',
  bottom: 'k:align-bottom',
};

function dividerClasses(dividers: TableDividers): string {
  switch (dividers) {
    case 'rows':
      return 'k:border-b k:border-line';
    case 'columns':
      return 'k:border-r k:border-line';
    case 'grid':
      return 'k:border-b k:border-r k:border-line';
    default:
      return '';
  }
}

// 首列 sticky 的公共部分：inset-inline-start 随方向镜像；层级用最小的
// z-base（表头与表体不在同一垂直区域，不需要更高的层叠）。
// 斑马纹与 hover 必须由 sticky 单元格自己重绘实色背景，否则滚动时
// 下面的单元格会透出来。
function stickyBodyCellClasses(
  isOverflowing: boolean,
  isStriped: boolean,
  hasHover: boolean,
): string | undefined {
  if (!isOverflowing) return undefined;
  return cn(
    'k:sticky k:start-0 k:z-base',
    isStriped ? 'k:bg-inset' : 'k:bg-surface',
    hasHover && 'k:group-hover:bg-hover',
  );
}

function stickyHeaderCellClasses(isOverflowing: boolean): string | undefined {
  return isOverflowing ? 'k:sticky k:start-0 k:z-base k:bg-inset' : undefined;
}

function isDataProps<T>(props: TableProps<T>): props is TableDataProps<T> {
  return Array.isArray((props as TableDataProps<T>).data);
}

const scrollFocusClasses =
  'k:outline-none k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent';

/**
 * 表格的唯一滚动视口。两种模式共用：children 模式也必须和 data 模式一样，
 * 在横向溢出时成为可聚焦的命名 region（axe scrollable-region-focusable），
 * 否则键盘用户无法滚动手动组合的表格。
 */
function TableScroll({
  label,
  className,
  isBordered = false,
  children,
}: {
  label?: string;
  className?: string;
  isBordered?: boolean;
  // data 模式需要知道是否溢出，才能给首列加 sticky；children 模式由
  // TableCell/TableHeaderCell 从 context 读取同一状态。
  children: React.ReactNode | ((isOverflowing: boolean) => React.ReactNode);
}) {
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const [isOverflowing, setIsOverflowing] = React.useState(false);

  const check = React.useCallback(() => {
    const element = scrollRef.current;
    if (element == null) return;
    setIsOverflowing(element.scrollWidth > element.clientWidth + 1);
  }, []);

  // 内容变化不一定改变容器尺寸，因此每次提交后都量一次；状态不变时不会重渲染。
  React.useEffect(() => {
    check();
  });

  React.useEffect(() => {
    const element = scrollRef.current;
    if (element == null || typeof ResizeObserver === 'undefined') return;
    check();
    const observer = new ResizeObserver(check);
    observer.observe(element);
    return () => observer.disconnect();
  }, [check]);

  return (
    <div
      aria-label={isOverflowing ? (label ?? 'Table') : undefined}
      className={cn(
        'kynthos-table-scroll k:isolate k:min-w-0 k:overflow-x-auto',
        isBordered && 'k:rounded-card k:border k:border-line',
        isOverflowing && scrollFocusClasses,
        className,
      )}
      data-overflowing={isOverflowing || undefined}
      data-slot="table-scroll"
      ref={scrollRef}
      role={isOverflowing ? 'region' : undefined}
      tabIndex={isOverflowing ? 0 : undefined}
    >
      <TableScrollOverflowContext.Provider value={isOverflowing}>
        {typeof children === 'function' ? children(isOverflowing) : children}
      </TableScrollOverflowContext.Provider>
    </div>
  );
}

function Table<T extends Record<string, unknown>>(props: TableProps<T>) {
  const { density = 'balanced', dividers = 'rows', hasHover = false, verticalAlign = 'middle', textOverflow = 'wrap', label, className } = props;

  const context: TableContextValue = { density, dividers, hasHover, textOverflow, verticalAlign };

  if (!isDataProps(props)) {
    return (
      <TableScroll className={className} label={label}>
        {() => (
          <TableContext.Provider value={context}>
            <table aria-label={label} className="kynthos-table k:w-full k:border-collapse k:text-left">
              {props.children}
            </table>
          </TableContext.Provider>
        )}
      </TableScroll>
    );
  }

  const {
    data,
    columns: columnProp,
    idKey,
    emptyState,
    rowIndexStart = 1,
    rowCount,
    selection,
    sort,
    onSortChange,
    pagination,
  } = props;

  const columns: TableColumn<T>[] =
    columnProp ?? (data[0] != null ? Object.keys(data[0]).map((key) => ({ key })) : []);

  const getRowKey = (item: T, index: number): string => {
    if (typeof idKey === 'function') return String(idKey(item));
    if (idKey != null) return String(item[idKey]);
    return String(index);
  };

  const rowKeys = data.map((item, index) => getRowKey(item, index));
  const isSelectable = (item: T): boolean => selection?.isRowSelectable?.(item) ?? true;
  const selectableKeys = data.reduce<string[]>((keys, item, index) => {
    if (isSelectable(item)) keys.push(rowKeys[index] as string);
    return keys;
  }, []);
  const selectedSet = new Set(selection?.selectedKeys ?? []);
  const selectedSelectableCount = selectableKeys.filter((key) => selectedSet.has(key)).length;
  const allSelected = selectableKeys.length > 0 && selectedSelectableCount === selectableKeys.length;
  const someSelected = selectedSelectableCount > 0 && !allSelected;
  const showSelection = selection != null;
  const totalColumns = columns.length + (showSelection ? 1 : 0);

  const widthList = columns.map((column) => column.width ?? proportional(1));
  const proportionalTotal = widthList.reduce(
    (sum, width) => (width.kind === 'proportional' ? sum + width.value : sum),
    0,
  );
  // 有 pixel 列时切到 table-layout: fixed：auto 布局会把 110/100/80px 当成
  // 建议值，在窄容器里按内容重新分配，显式宽度因此失真。fixed 布局下
  // pixel 列保持原值，比例列按剩余空间分配；表格的最小宽度由固定列之和
  // 加每列 8rem 的可读下限组成，窄容器里由外层滚动容器横向滚动。下限取
  // 8rem 而不是 6rem：表头里像 “Assignment” 这样的单词在 14px 下约 117px，
  // 6rem（96px）会被 fixed 布局压到词外溢出，8rem 才能容纳一个完整单词。
  const hasPixelWidths = widthList.some((width) => width.kind === 'pixel');
  const fixedPixelTotal = widthList.reduce(
    (sum, width) => (width.kind === 'pixel' ? sum + width.value : sum),
    0,
  );
  const proportionalColumns = widthList.filter((width) => width.kind === 'proportional').length;
  const selectionWidthRem = showSelection ? 2.5 : 0;
  const tableMinWidth = (() => {
    if (!hasPixelWidths) return undefined;
    const parts = [`${fixedPixelTotal}px`];
    if (proportionalColumns > 0) parts.push(`${proportionalColumns * 8}rem`);
    if (selectionWidthRem > 0) parts.push(`${selectionWidthRem}rem`);
    return parts.length === 1 ? parts[0] : `calc(${parts.join(' + ')})`;
  })();

  const columnWidthStyle = (width: TableColumnWidth): React.CSSProperties => {
    if (width.kind === 'pixel') return { width: `${width.value}px` };
    const ratio = width.value / Math.max(proportionalTotal, 1);
    if (!hasPixelWidths) return { width: `${ratio * 100}%` };
    // fixed 布局里百分比相对整张表；比例列应只分“扣掉固定列之后”的空间。
    const parts = [`${ratio * 100}%`];
    if (fixedPixelTotal > 0) parts.push(`- ${ratio * fixedPixelTotal}px`);
    if (selectionWidthRem > 0) parts.push(`- ${ratio * selectionWidthRem}rem`);
    return { width: parts.length === 1 ? parts[0] : `calc(${parts.join(' ')})` };
  };

  const toggleAll = (checked: boolean) => {
    if (selection == null) return;
    if (!checked) {
      const removable = new Set(selectableKeys);
      selection.onSelectionChange(selection.selectedKeys.filter((key) => !removable.has(key)));
      return;
    }
    const merged = new Set(selection.selectedKeys);
    selectableKeys.forEach((key) => merged.add(key));
    selection.onSelectionChange([...merged]);
  };

  const toggleRow = (key: string, checked: boolean) => {
    if (selection == null) return;
    const next = new Set(selection.selectedKeys);
    if (checked) next.add(key);
    else next.delete(key);
    selection.onSelectionChange([...next]);
  };

  const cycleSort = (column: TableColumn<T>) => {
    if (onSortChange == null) return;
    if (sort?.sortKey !== column.key) {
      onSortChange({ direction: 'asc', sortKey: column.key });
    } else if (sort.direction === 'asc') {
      onSortChange({ direction: 'desc', sortKey: column.key });
    } else {
      onSortChange(null);
    }
  };

  return (
    <div className="kynthos-table-root k:min-w-0">
      <TableScroll className={className} isBordered label={label}>
        {(isOverflowing) => (
        <TableContext.Provider value={context}>
          <table
            aria-colcount={columns.length + (showSelection ? 1 : 0)}
            aria-label={label}
            aria-rowcount={rowCount}
            className={cn(
              'kynthos-table k:w-full k:border-collapse k:text-left',
              hasPixelWidths && 'k:table-fixed',
            )}
            data-slot="table"
            style={tableMinWidth == null ? undefined : { minWidth: tableMinWidth }}
          >
            <colgroup>
              {showSelection ? <col style={{ width: '2.5rem' }} /> : null}
              {widthList.map((width, index) => (
                <col
                  key={columns[index]?.key ?? index}
                  style={columnWidthStyle(width)}
                />
              ))}
            </colgroup>
            <thead data-slot="table-header">
              <tr data-slot="table-header-row">
                {showSelection ? (
                  <th
                    className={cn(
                      'k:w-10 k:px-2',
                      dividerClasses(dividers),
                      verticalAlignClasses[verticalAlign],
                      stickyHeaderCellClasses(isOverflowing),
                    )}
                    data-sticky-column={isOverflowing ? 'start' : undefined}
                    scope="col"
                  >
                    <Checkbox
                      aria-label="Select all rows"
                      checked={allSelected ? true : someSelected ? 'indeterminate' : false}
                      onCheckedChange={(checked) => toggleAll(checked === true)}
                    />
                  </th>
                ) : null}
                {columns.map((column, columnIndex) => {
                  const isSorted = sort?.sortKey === column.key;
                  const isFirstColumn = !showSelection && columnIndex === 0;
                  return (
                    <th
                      aria-sort={
                        isSorted ? (sort?.direction === 'asc' ? 'ascending' : 'descending') : undefined
                      }
                      className={cn(
                        'k:bg-inset k:font-medium k:text-ink-2',
                        densityCellClasses[density],
                        alignClasses[column.align ?? 'start'],
                        dividerClasses(dividers),
                        verticalAlignClasses[verticalAlign],
                        isFirstColumn && stickyHeaderCellClasses(isOverflowing),
                      )}
                      data-sticky-column={isFirstColumn && isOverflowing ? 'start' : undefined}
                      key={column.key}
                      scope="col"
                    >
                      {column.sortable && onSortChange != null ? (
                        <button
                          className="k:inline-flex k:items-center k:gap-1 k:rounded-chip k:font-medium k:text-ink-2 k:hover:text-ink k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent"
                          type="button"
                          onClick={() => cycleSort(column)}
                        >
                          {column.header ?? column.key}
                          {isSorted ? (
                            sort?.direction === 'asc' ? (
                              <ArrowUp aria-hidden="true" className="k:size-3.5" />
                            ) : (
                              <ArrowDown aria-hidden="true" className="k:size-3.5" />
                            )
                          ) : (
                            <ArrowUpDown aria-hidden="true" className="k:size-3.5 k:text-ink-3" />
                          )}
                        </button>
                      ) : (
                        (column.header ?? column.key)
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody data-slot="table-body">
              {data.length === 0 ? (
                <tr data-slot="table-empty-row">
                  <td className="k:p-0" colSpan={Math.max(totalColumns, 1)}>
                    {emptyState ?? <EmptyState title="No data" />}
                  </td>
                </tr>
              ) : (
                data.map((item, rowIndex) => {
                  const key = getRowKey(item, rowIndex);
                  const selected = selectedSet.has(key);
                  const selectable = isSelectable(item);
                  return (
                    <tr
                      aria-rowindex={rowIndexStart + rowIndex}
                      aria-selected={showSelection && selected ? 'true' : undefined}
                      className={cn(
                        'kynthos-table-row k:group',
                        hasHover && 'k:hover:bg-hover',
                        props.isStriped && rowIndex % 2 === 1 && 'k:bg-inset',
                      )}
                      data-slot="table-row"
                      key={key}
                    >
                      {showSelection ? (
                        <td
                          className={cn(
                            'k:w-10 k:px-2',
                            dividerClasses(dividers),
                            verticalAlignClasses[verticalAlign],
                            stickyBodyCellClasses(
                              isOverflowing,
                              props.isStriped === true && rowIndex % 2 === 1,
                              hasHover,
                            ),
                          )}
                          data-sticky-column={isOverflowing ? 'start' : undefined}
                        >
                          {selectable ? (
                            <Checkbox
                              aria-label={
                                selection?.getRowLabel?.(item, rowIndex) ?? `Select row ${rowIndexStart + rowIndex}`
                              }
                              checked={selected}
                              onCheckedChange={(checked) => toggleRow(key, checked === true)}
                            />
                          ) : null}
                        </td>
                      ) : null}
                      {columns.map((column, columnIndex) => {
                        const isFirstColumn = !showSelection && columnIndex === 0;
                        return (
                        <td
                          className={cn(
                            'k:text-ink',
                            densityCellClasses[density],
                            alignClasses[column.align ?? 'start'],
                            dividerClasses(dividers),
                            verticalAlignClasses[verticalAlign],
                            textOverflow === 'truncate' && 'k:truncate',
                            // max-w-0 会把列压到 0 再由内容决定宽度；pixel 列
                            // 已经由 colgroup 固定，不能再被它覆盖。
                            textOverflow === 'truncate' &&
                              column.width?.kind !== 'pixel' &&
                              'k:max-w-0',
                            isFirstColumn &&
                              stickyBodyCellClasses(
                                isOverflowing,
                                props.isStriped === true && rowIndex % 2 === 1,
                                hasHover,
                              ),
                          )}
                          data-sticky-column={
                            isFirstColumn && isOverflowing ? 'start' : undefined
                          }
                          data-slot="table-cell"
                          key={column.key}
                        >
                          {column.renderCell?.(item) ?? String(item[column.key] ?? '')}
                        </td>
                        );
                      })}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </TableContext.Provider>
        )}
      </TableScroll>
      {pagination != null ? (
        <div className="k:mt-3 k:flex k:justify-end">
          <Pagination
            label={pagination.label ?? 'Table pagination'}
            onChange={pagination.onPageChange}
            page={pagination.page}
            pageSize={pagination.pageSize}
            totalItems={pagination.totalItems}
            totalPages={pagination.totalPages}
          />
        </div>
      ) : null}
    </div>
  );
}

function TableHeader({ className, ...props }: React.ComponentProps<'thead'>) {
  return <thead className={cn('kynthos-table-header', className)} data-slot="table-header" {...props} />;
}

function TableBody({ className, ...props }: React.ComponentProps<'tbody'>) {
  return <tbody className={cn('kynthos-table-body', className)} data-slot="table-body" {...props} />;
}

function TableFooter({ className, ...props }: React.ComponentProps<'tfoot'>) {
  return <tfoot className={cn('kynthos-table-footer k:bg-inset', className)} data-slot="table-footer" {...props} />;
}

function TableRow({
  className,
  isStriped = false,
  children,
  ...props
}: React.ComponentProps<'tr'> & { isStriped?: boolean }) {
  const context = React.useContext(TableContext);
  const rowContext = React.useMemo<TableRowContextValue>(
    () => ({ isStriped, hasHover: context.hasHover }),
    [isStriped, context.hasHover],
  );
  return (
    <tr
      className={cn(
        'kynthos-table-row k:group',
        context.hasHover && 'k:hover:bg-hover',
        isStriped && 'k:bg-inset',
        className,
      )}
      data-slot="table-row"
      {...props}
    >
      <TableRowContext.Provider value={rowContext}>{children}</TableRowContext.Provider>
    </tr>
  );
}

const cellBase = 'k:text-ink';

function TableCell({
  className,
  align = 'start',
  ...props
}: Omit<React.ComponentProps<'td'>, 'align'> & { align?: 'start' | 'center' | 'end' }) {
  const context = React.useContext(TableContext);
  const rowContext = React.useContext(TableRowContext);
  const isOverflowing = useTableScrollOverflow();
  return (
    <td
      className={cn(
        'kynthos-table-cell',
        cellBase,
        densityCellClasses[context.density],
        alignClasses[align],
        dividerClasses(context.dividers),
        verticalAlignClasses[context.verticalAlign],
        context.textOverflow === 'truncate' && 'k:max-w-0 k:truncate',
        // 只有每行第一个单元格吸顶；用 first: 伪类而不是 JS 判断子元素，
        // 组合式调用方不需要额外传 prop。
        isOverflowing &&
          cn(
            'k:first:sticky k:first:start-0 k:first:z-10',
            rowContext.isStriped ? 'k:first:bg-inset' : 'k:first:bg-surface',
            rowContext.hasHover && 'k:first:group-hover:bg-hover',
          ),
        className,
      )}
      data-slot="table-cell"
      {...props}
    />
  );
}

function TableHeaderCell({
  className,
  align = 'start',
  ...props
}: Omit<React.ComponentProps<'th'>, 'align'> & { align?: 'start' | 'center' | 'end' }) {
  const context = React.useContext(TableContext);
  const isOverflowing = useTableScrollOverflow();
  return (
    <th
      className={cn(
        'kynthos-table-header-cell k:bg-inset k:font-medium k:text-ink-2',
        densityCellClasses[context.density],
        alignClasses[align],
        dividerClasses(context.dividers),
        verticalAlignClasses[context.verticalAlign],
        isOverflowing &&
          'k:first:sticky k:first:start-0 k:first:z-20 k:first:bg-inset',
        className,
      )}
      data-slot="table-header-cell"
      scope="col"
      {...props}
    />
  );
}

export {
  proportional,
  pixel,
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHeader,
  TableHeaderCell,
  TableRow,
};
export type {
  TableChildrenProps,
  TableColumn,
  TableColumnWidth,
  TableDataProps,
  TableDensity,
  TableDividers,
  TablePagination,
  TableProps,
  TableSelection,
  TableSharedProps,
  TableSort,
  TableTextOverflow,
  TableVerticalAlign,
};
