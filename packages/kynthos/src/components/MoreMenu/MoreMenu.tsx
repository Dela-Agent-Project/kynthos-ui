import { Ellipsis } from 'lucide-react';
import type * as React from 'react';
import { cn } from '../../lib/cn';
import { Button } from '../Button/Button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../DropdownMenu/DropdownMenu';

// 溢出菜单入口 MoreMenu：一个图标触发按钮 + 一张动作菜单，用于表格行尾、
// 卡片角上与工具条末尾。菜单本体沿用 DropdownMenu 的可访问行为（方向键、
// Home/End、typeahead、禁用行跳过、Escape 关闭、关闭后回焦）。
//
// v1 只做锚定弹层（popover）呈现；触摸端底部面板（adaptive/bottom-sheet）
// 未做，由调用方自行选择 DropdownMenu + Sheet 组合。

type MoreMenuPlacement = 'above' | 'below' | 'start' | 'end';
type MoreMenuAlignment = 'start' | 'center' | 'end';
type MoreMenuSize = 'sm' | 'md' | 'lg';

type MoreMenuItem = {
  /** 稳定标识，用于列表渲染。 */
  id: string;
  /** 行文本。 */
  label: string;
  /** 行首装饰图标。 */
  icon?: React.ReactNode;
  /** 选择时执行的动作；与 href 二选一。 */
  onSelect?: () => void;
  /** 提供时该行渲染为链接。 */
  href?: string;
  /** 禁用行：保留在菜单中，读屏读作 disabled，选择无动作。 */
  isDisabled?: boolean;
  /** danger 用于删除这类不可逆操作。 */
  variant?: 'default' | 'danger';
};

type MoreMenuEntry =
  | MoreMenuItem
  | { type: 'separator'; id?: string }
  | { type: 'label'; id?: string; label: string };

type MoreMenuProps = {
  /** 菜单项：动作行、分隔线与分组标题。 */
  items: MoreMenuEntry[];
  /** 触发按钮的可访问名，默认 "More options"。 */
  label?: string;
  /** 触发按钮的视觉变体，默认 ghost。 */
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'link';
  /** 触发按钮尺寸，默认 md。 */
  size?: MoreMenuSize;
  /** 自定义触发图标，默认三点。 */
  icon?: React.ReactNode;
  /** 禁用触发按钮。 */
  isDisabled?: boolean;
  /** 菜单相对触发按钮的位置，默认 below。 */
  placement?: MoreMenuPlacement;
  /** 沿位置轴的对齐，默认 start；溢出菜单通常用 end。 */
  alignment?: MoreMenuAlignment;
  /** 受控打开状态；不传时由 Radix 自己管理。 */
  open?: boolean;
  /** 打开状态变化回调；受控时必须配对更新 open。 */
  onOpenChange?: (open: boolean) => void;
  className?: string;
} & Omit<
  React.ComponentProps<typeof Button>,
  'children' | 'className' | 'variant' | 'size' | 'disabled' | 'aria-label'
>;

const sizeMap: Record<MoreMenuSize, 'icon-sm' | 'icon-md' | 'icon-lg'> = {
  sm: 'icon-sm',
  md: 'icon-md',
  lg: 'icon-lg',
};

const sideMap: Record<MoreMenuPlacement, 'top' | 'bottom' | 'left' | 'right'> = {
  above: 'top',
  below: 'bottom',
  start: 'left',
  end: 'right',
};

function isActionEntry(entry: MoreMenuEntry): entry is MoreMenuItem {
  return !('type' in entry);
}

function MoreMenu({
  items,
  label = 'More options',
  variant = 'ghost',
  size = 'md',
  icon,
  isDisabled = false,
  placement = 'below',
  alignment = 'start',
  open,
  onOpenChange,
  className,
  ...triggerProps
}: MoreMenuProps) {
  return (
    <DropdownMenu open={open} onOpenChange={onOpenChange}>
      <DropdownMenuTrigger asChild>
        <Button
          {...triggerProps}
          aria-label={label}
          className={cn('kynthos-more-menu', className)}
          disabled={isDisabled}
          size={sizeMap[size]}
          variant={variant}
        >
          {icon ?? <Ellipsis aria-hidden="true" className="k:size-4" />}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align={alignment}
        className="kynthos-more-menu-content"
        data-slot="more-menu-content"
        side={sideMap[placement]}
      >
        {items.map((entry, index) => {
          if (!isActionEntry(entry)) {
            if (entry.type === 'separator') {
              return <DropdownMenuSeparator key={entry.id ?? `separator-${index}`} />;
            }
            return (
              <DropdownMenuLabel key={entry.id ?? `label-${index}`}>{entry.label}</DropdownMenuLabel>
            );
          }

          if (entry.href != null) {
            return (
              <DropdownMenuItem asChild key={entry.id} variant={entry.variant}>
                <a
                  aria-disabled={entry.isDisabled || undefined}
                  className={cn(
                    entry.isDisabled && 'k:pointer-events-none k:opacity-50',
                  )}
                  data-disabled={entry.isDisabled || undefined}
                  href={entry.isDisabled ? undefined : entry.href}
                  onClick={entry.isDisabled ? (event) => event.preventDefault() : undefined}
                >
                  {entry.icon != null ? (
                    <span aria-hidden="true" className="k:flex k:size-4 k:items-center">
                      {entry.icon}
                    </span>
                  ) : null}
                  {entry.label}
                </a>
              </DropdownMenuItem>
            );
          }

          return (
            <DropdownMenuItem
              key={entry.id}
              disabled={entry.isDisabled}
              variant={entry.variant}
              onSelect={() => entry.onSelect?.()}
            >
              {entry.icon != null ? (
                <span aria-hidden="true" className="k:flex k:size-4 k:items-center">
                  {entry.icon}
                </span>
              ) : null}
              {entry.label}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export { MoreMenu };
export type {
  MoreMenuAlignment,
  MoreMenuEntry,
  MoreMenuItem,
  MoreMenuPlacement,
  MoreMenuProps,
  MoreMenuSize,
};
