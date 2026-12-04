import { ContextMenu as ContextMenuPrimitive } from 'radix-ui';
import type * as React from 'react';
import { cn } from '../../lib/cn';

// 与 DropdownMenu 共用一套菜单视觉：浮层用 overlay 阴影与 line 描边，
// 行高亮走 Radix 的 data-highlighted，禁用行走 data-disabled。
// 稳定类名 kynthos-context-menu 与 data-slot 是主题覆盖钩子（AGENTS.md 第 5 节）。
// 高度上限用 Radix 暴露的 --radix-context-menu-content-available-height，
// 由浮层定位空间决定；内容超出时在菜单内部滚动，菜单不会顶出视口。
// 仓库禁止 Tailwind 任意值，这里写成内联 style 传 CSS 变量，不改 token、
// 也不引入新的工具类。调用方的 style 仍可覆盖这个默认上限。
const contentClasses =
  'kynthos-context-menu k:z-overlay k:min-w-40 k:overflow-y-auto k:rounded-card k:border k:border-line k:bg-surface k:p-1 k:text-ink k:shadow-overlay';

const availableHeightStyle: React.CSSProperties = {
  maxHeight: 'var(--radix-context-menu-content-available-height)',
};

const itemClasses =
  'k:flex k:cursor-default k:select-none k:items-center k:gap-2 k:rounded-chip k:px-2.5 k:py-1.5 k:text-sm k:text-ink k:outline-none k:data-highlighted:bg-hover k:data-highlighted:outline-2 k:data-highlighted:outline-solid k:data-highlighted:outline-offset-2 k:data-highlighted:outline-accent k:data-disabled:pointer-events-none k:data-disabled:opacity-50';
const labelClasses = 'k:px-2 k:py-1.5 k:text-xs k:text-ink-3';
const separatorClasses = 'k:-mx-1 k:my-1 k:h-px k:bg-line';

// Root 只提供上下文；open / onOpenChange 受控时沿用 Radix 命名。
function ContextMenu(props: React.ComponentProps<typeof ContextMenuPrimitive.Root>) {
  return <ContextMenuPrimitive.Root {...props} />;
}

// 右键与长按由 Radix 内建；这里补上键盘入口：焦点在触发区域内时，
// Shift+F10 或菜单键在区域左下角打开菜单（WAI-ARIA 的 context menu 惯例）。
// 做法是向触发元素派发一次带坐标的 contextmenu 事件，让 Radix 的指针锚点
// 逻辑接管定位，因此不要在这里自管 open 状态。
function ContextMenuTrigger({
  disabled,
  onKeyDown,
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.Trigger>) {
  return (
    <ContextMenuPrimitive.Trigger
      data-slot="context-menu-trigger"
      disabled={disabled}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || disabled) return;
        const keyboardOpen =
          (event.key === 'F10' && event.shiftKey) || event.key === 'ContextMenu';
        if (!keyboardOpen) return;
        event.preventDefault();
        const rect = event.currentTarget.getBoundingClientRect();
        event.currentTarget.dispatchEvent(
          new MouseEvent('contextmenu', {
            bubbles: true,
            cancelable: true,
            button: 2,
            clientX: rect.left,
            clientY: rect.bottom,
          }),
        );
      }}
      {...props}
    />
  );
}

function ContextMenuContent({
  className,
  collisionPadding = 8,
  style,
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.Content>) {
  return (
    <ContextMenuPrimitive.Portal>
      <ContextMenuPrimitive.Content
        className={cn(contentClasses, className)}
        data-slot="context-menu-content"
        collisionPadding={collisionPadding}
        style={{ ...availableHeightStyle, ...style }}
        {...props}
      />
    </ContextMenuPrimitive.Portal>
  );
}

// variant="danger" 与 DropdownMenuItem 同一套词汇：整行换成 danger 色，
// 用于删除这类不可逆操作；高亮与焦点环也跟着换成 danger 墨色。
type ContextMenuItemProps = React.ComponentProps<typeof ContextMenuPrimitive.Item> & {
  variant?: 'default' | 'danger';
};

function ContextMenuItem({
  className,
  variant = 'default',
  ...props
}: ContextMenuItemProps) {
  return (
    <ContextMenuPrimitive.Item
      className={cn(
        itemClasses,
        variant === 'danger' &&
          'k:text-danger-ink k:data-highlighted:bg-danger-tint k:data-highlighted:outline-danger-ink',
        className,
      )}
      data-slot="context-menu-item"
      data-variant={variant === 'danger' ? 'danger' : undefined}
      {...props}
    />
  );
}

function ContextMenuLabel({
  className,
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.Label>) {
  return (
    <ContextMenuPrimitive.Label
      className={cn(labelClasses, className)}
      data-slot="context-menu-label"
      {...props}
    />
  );
}

function ContextMenuSeparator({
  className,
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.Separator>) {
  return (
    <ContextMenuPrimitive.Separator
      className={cn(separatorClasses, className)}
      data-slot="context-menu-separator"
      {...props}
    />
  );
}

export {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuTrigger,
};
export type { ContextMenuItemProps };
