import * as React from 'react';
import { cn } from '../../lib/cn';

// 面包屑：WAI-ARIA APG Breadcrumb 模式的静态部分——<nav aria-label> 包
// <ol>，每项是 <li>，项之间是装饰性分隔符，当前页用 aria-current="page"。
// 父级按子元素顺序自动把最后一项标为当前页；任何一项显式给了 isCurrent
// 就不再自动标记（与 astryx 的规则一致）。
//
// v1 未做：面包屑项上的兄弟页菜单（astryx 的 menu prop）、LinkProvider
// 路由组件注入、RTL 方向分隔符镜像。分隔符只是装饰，读屏不读。

type BreadcrumbsVariant = 'default' | 'supporting';

type BreadcrumbsProps = {
  /** BreadcrumbItem 子元素。 */
  children: React.ReactNode;
  /** 项之间的分隔符，默认 "/"；只作视觉装饰。 */
  separator?: React.ReactNode;
  /** supporting 变体：更小、次级文字色，适合密集界面。 */
  variant?: BreadcrumbsVariant;
  /** nav 地标名，默认 "Breadcrumb"。同页多条面包屑时各自取不同名字。 */
  label?: string;
  className?: string;
};

type BreadcrumbItemProps = {
  children: React.ReactNode;
  /** 目标地址；提供时渲染为链接。 */
  href?: string;
  /** 无 href 时的点击处理；提供时渲染为按钮。 */
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  /** 标记当前页，写入 aria-current="page"。省略时由父级把最后一项标为当前页。 */
  isCurrent?: boolean;
  /** 标签前的装饰性图标。 */
  startIcon?: React.ReactNode;
  className?: string;
};

// 触屏（pointer: coarse）下把每项的最小高度提到 32px，扩大点击区域；
// 仍是 inline-flex + items-center，桌面字号与行高不变，也不影响 ol 的换行。
const itemBaseClass =
  'kynthos-breadcrumb-item k:inline-flex k:min-w-0 k:items-center k:gap-1.5 k:rounded-chip k:pointer-coarse:min-h-control-md k:outline-none k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent';

const variantItemClasses: Record<BreadcrumbsVariant, string> = {
  default: 'k:text-sm',
  supporting: 'k:text-xs',
};

// 父级注入的内部字段；不在公开文档里（cloneElement 只对同文件的
// BreadcrumbItem 生效，外部自定义节点保持原样）。
interface BreadcrumbInternalProps {
  __last?: boolean;
  __variant?: BreadcrumbsVariant;
}

function BreadcrumbItem({
  children,
  href,
  onClick,
  isCurrent,
  startIcon,
  className,
  __last,
  __variant = 'default',
}: BreadcrumbItemProps & BreadcrumbInternalProps) {
  const variant = __variant;
  const current = isCurrent ?? __last ?? false;
  const classes = cn(
    itemBaseClass,
    variantItemClasses[variant],
    current ? 'k:font-medium k:text-ink' : 'k:text-ink-3',
    !current && (href != null || onClick != null)
      ? 'k:transition-colors k:duration-fast k:hover:text-ink k:hover:underline k:underline-offset-2 k:motion-reduce:transition-none'
      : undefined,
    className,
  );
  const content = (
    <>
      {startIcon != null ? (
        <span aria-hidden="true" className="k:inline-flex k:shrink-0 k:items-center">
          {startIcon}
        </span>
      ) : null}
      <span className="k:truncate">{children}</span>
    </>
  );

  if (current) {
    return (
      <span aria-current="page" data-slot="breadcrumb-item" data-current="true" className={classes}>
        {content}
      </span>
    );
  }
  if (href != null) {
    return (
      <a href={href} data-slot="breadcrumb-item" className={classes}>
        {content}
      </a>
    );
  }
  if (onClick != null) {
    return (
      <button type="button" data-slot="breadcrumb-item" onClick={onClick} className={classes}>
        {content}
      </button>
    );
  }
  return (
    <span data-slot="breadcrumb-item" className={classes}>
      {content}
    </span>
  );
}

function Breadcrumbs({
  children,
  separator = '/',
  variant = 'default',
  label = 'Breadcrumb',
  className,
}: BreadcrumbsProps) {
  const items = React.Children.toArray(children);
  // 有任意一项显式声明 current 时，不再自动标记最后一项。
  const hasExplicitCurrent = items.some(
    (item) =>
      React.isValidElement(item) &&
      (item.props as { isCurrent?: boolean }).isCurrent === true,
  );

  return (
    <nav
      aria-label={label}
      data-slot="breadcrumbs"
      data-variant={variant}
      className={cn('kynthos-breadcrumbs k:min-w-0', className)}
    >
      <ol className="k:flex k:flex-wrap k:items-center k:gap-1.5">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          const shouldAutoMark = isLast && !hasExplicitCurrent;
          const rendered =
            React.isValidElement(item) && item.type === BreadcrumbItem
              ? React.cloneElement(
                  item as React.ReactElement<BreadcrumbItemProps & BreadcrumbInternalProps>,
                  { __last: shouldAutoMark, __variant: variant },
                )
              : item;
          return (
            <React.Fragment key={index}>
              <li className="k:inline-flex k:min-w-0 k:items-center k:gap-1.5">{rendered}</li>
              {!isLast ? (
                <li aria-hidden="true" className="k:inline-flex k:shrink-0 k:items-center">
                  <span
                    data-slot="breadcrumb-separator"
                    className={cn(
                      'kynthos-breadcrumb-separator k:select-none',
                      variant === 'supporting' ? 'k:text-xs k:text-ink-3' : 'k:text-sm k:text-ink-3',
                    )}
                  >
                    {separator}
                  </span>
                </li>
              ) : null}
            </React.Fragment>
          );
        })}
      </ol>
    </nav>
  );
}

export { BreadcrumbItem, Breadcrumbs };
export type { BreadcrumbItemProps, BreadcrumbsProps, BreadcrumbsVariant };
