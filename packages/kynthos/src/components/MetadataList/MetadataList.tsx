import * as React from 'react';
import { cn } from '../../lib/cn';

// 元数据列表 MetadataList：<dl> 语义的键值对，用于详情面板、设置摘要与描述列表。
// - 每项是 MetadataListItem（dt + dd）。
// - columns='single' 单列；'multi' 两列；数字指定列数（窄屏折成一列）。
// - label.position 默认：单列 start（标签在左），多列/水平 top（标签在上）；
//   label.width 控制左侧标签宽度。
// - maxNumOfItems 超出后折叠，展开按钮带 aria-expanded 与 aria-controls。
// - orientation='horizontal' 让项目横向排列并换行，标签固定在上方。
//
// 不新增 Descriptions 概念：需要描述列表语义时用本组件。

type MetadataListColumns = 'single' | 'multi' | number;

type MetadataListProps = Omit<React.ComponentProps<'dl'>, 'children'> & {
  /** MetadataListItem 元素，必填。 */
  children: React.ReactNode;
  /** 列数：single、multi（2）或具体数字，默认 single。 */
  columns?: MetadataListColumns;
  /** 标签布局：position start/top，width 为左侧标签宽度（数字像素或 CSS 长度）。 */
  label?: { position?: 'start' | 'top'; width?: number | string };
  /** 最多显示多少项，超出折叠并提供展开/收起按钮。 */
  maxNumOfItems?: number;
  /** 排列方向，默认 vertical；horizontal 时项目横向流动。 */
  orientation?: 'vertical' | 'horizontal';
  /** 列表上方的标题。 */
  title?: React.ReactNode;
  className?: string;
};

const resolvedColumns: Record<'single' | 'multi', number> = { single: 1, multi: 2 };

interface MetadataListContextValue {
  labelPosition: 'start' | 'top';
  labelWidthStyle?: string;
}

const MetadataListContext = React.createContext<MetadataListContextValue>({
  labelPosition: 'start',
});

function MetadataList({
  children,
  columns = 'single',
  label,
  maxNumOfItems,
  orientation = 'vertical',
  title,
  className,
  ...props
}: MetadataListProps) {
  const gridId = React.useId();
  const [isExpanded, setIsExpanded] = React.useState(false);
  const items = React.Children.toArray(children);
  const hasOverflow = maxNumOfItems != null && items.length > maxNumOfItems;
  const visibleItems = hasOverflow && !isExpanded ? items.slice(0, maxNumOfItems) : items;
  const columnCount = typeof columns === 'number' ? Math.max(1, columns) : resolvedColumns[columns];
  const labelPosition = label?.position ?? (columnCount === 1 && orientation === 'vertical' ? 'start' : 'top');
  const labelWidth = label?.width;
  const labelWidthStyle =
    labelWidth == null ? undefined : typeof labelWidth === 'number' ? `${labelWidth}px` : labelWidth;

  return (
    <div className={cn('kynthos-metadata-list k:min-w-0', className)} data-slot="metadata-list">
      {title != null ? (
        <div className="k:mb-2 k:text-xs k:font-medium k:text-ink-3" data-slot="metadata-list-title">
          {title}
        </div>
      ) : null}
      <MetadataListContext.Provider value={{ labelPosition, labelWidthStyle }}>
        <dl
          className={cn(
            orientation === 'horizontal'
              ? 'k:flex k:min-w-0 k:flex-wrap k:gap-x-6 k:gap-y-3'
              : 'k:grid k:min-w-0 k:gap-x-6 k:gap-y-3',
          )}
          data-columns={columns}
          data-label-position={labelPosition}
          data-orientation={orientation}
          data-slot="metadata-list-items"
          id={gridId}
          style={
            orientation === 'horizontal'
              ? undefined
              : { gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))` }
          }
          {...props}
        >
          {visibleItems}
        </dl>
      </MetadataListContext.Provider>
      {hasOverflow ? (
        <button
          aria-controls={gridId}
          aria-expanded={isExpanded}
          className="kynthos-metadata-list-toggle k:mt-2 k:rounded-control k:px-1 k:text-xs k:font-medium k:text-accent-ink k:hover:underline k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent"
          type="button"
          onClick={() => setIsExpanded((value) => !value)}
        >
          {isExpanded ? 'Show less' : `Show all ${items.length}`}
        </button>
      ) : null}
    </div>
  );
}

type MetadataListItemProps = {
  /** 标签文本，必填。 */
  label: string;
  /** 值内容，必填。 */
  children: React.ReactNode;
  /** 标签前的装饰图标。 */
  icon?: React.ReactNode;
  className?: string;
};

function MetadataListItem({ label, children, icon, className }: MetadataListItemProps) {
  const { labelPosition, labelWidthStyle } = React.useContext(MetadataListContext);
  const isStart = labelPosition === 'start';

  return (
    <div
      className={cn(
        'kynthos-metadata-list-item k:min-w-0',
        isStart ? 'k:flex k:items-baseline k:gap-3' : 'k:flex k:flex-col k:gap-0.5',
        className,
      )}
      data-slot="metadata-list-item"
    >
      <dt
        className={cn(
          'k:flex k:min-w-0 k:shrink-0 k:items-center k:gap-1.5 k:text-xs k:text-ink-3',
          isStart && labelWidthStyle == null && 'k:w-28',
        )}
        style={isStart && labelWidthStyle != null ? { width: labelWidthStyle } : undefined}
      >
        {icon != null ? (
          <span aria-hidden="true" className="k:flex k:size-3.5 k:items-center">
            {icon}
          </span>
        ) : null}
        {label}
      </dt>
      <dd className="k:min-w-0 k:wrap-anywhere k:text-sm k:text-ink">{children}</dd>
    </div>
  );
}

export { MetadataList, MetadataListItem };
export type { MetadataListColumns, MetadataListItemProps, MetadataListProps };
