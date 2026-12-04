import * as React from 'react';
import { cn } from '../../lib/cn';
import { Item, type ItemProps } from '../Item/Item';

// 列表 List + ListItem：语义 <ul>/<ol>，行由 Item 承担（组合例外）。
// - listStyle decimal 渲染 <ol> 并支持 start；disc/circle 渲染带项目符号的 <ul>；
//   none 保持无符号，行样式由 Item 提供。
// - 行是 Item 的 flex 容器，flex 子项不生成 ::marker；因此符号与序号由
//   ListItem 渲染成一个 aria-hidden 的自定义 marker 槽（Item 的 marker prop），
//   列表本身用 list-none 避免浏览器再画一遍。
// - header 通过 aria-labelledby 关联；有 header 时根多一层 div，否则只有列表本身。
// - density 由组下发，ListItem 可用自己的 density 覆盖。
// - edge padded 给列表加内边距，flush 贴边。
//
// v1 未做（记录在 PARITY）：reorderable 重排、animatedLayout、swipe、
// edge outset/bleed 的容器内边距感知。

type ListDensity = 'compact' | 'balanced' | 'spacious';
type ListStyle = 'none' | 'disc' | 'decimal' | 'circle';

interface ListContextValue {
  density: ListDensity;
}

interface ListMarkerContextValue {
  listStyle: ListStyle;
  index: number;
  start: number;
}

const ListContext = React.createContext<ListContextValue | null>(null);
const ListMarkerContext = React.createContext<ListMarkerContextValue | null>(null);

const labelClampClasses: Record<number, string> = {
  1: 'k:line-clamp-1',
  2: 'k:line-clamp-2',
  3: 'k:line-clamp-3',
  4: 'k:line-clamp-4',
  5: 'k:line-clamp-5',
  6: 'k:line-clamp-6',
};

function ListMarker({
  index,
  listStyle,
  start,
}: {
  index: number;
  listStyle: Exclude<ListStyle, 'none'>;
  start: number;
}) {
  // 固定宽度的 marker 列让多行文字缩进一致；序号右对齐，圆点居中。
  if (listStyle === 'decimal') {
    return (
      <span className="k:inline-block k:min-w-5 k:text-end k:tabular-nums">
        {start + index}.
      </span>
    );
  }
  return (
    <span className="k:inline-block k:min-w-5 k:text-center">
      {listStyle === 'circle' ? '◦' : '•'}
    </span>
  );
}

type ListProps = Omit<React.ComponentProps<'ul'>, 'children'> & {
  /** ListItem 元素。 */
  children?: React.ReactNode;
  /** 行间距与字号，下发给 ListItem，默认 balanced。 */
  density?: ListDensity;
  /** 行间分隔线。 */
  hasDividers?: boolean;
  /** 列表标题；有值时通过 aria-labelledby 关联。 */
  header?: React.ReactNode;
  /** 项目符号样式；decimal 渲染为 <ol>，其余为 <ul>。 */
  listStyle?: ListStyle;
  /** 有序列表起始数字，默认 1。 */
  start?: number;
  /** 文本、分隔线与行背景相对列表边缘的位置，默认 padded。 */
  edge?: 'padded' | 'flush';
  /** 列表的可访问名（无 header 时使用）。 */
  label?: string;
};

function List({
  children,
  density = 'balanced',
  hasDividers = false,
  header,
  listStyle = 'none',
  start = 1,
  edge = 'padded',
  label,
  className,
  ...props
}: ListProps) {
  const headerId = React.useId();
  const isOrdered = listStyle === 'decimal';
  const Comp = (isOrdered ? 'ol' : 'ul') as React.ElementType;
  const listLabel = header == null ? label : undefined;

  const list = (
    <Comp
      aria-labelledby={header != null ? headerId : undefined}
      aria-label={listLabel}
      className={cn(
        'kynthos-list k:flex k:min-w-0 k:flex-col k:list-none k:pl-0',
        hasDividers && 'k:divide-y k:divide-line',
        edge === 'padded' && 'k:p-1',
        className,
      )}
      data-density={density}
      data-edge={edge}
      data-list-style={listStyle}
      data-slot="list"
      start={isOrdered ? start : undefined}
      {...props}
    >
      <ListContext.Provider value={{ density }}>
        {React.Children.map(children, (child, index) => (
          <ListMarkerContext.Provider value={{ index, listStyle, start }}>
            {child}
          </ListMarkerContext.Provider>
        ))}
      </ListContext.Provider>
    </Comp>
  );

  if (header == null) return list;

  return (
    <div className="kynthos-list-root k:min-w-0" data-slot="list-root">
      <div className="k:px-2 k:pb-1 k:text-xs k:font-medium k:text-ink-3" id={headerId}>
        {header}
      </div>
      {list}
    </div>
  );
}

type ListItemProps = Omit<ItemProps, 'as'>;

function ListItem({ density, marker, ...props }: ListItemProps) {
  const context = React.useContext(ListContext);
  const markerContext = React.useContext(ListMarkerContext);
  const generatedMarker =
    markerContext != null && markerContext.listStyle !== 'none' ? (
      <ListMarker
        index={markerContext.index}
        listStyle={markerContext.listStyle}
        start={markerContext.start}
      />
    ) : undefined;
  // 调用方显式传 marker（包括 null）时以调用方为准；未传才用 listStyle 生成。
  const resolvedMarker = marker !== undefined ? marker : generatedMarker;

  // Item 的 marker 槽在 stacked 布局里是独立一行；列表符号需要和第一行文字
  // 同基线，所以把 marker 与 label 合成一个 flex 行交给 Item 的 label 槽。
  const label =
    resolvedMarker == null ? (
      props.label
    ) : (
      <span className="k:flex k:min-w-0 k:items-baseline k:gap-2">
        <span
          aria-hidden="true"
          className={cn(
            'k:shrink-0',
            props.isSelected ? 'k:text-ink-2' : 'k:text-ink-3',
          )}
          data-slot="item-marker"
        >
          {resolvedMarker}
        </span>
        <span
          className={cn(
            'k:min-w-0',
            typeof props.label === 'string' && props.labelLines == null && 'k:truncate',
            props.labelLines != null &&
              labelClampClasses[Math.min(Math.max(props.labelLines, 1), 6)],
          )}
        >
          {props.label}
        </span>
      </span>
    );

  return (
    <Item
      as="li"
      density={density ?? context?.density}
      {...props}
      label={label}
    />
  );
}

export { List, ListItem };
export type { ListDensity, ListItemProps, ListProps, ListStyle };
