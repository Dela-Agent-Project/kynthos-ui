import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { createContext, useContext, useId, useState } from 'react';
import type * as React from 'react';
import { cn } from '../../lib/cn';

// 侧边导航（SideNav）：五个区域（header / topContent / 可滚动 children /
// footer / footerIcons）加可折叠的窄轨（rail）模式。
//
// 语义与状态：
// - 根元素是 <nav> 地标，名字来自 label（默认 "Side navigation"）。
// - 当前页用 isSelected 标记，同时写 aria-current="page"；颜色之外还有
//   aria-current，避免只靠视觉表达位置。
// - 带 children 且 collapsible 的项按 APG Disclosure 模式实现：独立的
//   展开按钮携带 aria-expanded 与 aria-controls，收起时子组带 hidden，
//   因此不会进入无障碍树，也不会被 Tab 到。
// - 折叠成窄轨时标签、尾部内容与 actions 视觉隐藏；图标仍可见。
//
// v1 未做（记录在 PARITY）：拖拽调宽（resizable）、窄轨下父项的子菜单
// flyout、SideNavHeading 的 menu 弹出层、RTL 折叠方向镜像。

type SideNavSize = 'sm' | 'md' | 'lg';

type SideNavCollapsibleConfig = {
  /** 非受控模式下的初始折叠状态，默认 false（展开）。 */
  defaultIsCollapsed?: boolean;
  /** 受控折叠状态；提供时组件不再自己保存。 */
  isCollapsed?: boolean;
  /** 折叠状态变化回调，受控与非受控都会调用。 */
  onCollapsedChange?: (isCollapsed: boolean) => void;
  /** 是否在 footer 自动渲染内置折叠按钮，默认 true。 */
  hasButton?: boolean;
  /** 内置折叠按钮的可访问名；缺省按状态给 "Collapse navigation" / "Expand navigation"。 */
  buttonLabel?: string;
};

type SideNavProps = {
  /** 顶部品牌区，通常放 SideNavHeading。 */
  header?: React.ReactNode;
  /** 品牌区下方、导航列表上方的区域，例如创建按钮。 */
  topContent?: React.ReactNode;
  /** 导航分组与条目；这一区域独立滚动。 */
  children?: React.ReactNode;
  /** 图标栏上方的页脚内容。 */
  footer?: React.ReactNode;
  /** 页脚图标行；内置折叠按钮与它同排。 */
  footerIcons?: React.ReactNode;
  /** true 启用非受控折叠；对象形式可受控并配置内置按钮。 */
  collapsible?: boolean | SideNavCollapsibleConfig;
  /** 导航地标的可访问名，默认 "Side navigation"。 */
  label?: string;
  /** 根元素宽度；默认展开 16rem、折叠 3.5rem。 */
  width?: number | string;
  className?: string;
  style?: React.CSSProperties;
};

interface SideNavContextValue {
  isCollapsed: boolean;
  setCollapsed: (isCollapsed: boolean) => void;
  buttonLabel?: string;
}

const SideNavContext = createContext<SideNavContextValue | null>(null);

function useSideNavContext(component: string): SideNavContextValue {
  const context = useContext(SideNavContext);
  if (context == null) {
    throw new Error(`${component} 必须放在 <SideNav> 内部（Kynthos SideNav）。`);
  }
  return context;
}

function resolveCollapsible(collapsible: boolean | SideNavCollapsibleConfig | undefined) {
  if (collapsible === true) return { config: {} as SideNavCollapsibleConfig, enabled: true };
  if (collapsible === false || collapsible == null) return { config: null, enabled: false };
  return { config: collapsible, enabled: true };
}

const itemSizeClasses: Record<SideNavSize, string> = {
  sm: 'k:min-h-control-sm k:px-2 k:text-xs',
  md: 'k:min-h-control-md k:px-2 k:text-sm',
  lg: 'k:min-h-control-lg k:px-2.5 k:text-sm',
};

const focusRingClasses =
  'k:outline-none k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent';

function SideNav({
  header,
  topContent,
  children,
  footer,
  footerIcons,
  collapsible,
  label = 'Side navigation',
  width,
  className,
  style,
}: SideNavProps) {
  const { config, enabled } = resolveCollapsible(collapsible);
  const isControlled = config?.isCollapsed !== undefined;
  const [uncontrolledCollapsed, setUncontrolledCollapsed] = useState(
    config?.defaultIsCollapsed ?? false,
  );
  const isCollapsed = isControlled ? (config?.isCollapsed ?? false) : uncontrolledCollapsed;

  function setCollapsed(next: boolean) {
    if (!isControlled) setUncontrolledCollapsed(next);
    config?.onCollapsedChange?.(next);
  }

  const hasButton = enabled && (config?.hasButton ?? true);
  const showFooter = footer != null || footerIcons != null || hasButton;
  const widthStyle =
    width == null
      ? undefined
      : { width: typeof width === 'number' ? `${width}px` : width };

  return (
    <SideNavContext.Provider
      value={{ isCollapsed, setCollapsed, buttonLabel: config?.buttonLabel }}
    >
      <nav
        aria-label={label}
        data-slot="side-nav"
        data-collapsed={isCollapsed || undefined}
        className={cn(
          'kynthos-side-nav k:flex k:h-full k:min-h-0 k:flex-col k:border-r k:border-line k:bg-surface k:text-ink',
          isCollapsed ? 'k:w-14' : 'k:w-64',
          className,
        )}
        style={{ ...widthStyle, ...style }}
      >
        {header != null ? (
          <div data-slot="side-nav-header" className="k:shrink-0 k:border-b k:border-line">
            {header}
          </div>
        ) : null}
        {topContent != null ? (
          <div
            data-slot="side-nav-top-content"
            className={cn('k:shrink-0 k:py-2', isCollapsed ? 'k:px-1' : 'k:px-2')}
          >
            {topContent}
          </div>
        ) : null}
        <div
          data-slot="side-nav-content"
          className={cn(
            'k:min-h-0 k:flex-1 k:overflow-y-auto k:py-2',
            isCollapsed ? 'k:px-1' : 'k:px-2',
          )}
        >
          {children}
        </div>
        {showFooter ? (
          <div data-slot="side-nav-footer" className="k:shrink-0 k:border-t k:border-line">
            {footer != null ? (
              <div
                data-slot="side-nav-footer-text"
                className={isCollapsed ? 'k:sr-only' : 'k:px-2 k:py-2'}
              >
                {footer}
              </div>
            ) : null}
            {footerIcons != null || hasButton ? (
              <div
                data-slot="side-nav-footer-icons"
                className={cn(
                  'k:flex k:items-center k:gap-1 k:px-2 k:pb-2',
                  isCollapsed && 'k:justify-center',
                )}
              >
                {/* 窄轨只保留折叠按钮；没有折叠按钮时把图标纵向排开，避免横向溢出。 */}
                {footerIcons != null && (!isCollapsed || !hasButton) ? (
                  <div
                    data-slot="side-nav-footer-extra-icons"
                    className={cn('k:flex k:items-center k:gap-1', isCollapsed && 'k:flex-col')}
                  >
                    {footerIcons}
                  </div>
                ) : null}
                {hasButton ? <SideNavCollapseButton size="sm" /> : null}
              </div>
            ) : null}
          </div>
        ) : null}
      </nav>
    </SideNavContext.Provider>
  );
}

type SideNavHeadingProps = {
  /** 产品/应用名。 */
  heading: string;
  /** 标题前的图标或标志。 */
  icon?: React.ReactNode;
  /** 标题的链接地址。 */
  headingHref?: string;
  /** 标题上方的次要文字。 */
  superheading?: string;
  /** 上方文字的链接地址。 */
  superheadingHref?: string;
  /** 标题下方的次要文字。 */
  subheading?: string;
  /** 下方文字的链接地址。 */
  subheadingHref?: string;
  /** 标题行尾部内容（状态点、徽标）。折叠时隐藏。 */
  headerEndContent?: React.ReactNode;
  className?: string;
};

function SideNavHeading({
  heading,
  icon,
  headingHref,
  superheading,
  superheadingHref,
  subheading,
  subheadingHref,
  headerEndContent,
  className,
}: SideNavHeadingProps) {
  const nav = useSideNavContext('SideNavHeading');

  function renderLine(text: string, href: string | undefined, className: string) {
    if (href != null) {
      return (
        <a
          href={href}
          className={cn(
            className,
            'k:block k:truncate k:hover:underline',
            focusRingClasses,
          )}
        >
          {text}
        </a>
      );
    }
    return <span className={cn(className, 'k:block k:truncate')}>{text}</span>;
  }

  return (
    <div
      data-slot="side-nav-heading"
      className={cn(
        'kynthos-side-nav-heading k:flex k:items-center k:gap-2 k:px-2 k:py-3',
        className,
      )}
    >
      {icon != null ? (
        <span
          aria-hidden="true"
          data-slot="side-nav-heading-icon"
          className="k:flex k:size-8 k:shrink-0 k:items-center k:justify-center k:rounded-control k:bg-inset k:text-ink-2"
        >
          {icon}
        </span>
      ) : null}
      <div className={cn('k:min-w-0 k:flex-1', nav.isCollapsed && 'k:sr-only')}>
        {superheading != null
          ? renderLine(superheading, superheadingHref, 'k:text-2xs k:text-ink-3')
          : null}
        {renderLine(heading, headingHref, 'k:text-sm k:font-semibold k:text-ink')}
        {subheading != null
          ? renderLine(subheading, subheadingHref, 'k:text-xs k:text-ink-3')
          : null}
      </div>
      {headerEndContent != null && !nav.isCollapsed ? (
        <div className="k:shrink-0">{headerEndContent}</div>
      ) : null}
    </div>
  );
}

type SideNavSectionProps = {
  /** 分组标题（必填，作为分组的可访问名）。 */
  title: string;
  /** 分组副标题。 */
  subtitle?: string;
  /** 分组头右侧内容。 */
  endContent?: React.ReactNode;
  /** 视觉隐藏分组头，但仍让读屏能读到标题。 */
  isHeaderHidden?: boolean;
  children?: React.ReactNode;
  className?: string;
};

function SideNavSection({
  title,
  subtitle,
  endContent,
  isHeaderHidden = false,
  children,
  className,
}: SideNavSectionProps) {
  const nav = useSideNavContext('SideNavSection');
  const titleId = useId();

  return (
    <section
      aria-labelledby={titleId}
      data-slot="side-nav-section"
      className={cn('kynthos-side-nav-section k:py-1', className)}
    >
      <div
        className={cn(
          'k:flex k:items-start k:gap-2 k:px-2 k:pb-1 k:pt-2',
          (isHeaderHidden || nav.isCollapsed) && 'k:sr-only',
        )}
      >
        <div className="k:min-w-0 k:flex-1">
          <h2 id={titleId} className="k:text-xs k:font-medium k:text-ink-3">
            {title}
          </h2>
          {subtitle != null ? (
            <p className="k:text-2xs k:text-ink-3">{subtitle}</p>
          ) : null}
        </div>
        {endContent != null ? <div className="k:shrink-0">{endContent}</div> : null}
      </div>
      <div data-slot="side-nav-section-items" className="k:flex k:flex-col k:gap-0.5">
        {children}
      </div>
    </section>
  );
}

type SideNavItemProps = {
  /** 条目文字；折叠时作为可访问名保留。 */
  label: string;
  /** 未选中时显示的图标。 */
  icon?: React.ReactNode;
  /** 选中时显示的图标；缺省回退到 icon。 */
  selectedIcon?: React.ReactNode;
  /** 是否为当前页：写 aria-current="page" 并高亮。 */
  isSelected?: boolean;
  /** 禁用：不可点击、不可导航，读屏读作 disabled。 */
  isDisabled?: boolean;
  /** 提供时渲染为链接。 */
  href?: string;
  /** 点击回调（链接与按钮都会调用）。 */
  onClick?: React.MouseEventHandler<HTMLElement>;
  /** 行尾被动内容（计数、徽标），折叠时隐藏。 */
  endContent?: React.ReactNode;
  /** 行尾交互控件（图标按钮、菜单），位于展开按钮之后、子项之前。 */
  actions?: React.ReactNode;
  /** 子条目。 */
  children?: React.ReactNode;
  /** 为带子项的条目启用展开/收起；true 为非受控且默认展开。 */
  collapsible?:
    | boolean
    | {
        defaultIsCollapsed?: boolean;
        isCollapsed?: boolean;
        onCollapsedChange?: (isCollapsed: boolean) => void;
      };
  /** 行高与字号档，默认 md。 */
  size?: SideNavSize;
  className?: string;
};

function SideNavItem({
  label,
  icon,
  selectedIcon,
  isSelected = false,
  isDisabled = false,
  href,
  onClick,
  endContent,
  actions,
  children,
  collapsible,
  size = 'md',
  className,
}: SideNavItemProps) {
  const nav = useSideNavContext('SideNavItem');
  const groupId = useId();
  const hasChildren = children != null;
  const { config, enabled } = resolveCollapsible(collapsible);
  const isControlled = config?.isCollapsed !== undefined;
  const [uncontrolledCollapsed, setUncontrolledCollapsed] = useState(
    config?.defaultIsCollapsed ?? false,
  );
  const isItemCollapsed = enabled
    ? isControlled
      ? (config?.isCollapsed ?? false)
      : uncontrolledCollapsed
    : false;

  function setItemCollapsed(next: boolean) {
    if (!enabled) return;
    if (!isControlled) setUncontrolledCollapsed(next);
    config?.onCollapsedChange?.(next);
  }

  function handleClick(event: React.MouseEvent<HTMLElement>) {
    if (isDisabled) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  }

  const gatedClick = isDisabled ? handleClick : onClick;
  const primaryClasses = cn(
    'kynthos-side-nav-item k:flex k:min-w-0 k:flex-1 k:items-center k:gap-2 k:rounded-control k:font-medium k:transition-colors k:duration-fast k:ease-out-strong k:motion-reduce:transition-none',
    itemSizeClasses[size],
    isSelected
      ? 'k:bg-selected k:text-ink'
      : 'k:text-ink-2 k:hover:bg-hover k:hover:text-ink',
    isDisabled && 'k:cursor-not-allowed k:text-ink-3 k:opacity-60 k:hover:bg-transparent',
    nav.isCollapsed && 'k:justify-center k:px-0',
    focusRingClasses,
  );

  const content = (
    <>
      {icon != null || selectedIcon != null ? (
        <span
          aria-hidden="true"
          data-slot="side-nav-item-icon"
          className={cn(
            'k:flex k:size-4 k:shrink-0 k:items-center k:justify-center',
            isSelected ? 'k:text-accent-ink' : 'k:text-ink-3',
          )}
        >
          {isSelected && selectedIcon != null ? selectedIcon : icon}
        </span>
      ) : null}
      <span className={cn('k:min-w-0 k:truncate', nav.isCollapsed && 'k:sr-only')}>
        {label}
      </span>
      {endContent != null && !nav.isCollapsed ? (
        <span className="k:ml-auto k:flex k:shrink-0 k:items-center">{endContent}</span>
      ) : null}
    </>
  );

  const primary =
    href != null ? (
      <a
        href={isDisabled ? undefined : href}
        role={isDisabled ? 'link' : undefined}
        aria-current={isSelected ? 'page' : undefined}
        aria-disabled={isDisabled || undefined}
        tabIndex={isDisabled ? -1 : undefined}
        onClick={gatedClick}
        data-slot="side-nav-item-link"
        className={primaryClasses}
      >
        {content}
      </a>
    ) : (
      <button
        type="button"
        aria-current={isSelected ? 'page' : undefined}
        aria-disabled={isDisabled || undefined}
        disabled={isDisabled}
        onClick={gatedClick}
        data-slot="side-nav-item-button"
        className={primaryClasses}
      >
        {content}
      </button>
    );

  return (
    <div
      data-slot="side-nav-item"
      data-selected={isSelected || undefined}
      data-disabled={isDisabled || undefined}
      className={cn('kynthos-side-nav-item-row k:flex k:flex-col', className)}
    >
      <div className="k:flex k:items-center k:gap-0.5">
        {primary}
        {hasChildren && enabled ? (
          <button
            type="button"
            aria-expanded={!isItemCollapsed}
            aria-controls={groupId}
            aria-label={`${isItemCollapsed ? 'Expand' : 'Collapse'} ${label}`}
            onClick={() => setItemCollapsed(!isItemCollapsed)}
            data-slot="side-nav-item-toggle"
            className={cn(
              'k:inline-flex k:shrink-0 k:items-center k:justify-center k:rounded-control k:text-ink-3 k:transition-colors k:duration-fast k:hover:bg-hover k:hover:text-ink k:motion-reduce:transition-none',
              size === 'sm'
                ? 'k:size-control-sm'
                : size === 'lg'
                  ? 'k:size-control-lg'
                  : 'k:size-control-md',
              focusRingClasses,
            )}
          >
            <ChevronDown
              aria-hidden="true"
              className={cn(
                'k:size-4 k:transition-transform k:duration-fast k:ease-out-strong k:motion-reduce:transition-none',
                isItemCollapsed && 'k:-rotate-90',
              )}
            />
          </button>
        ) : null}
        {actions != null && !nav.isCollapsed ? (
          <div className="k:flex k:shrink-0 k:items-center k:gap-0.5">{actions}</div>
        ) : null}
      </div>
      {hasChildren && enabled ? (
        <div
          id={groupId}
          hidden={isItemCollapsed}
          data-slot="side-nav-item-children"
          className="k:flex k:flex-col k:gap-0.5 k:pl-4"
        >
          {children}
        </div>
      ) : hasChildren ? (
        <div
          data-slot="side-nav-item-children"
          className="k:flex k:flex-col k:gap-0.5 k:pl-4"
        >
          {children}
        </div>
      ) : null}
    </div>
  );
}

type SideNavCollapseButtonProps = {
  /** 在 SideNav 外部渲染时，传入与 SideNav 相同的受控配置。 */
  collapsible?: SideNavCollapsibleConfig;
  /** 有文字时渲染带标签的按钮；省略时渲染图标按钮。 */
  label?: string;
  /** 按钮高度档，默认 md。 */
  size?: SideNavSize;
  /** 自定义内容，覆盖默认箭头与标签。 */
  children?: React.ReactNode;
  className?: string;
};

function SideNavCollapseButton({
  collapsible,
  label,
  size = 'md',
  children,
  className,
}: SideNavCollapseButtonProps) {
  const nav = useContext(SideNavContext);
  const config = collapsible;
  const isControlled = config?.isCollapsed !== undefined;
  const [uncontrolledCollapsed, setUncontrolledCollapsed] = useState(
    config?.defaultIsCollapsed ?? false,
  );

  if (nav == null && config == null) {
    throw new Error(
      'SideNavCollapseButton 放在 SideNav 外部时必须传入 collapsible 配置（Kynthos SideNav）。',
    );
  }

  const isCollapsed = nav?.isCollapsed ?? (isControlled ? (config?.isCollapsed ?? false) : uncontrolledCollapsed);
  const accessibleLabel =
    label ??
    nav?.buttonLabel ??
    config?.buttonLabel ??
    (isCollapsed ? 'Expand navigation' : 'Collapse navigation');

  function toggle() {
    const next = !isCollapsed;
    if (nav != null) {
      nav.setCollapsed(next);
      return;
    }
    if (!isControlled) setUncontrolledCollapsed(next);
    config?.onCollapsedChange?.(next);
  }

  const sizeClasses: Record<SideNavSize, string> = {
    sm: 'k:min-h-control-sm k:text-xs',
    md: 'k:min-h-control-md k:text-sm',
    lg: 'k:min-h-control-lg k:text-sm',
  };
  const iconButtonSizeClasses: Record<SideNavSize, string> = {
    sm: 'k:size-control-sm',
    md: 'k:size-control-md',
    lg: 'k:size-control-lg',
  };

  return (
    <button
      type="button"
      aria-label={accessibleLabel}
      onClick={toggle}
      data-slot="side-nav-collapse-button"
      className={cn(
        'kynthos-side-nav-collapse-button k:inline-flex k:items-center k:justify-center k:gap-1.5 k:rounded-control k:font-medium k:text-ink-2 k:transition-colors k:duration-fast k:hover:bg-hover k:hover:text-ink k:motion-reduce:transition-none',
        label == null ? cn(iconButtonSizeClasses[size], 'k:shrink-0 k:px-0') : 'k:px-2',
        sizeClasses[size],
        focusRingClasses,
        className,
      )}
    >
      {children ?? (
        <>
          {isCollapsed ? (
            <ChevronRight aria-hidden="true" className="k:size-4 k:shrink-0" />
          ) : (
            <ChevronLeft aria-hidden="true" className="k:size-4 k:shrink-0" />
          )}
          {label != null ? <span>{label}</span> : null}
        </>
      )}
    </button>
  );
}

export { SideNav, SideNavItem, SideNavSection, SideNavHeading, SideNavCollapseButton };
export type {
  SideNavProps,
  SideNavItemProps,
  SideNavSectionProps,
  SideNavHeadingProps,
  SideNavCollapseButtonProps,
  SideNavCollapsibleConfig,
  SideNavSize,
};
