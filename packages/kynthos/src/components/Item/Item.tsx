import * as React from 'react';
import { cn } from '../../lib/cn';

// 通用行原语 Item：列表、树、表格与卡片里的「一行」。
//
// 交互模型（学 astryx 的不可见控件模式）：
// - onClick 或 href 存在时，视觉行仍是 div/li，真正可聚焦与可激活的是覆盖整行
//   的透明 <button>/<a>；不给整行 div 加 onClick 当唯一入口。
// - 覆盖层之下是内容。startContent/endContent 里的嵌套控件用 z-10 与
//   pointer-events-auto 浮到覆盖层之上，保持可点；文字区域不拦截指针。
// - isDisabled 时覆盖层保留 Tab 停靠并写 aria-disabled，不导航也不触发回调。
// - isSelected 写 aria-current="true"（列表情境），不使用 aria-selected。
//
// v1 未做（记录在 PARITY）：interactiveRef（由内嵌复选框拥有焦点）、swipe 手势。

type ItemAlign = 'center' | 'start' | 'first-line';
type ItemDensity = 'compact' | 'balanced' | 'spacious';
type ItemLayout = 'stacked' | 'inline';

const densityClasses: Record<ItemDensity, string> = {
  compact: 'k:gap-1 k:px-2 k:py-1 k:text-xs',
  balanced: 'k:gap-2 k:px-2.5 k:py-2 k:text-sm',
  spacious: 'k:gap-2.5 k:px-3 k:py-3 k:text-sm',
};

const alignClasses: Record<ItemAlign, string> = {
  center: 'k:items-center',
  start: 'k:items-start',
  'first-line': 'k:items-start',
};

const clampClasses: Record<number, string> = {
  1: 'k:line-clamp-1',
  2: 'k:line-clamp-2',
  3: 'k:line-clamp-3',
  4: 'k:line-clamp-4',
  5: 'k:line-clamp-5',
  6: 'k:line-clamp-6',
};

const focusRingClasses =
  'k:outline-none k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent';

type ItemProps = Omit<React.ComponentProps<'div'>, 'onClick' | 'children'> & {
  /** 主文本，必填。字符串自动单行截断；其他节点按原样渲染。 */
  label: React.ReactNode;
  /** 项目符号/编号，位于 startContent 之前。 */
  marker?: React.ReactNode;
  /** 标签前内容（图标、头像、复选框）。 */
  startContent?: React.ReactNode;
  /** 标签下/旁的次要文本。 */
  description?: React.ReactNode;
  /** 标签后内容（徽标、时间、行尾菜单）。 */
  endContent?: React.ReactNode;
  /** 根元素，默认 div；列表里用 li。 */
  as?: React.ElementType;
  /** 前后内容的垂直对齐，默认 center。 */
  align?: ItemAlign;
  /** 行间距与字号，默认 balanced。 */
  density?: ItemDensity;
  /** 标签最多几行，超出截断。 */
  labelLines?: number;
  /** 描述最多几行，超出截断。 */
  descriptionLines?: number;
  /** 标签与描述的排布：stacked 上下，inline 并排。 */
  layout?: ItemLayout;
  /** 点击回调；提供时整行成为按钮。 */
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
  /** 链接地址；提供时整行成为链接。 */
  href?: string;
  /** 链接目标，默认 _self；_blank 自动补 noopener noreferrer。 */
  target?: string;
  /** 链接 rel，与 _blank 的默认值合并。 */
  rel?: string;
  /** 高亮当前行（键盘高亮或悬停镜像），不改语义。 */
  isHighlighted?: boolean;
  /** 当前项：写 aria-current="true"。 */
  isSelected?: boolean;
  /** 禁用：保留焦点与 aria-disabled，不触发动作。 */
  isDisabled?: boolean;
};

function Item({
  label,
  marker,
  startContent,
  description,
  endContent,
  as,
  align = 'center',
  density = 'balanced',
  labelLines,
  descriptionLines,
  layout = 'stacked',
  onClick,
  href,
  target = '_self',
  rel,
  isHighlighted = false,
  isSelected = false,
  isDisabled = false,
  className,
  ...props
}: ItemProps) {
  const Comp = as ?? 'div';
  const isInteractive = href != null || onClick != null;
  const accessibleName = typeof label === 'string' ? label : undefined;

  const overlayClasses = cn(
    'k:absolute k:inset-0 k:z-0 k:rounded-control',
    focusRingClasses,
    isDisabled ? 'k:cursor-not-allowed' : 'k:cursor-pointer',
  );

  const overlay = (() => {
    if (!isInteractive) return null;
    if (href != null) {
      return (
        <a
          aria-disabled={isDisabled || undefined}
          aria-label={accessibleName}
          className={overlayClasses}
          data-slot="item-interactive"
          href={isDisabled ? undefined : href}
          rel={target === '_blank' ? ['noopener', 'noreferrer', rel].filter(Boolean).join(' ') : rel}
          role={isDisabled ? 'link' : undefined}
          tabIndex={isDisabled ? 0 : undefined}
          target={target}
          onClick={(event) => {
            if (isDisabled) {
              event.preventDefault();
              return;
            }
            onClick?.(event);
          }}
        />
      );
    }
    return (
      <button
        aria-disabled={isDisabled || undefined}
        aria-label={accessibleName}
        className={overlayClasses}
        data-slot="item-interactive"
        type="button"
        onClick={(event) => {
          if (isDisabled) return;
          onClick?.(event);
        }}
      />
    );
  })();

  const slotsClass = 'k:relative k:z-10 k:flex k:shrink-0 k:items-center k:pointer-events-auto';

  return (
    <Comp
      className={cn(
        'kynthos-item k:relative k:flex k:min-w-0 k:rounded-control k:text-ink',
        densityClasses[density],
        alignClasses[align],
        isHighlighted && 'k:bg-hover',
        isSelected && 'k:bg-selected',
        isDisabled && 'k:text-ink-3',
        isInteractive && !isDisabled && 'k:hover:bg-hover',
        isInteractive && focusRingClasses,
        className,
      )}
      data-align={align}
      data-density={density}
      data-disabled={isDisabled || undefined}
      data-highlighted={isHighlighted || undefined}
      data-selected={isSelected || undefined}
      data-slot="item"
      {...props}
      aria-current={isSelected ? 'true' : undefined}
    >
      {overlay}
      <div
        className={cn(
          'k:flex k:min-w-0 k:flex-1 k:gap-2 k:pointer-events-none',
          layout === 'inline' ? 'k:items-center' : 'k:flex-col',
        )}
        data-slot="item-content"
      >
        {/* 选中态的 --kynthos-selected 底色上 ink-3 只有 4.33:1（axe color-contrast），
            选中时提升一档到 ink-2。 */}
        {marker != null ? (
          <span
            aria-hidden="true"
            className={cn(slotsClass, isSelected ? 'k:text-ink-2' : 'k:text-ink-3')}
            data-slot="item-marker"
          >
            {marker}
          </span>
        ) : null}
        {startContent != null ? (
          <span className={slotsClass} data-slot="item-start">
            {startContent}
          </span>
        ) : null}
        <span
          className={cn(
            'k:flex k:min-w-0 k:flex-1',
            layout === 'inline' ? 'k:flex-row k:items-baseline k:gap-2' : 'k:flex-col k:gap-0.5',
          )}
          data-slot="item-text"
        >
          <span
            className={cn(
              'k:min-w-0 k:text-ink',
              labelLines != null && clampClasses[Math.min(Math.max(labelLines, 1), 6)],
              typeof label === 'string' && labelLines == null && 'k:truncate',
            )}
            data-slot="item-label"
          >
            {label}
          </span>
          {description != null ? (
            <span
              className={cn(
                'k:min-w-0 k:text-xs k:text-ink-3',
                descriptionLines != null && clampClasses[Math.min(Math.max(descriptionLines, 1), 6)],
                layout === 'inline' && descriptionLines == null && 'k:truncate',
              )}
              data-slot="item-description"
            >
              {description}
            </span>
          ) : null}
        </span>
        {endContent != null ? (
          <span className={cn(slotsClass, 'k:ml-auto')} data-slot="item-end">
            {endContent}
          </span>
        ) : null}
      </div>
    </Comp>
  );
}

export { Item };
export type { ItemAlign, ItemDensity, ItemLayout, ItemProps };
