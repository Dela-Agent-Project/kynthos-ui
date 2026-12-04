import { ChevronDown } from 'lucide-react';
import type * as React from 'react';
import { cn } from '../../lib/cn';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../DropdownMenu/DropdownMenu';

// 导航头菜单（NavMenu）：标题旁的下拉菜单入口，用于切换工作区、账户或
// 产品线。菜单语义与键盘模型沿用 DropdownMenu（APG Menu 模式：方向键、
// Home/End、typeahead、禁用行跳过、Escape 关闭并回焦）。
//
// 与 astryx 的差别（已记录在 PARITY）：astryx 把它作为 SideNavHeading /
// TopNavHeading 的 menu 槽传入，由标题渲染触发按钮；Kynthos v1 把触发按钮
// 一起提供，标题组件暂未开放 menu 槽，因此可以放在标题行内自行摆放。
//
// v1 未做：标题内置 menu 槽、选中项勾选标记动画、子菜单。

type NavMenuProps = {
  /** 菜单与触发按钮的可访问名；标题旁使用时写 "Workspace menu" 这类描述。 */
  label: string;
  /** 触发按钮内容，默认下箭头；传字符串时按文字渲染。 */
  trigger?: React.ReactNode;
  /** 菜单相对触发按钮的位置，默认 below。 */
  placement?: 'above' | 'below' | 'start' | 'end';
  /** 沿位置轴的对齐，默认 start。 */
  alignment?: 'start' | 'center' | 'end';
  /** 菜单项；通常是一组 NavMenuItem。 */
  children?: React.ReactNode;
  /** 受控打开状态；不传时由 Radix 自己管理（点按、Esc、外部点击）。 */
  open?: boolean;
  /** 打开状态变化回调；受控时必须配对更新 open。 */
  onOpenChange?: (open: boolean) => void;
  className?: string;
} & Omit<React.ComponentProps<'button'>, 'children' | 'className' | 'type' | 'aria-label'>;

const sideMap: Record<NonNullable<NavMenuProps['placement']>, 'top' | 'bottom' | 'left' | 'right'> = {
  above: 'top',
  below: 'bottom',
  start: 'left',
  end: 'right',
};

const triggerClasses =
  'kynthos-nav-menu-trigger k:inline-flex k:size-control-xs k:items-center k:justify-center k:rounded-control k:text-ink-3 k:transition-colors k:duration-fast k:ease-out-strong k:hover:bg-hover k:hover:text-ink k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:motion-reduce:transition-none';

function NavMenu({
  label,
  trigger,
  placement = 'below',
  alignment = 'start',
  children,
  open,
  onOpenChange,
  className,
  ...triggerProps
}: NavMenuProps) {
  return (
    <DropdownMenu open={open} onOpenChange={onOpenChange}>
      <DropdownMenuTrigger asChild>
        {/* 有可见 trigger 文字时不能用 aria-label：WCAG 2.5.3 要求可见文字
            进入可访问名。改为 sr-only 标签 + 内容命名；纯图标时仍用 aria-label。 */}
        <button
          {...triggerProps}
          aria-label={trigger == null ? label : undefined}
          className={cn(triggerClasses, className, trigger != null && 'k:w-auto k:gap-1 k:px-2')}
          data-slot="nav-menu-trigger"
          type="button"
        >
          {trigger == null ? (
            <ChevronDown aria-hidden="true" className="k:size-3.5" />
          ) : (
            <>
              <span className="k:sr-only">{label}</span>
              {trigger}
            </>
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align={alignment}
        aria-label={label}
        className="kynthos-nav-menu k:min-w-48"
        data-slot="nav-menu-content"
        side={sideMap[placement]}
      >
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

type NavMenuItemProps = {
  /** 行主文本。 */
  label: string;
  /** 行副文本（一行，超出截断）。 */
  description?: string;
  /** 行首图标。 */
  icon?: React.ReactNode;
  /** 提供时渲染为链接。 */
  href?: string;
  /** 选择时执行的动作；与 href 二选一。 */
  onClick?: () => void;
  /** 禁用行：保留在菜单中，读屏读作 disabled，选择无动作。 */
  isDisabled?: boolean;
  /** 当前项：写 aria-current="true"，用于工作区/账户切换。 */
  isSelected?: boolean;
  className?: string;
} & Omit<
  React.ComponentProps<typeof DropdownMenuItem>,
  'children' | 'className' | 'disabled' | 'onSelect'
>;

function NavMenuItem({
  label,
  description,
  icon,
  href,
  onClick,
  isDisabled = false,
  isSelected = false,
  className,
  ...itemProps
}: NavMenuItemProps) {
  const content = (
    <>
      {icon != null ? (
        <span aria-hidden="true" className="k:flex k:size-4 k:shrink-0 k:items-center k:text-ink-3">
          {icon}
        </span>
      ) : null}
      <span className="k:min-w-0 k:flex-1">
        <span className="k:block k:truncate">{label}</span>
        {description != null ? (
          <span className="k:block k:truncate k:text-2xs k:text-ink-3">{description}</span>
        ) : null}
      </span>
    </>
  );

  if (href != null) {
    return (
      <DropdownMenuItem asChild {...itemProps} className={className}>
        <a
          aria-current={isSelected ? 'true' : undefined}
          aria-disabled={isDisabled || undefined}
          className={cn(
            'kynthos-nav-menu-item k:items-start',
            isDisabled && 'k:pointer-events-none k:opacity-50',
          )}
          data-disabled={isDisabled || undefined}
          data-selected={isSelected || undefined}
          data-slot="nav-menu-item"
          href={isDisabled ? undefined : href}
          onClick={isDisabled ? (event) => event.preventDefault() : onClick}
        >
          {content}
        </a>
      </DropdownMenuItem>
    );
  }

  return (
    <DropdownMenuItem
      {...itemProps}
      aria-current={isSelected ? 'true' : undefined}
      className={cn('kynthos-nav-menu-item k:items-start', className)}
      data-selected={isSelected || undefined}
      data-slot="nav-menu-item"
      disabled={isDisabled}
      onSelect={() => onClick?.()}
    >
      {content}
    </DropdownMenuItem>
  );
}

export { NavMenu, NavMenuItem };
export type { NavMenuItemProps, NavMenuProps };
