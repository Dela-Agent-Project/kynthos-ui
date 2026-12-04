import type * as React from 'react';
import { cn } from '../../lib/cn';

// 顶部导航（TopNav）：带四个槽位的水平导航条——heading（品牌）、
// startContent（主导航）、centerContent（搜索/页签）、endContent（账户与操作）。
// children 是 startContent 的别名，避免常见的 <TopNav><TopNavItem/></TopNav>
// 写法被静默丢掉。
//
// 语义：根元素是 <nav aria-label>；TopNavItem 是链接（有 href 时）或按钮，
// 当前页写 aria-current="page"。禁用项丢掉 href、带 aria-disabled 且不响应
// 键盘/点击。
//
// v1 未做（记录在 PARITY）：TopNavMenu 悬停菜单、TopNavMegaMenu 系列、
// 窄屏抽屉/溢出 More 菜单、TopNavHeading 的 menu 弹出层。

type TopNavProps = {
  /** 左侧品牌区，通常放 TopNavHeading。 */
  heading?: React.ReactNode;
  /** 品牌区之后、左对齐的主导航内容。 */
  startContent?: React.ReactNode;
  /** startContent 的别名；两者都提供时以 startContent 为准。 */
  children?: React.ReactNode;
  /** 中间区域：搜索框或页签；提供时两侧区域各自吸收剩余空间。 */
  centerContent?: React.ReactNode;
  /** 右侧区域：搜索、图标、头像。 */
  endContent?: React.ReactNode;
  /** 导航地标的可访问名，默认 "Top navigation"。 */
  label?: string;
  className?: string;
};

function TopNav({
  heading,
  startContent,
  children,
  centerContent,
  endContent,
  label = 'Top navigation',
  className,
}: TopNavProps) {
  const start = startContent ?? children;

  return (
    <nav
      aria-label={label}
      data-slot="top-nav"
      data-layout={centerContent != null ? 'three-region' : 'default'}
      className={cn(
        'kynthos-top-nav k:flex k:min-h-14 k:w-full k:flex-wrap k:items-center k:gap-x-4 k:gap-y-1 k:border-b k:border-line k:bg-surface k:px-4 k:py-1.5 k:text-ink',
        className,
      )}
    >
      {heading != null ? (
        <div data-slot="top-nav-heading" className="k:flex k:shrink-0 k:items-center">
          {heading}
        </div>
      ) : null}
      <div
        data-slot="top-nav-start"
        className="k:flex k:min-w-fit k:flex-1 k:flex-wrap k:items-center k:gap-1"
      >
        {start}
      </div>
      {centerContent != null ? (
        <div
          data-slot="top-nav-center"
          className="k:flex k:shrink-0 k:items-center k:gap-1"
        >
          {centerContent}
        </div>
      ) : null}
      {endContent != null ? (
        <div
          data-slot="top-nav-end"
          className="k:flex k:shrink-0 k:items-center k:gap-1"
        >
          {endContent}
        </div>
      ) : null}
    </nav>
  );
}

type TopNavHeadingProps = {
  /** 标题前的标志（图片、图标）。 */
  logo?: React.ReactNode;
  /** 产品/应用名。 */
  heading?: string;
  /** 标题的链接地址。 */
  headingHref?: string;
  /** 标题上方的次要文字（如套件名）。 */
  superheading?: string;
  /** 上方文字的链接地址。 */
  superheadingHref?: string;
  /** 标题下方的次要文字（如账户环境）。 */
  subheading?: string;
  /** 下方文字的链接地址。 */
  subheadingHref?: string;
  /** 标题行尾部内容（徽标、状态点）。 */
  headerEndContent?: React.ReactNode;
  className?: string;
};

function TopNavHeading({
  logo,
  heading,
  headingHref,
  superheading,
  superheadingHref,
  subheading,
  subheadingHref,
  headerEndContent,
  className,
}: TopNavHeadingProps) {
  function renderLine(text: string, href: string | undefined, lineClassName: string) {
    if (href != null) {
      return (
        <a
          href={href}
          className={cn(lineClassName, 'k:block k:truncate k:hover:underline')}
        >
          {text}
        </a>
      );
    }
    return <span className={cn(lineClassName, 'k:block k:truncate')}>{text}</span>;
  }

  return (
    <div
      data-slot="top-nav-heading-content"
      className={cn('kynthos-top-nav-heading k:flex k:items-center k:gap-2', className)}
    >
      {logo != null ? (
        <span aria-hidden="true" className="k:flex k:size-8 k:shrink-0 k:items-center">
          {logo}
        </span>
      ) : null}
      {heading != null || superheading != null || subheading != null ? (
        <div className="k:min-w-0">
          {superheading != null
            ? renderLine(superheading, superheadingHref, 'k:text-2xs k:text-ink-3')
            : null}
          {heading != null
            ? renderLine(heading, headingHref, 'k:text-sm k:font-semibold k:text-ink')
            : null}
          {subheading != null
            ? renderLine(subheading, subheadingHref, 'k:text-xs k:text-ink-3')
            : null}
        </div>
      ) : null}
      {headerEndContent != null ? (
        <div className="k:flex k:shrink-0 k:items-center">{headerEndContent}</div>
      ) : null}
    </div>
  );
}

type TopNavItemProps = {
  /** 可见文字；isIconOnly 时作为 aria-label。 */
  label: string;
  /** 导航地址；省略时渲染为按钮。 */
  href?: string;
  /** 是否为当前页：写 aria-current="page" 并高亮。 */
  isSelected?: boolean;
  /** 禁用：丢掉 href、阻止点击与键盘激活。 */
  isDisabled?: boolean;
  /** 只显示图标（必须同时提供 icon）。 */
  isIconOnly?: boolean;
  /** 标签前的图标。 */
  icon?: React.ReactNode;
  /** 替代 label 渲染的自定义内容。 */
  children?: React.ReactNode;
  /** 点击回调（链接与按钮都会调用）。 */
  onClick?: React.MouseEventHandler<HTMLElement>;
  className?: string;
};

function TopNavItem({
  label,
  href,
  isSelected = false,
  isDisabled = false,
  isIconOnly = false,
  icon,
  children,
  onClick,
  className,
}: TopNavItemProps) {
  const isLink = href != null;
  const classes = cn(
    'kynthos-top-nav-item k:relative k:inline-flex k:h-control-lg k:items-center k:gap-1.5 k:rounded-control k:px-2.5 k:text-sm k:font-medium k:transition-colors k:duration-fast k:ease-out-strong k:motion-reduce:transition-none',
    isIconOnly && 'k:size-control-lg k:justify-center k:px-0',
    isSelected
      ? 'k:bg-selected k:text-ink k:after:absolute k:after:inset-x-2 k:after:bottom-0 k:after:h-0.5 k:after:rounded-full k:after:bg-accent'
      : 'k:text-ink-2 k:hover:bg-hover k:hover:text-ink',
    isDisabled &&
      'k:cursor-not-allowed k:text-ink-3 k:opacity-60 k:after:hidden k:hover:bg-transparent',
    'k:outline-none k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent',
    className,
  );

  const content = (
    <>
      {icon != null ? (
        <span aria-hidden="true" className="k:flex k:size-4 k:shrink-0 k:items-center k:justify-center">
          {icon}
        </span>
      ) : null}
      {!isIconOnly ? <span className="k:truncate">{children ?? label}</span> : null}
    </>
  );

  if (isLink) {
    return (
      <a
        href={isDisabled ? undefined : href}
        role={isDisabled ? 'link' : undefined}
        aria-label={isIconOnly ? label : undefined}
        aria-current={isSelected ? 'page' : undefined}
        aria-disabled={isDisabled || undefined}
        tabIndex={isDisabled ? -1 : undefined}
        onClick={
          isDisabled
            ? (event) => {
                event.preventDefault();
              }
            : onClick
        }
        data-slot="top-nav-item"
        data-selected={isSelected || undefined}
        data-disabled={isDisabled || undefined}
        className={classes}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      type="button"
      aria-label={isIconOnly ? label : undefined}
      aria-current={isSelected ? 'page' : undefined}
      aria-disabled={isDisabled || undefined}
      disabled={isDisabled}
      onClick={onClick}
      data-slot="top-nav-item"
      data-selected={isSelected || undefined}
      data-disabled={isDisabled || undefined}
      className={classes}
    >
      {content}
    </button>
  );
}

export { TopNav, TopNavItem, TopNavHeading };
export type { TopNavProps, TopNavItemProps, TopNavHeadingProps };
