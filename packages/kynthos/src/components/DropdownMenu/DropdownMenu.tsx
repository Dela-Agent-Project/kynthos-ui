import { Check, ChevronRight, Circle } from 'lucide-react';
import { useCallback, useId, useLayoutEffect, useRef, useState } from 'react';
import { DropdownMenu as DropdownMenuPrimitive } from 'radix-ui';
import type * as React from 'react';
import { cn } from '../../lib/cn';

// 菜单面板与行的样式全部来自 token：浮层层级、表面、描边、阴影、圆角与高亮底色。
// 稳定类名 kynthos-dropdown-menu 与 data-slot 是主题覆盖钩子（AGENTS.md 第 5 节）。
// 高亮只用 Tailwind 4 的裸 data 变体 data-highlighted（Radix 在键盘焦点与
// 指针悬停时都会设置该属性），不写带方括号的任意变体。
// 高度上限用 Radix 暴露的 --radix-dropdown-menu-content-available-height，
// 由浮层定位空间决定；内容超出时在菜单内部滚动，菜单不会顶出视口。
// 仓库禁止 Tailwind 任意值，这里写成内联 style 传 CSS 变量，不改 token、
// 也不引入新的工具类。调用方的 style 仍可覆盖这个默认上限。
const contentClasses =
  'kynthos-dropdown-menu k:z-overlay k:min-w-40 k:overflow-y-auto k:rounded-card k:border k:border-line k:bg-surface k:p-1 k:text-ink k:shadow-overlay';

const availableHeightStyle: React.CSSProperties = {
  maxHeight: 'var(--radix-dropdown-menu-content-available-height)',
};
const itemClasses =
  'k:flex k:cursor-default k:select-none k:items-center k:gap-2 k:rounded-chip k:px-2.5 k:py-1.5 k:text-sm k:text-ink k:outline-none k:data-highlighted:bg-hover k:data-highlighted:outline-2 k:data-highlighted:outline-solid k:data-highlighted:outline-offset-2 k:data-highlighted:outline-accent k:data-disabled:pointer-events-none k:data-disabled:opacity-50';
const labelClasses = 'k:px-2 k:py-1.5 k:text-xs k:text-ink-3';
const separatorClasses = 'k:-mx-1 k:my-1 k:h-px k:bg-line';

// Root 只提供上下文，不渲染 DOM；受控 props 沿用 Radix 命名（open / onOpenChange）。
function DropdownMenu(props: React.ComponentProps<typeof DropdownMenuPrimitive.Root>) {
  return <DropdownMenuPrimitive.Root {...props} />;
}

// 触发按钮默认是原生 button；消费方用 asChild + Button 合并样式。
// aria-haspopup / aria-expanded / aria-controls 与菜单的 aria-labelledby 由 Radix 内建关联。
function DropdownMenuTrigger(
  props: React.ComponentProps<typeof DropdownMenuPrimitive.Trigger>,
) {
  return <DropdownMenuPrimitive.Trigger data-slot="dropdown-menu-trigger" {...props} />;
}

function DropdownMenuContent({
  className,
  sideOffset = 6,
  collisionPadding = 8,
  style,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Content>) {
  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.Content
        className={cn(contentClasses, className)}
        data-slot="dropdown-menu-content"
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        style={{ ...availableHeightStyle, ...style }}
        {...props}
      />
    </DropdownMenuPrimitive.Portal>
  );
}

// disabled 用 Radix 的 data-disabled 与 aria-disabled；该行不触发 onSelect，
// 菜单保持打开，且被方向键、Home/End 与 typeahead 跳过。
// variant="danger" 把整行换成 danger 词汇，用于删除这类不可逆操作。
type DropdownMenuItemProps = React.ComponentProps<typeof DropdownMenuPrimitive.Item> & {
  variant?: 'default' | 'danger';
};

function DropdownMenuItem({ className, variant = 'default', ...props }: DropdownMenuItemProps) {
  return (
    <DropdownMenuPrimitive.Item
      className={cn(
        itemClasses,
        variant === 'danger' &&
          'k:text-danger-ink k:data-highlighted:bg-danger-tint k:data-highlighted:outline-danger-ink',
        className,
      )}
      data-slot="dropdown-menu-item"
      data-variant={variant === 'danger' ? 'danger' : undefined}
      {...props}
    />
  );
}

// 可勾选行与单选行：指示器是装饰性图标，选中状态由 Radix 的
// role="menuitemcheckbox" / role="menuitemradio" 与 aria-checked 表达。
const indicatorSlotClasses =
  'k:grid k:size-4 k:shrink-0 k:place-items-center k:text-accent';

function DropdownMenuCheckboxItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.CheckboxItem>) {
  return (
    <DropdownMenuPrimitive.CheckboxItem
      className={cn(itemClasses, className)}
      data-slot="dropdown-menu-checkbox-item"
      {...props}
    >
      <span aria-hidden="true" className={indicatorSlotClasses}>
        <DropdownMenuPrimitive.ItemIndicator>
          <Check className="k:size-3.5" strokeWidth={3} />
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </DropdownMenuPrimitive.CheckboxItem>
  );
}

function DropdownMenuRadioGroup(
  props: React.ComponentProps<typeof DropdownMenuPrimitive.RadioGroup>,
) {
  return <DropdownMenuPrimitive.RadioGroup data-slot="dropdown-menu-radio-group" {...props} />;
}

function DropdownMenuRadioItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.RadioItem>) {
  return (
    <DropdownMenuPrimitive.RadioItem
      className={cn(itemClasses, className)}
      data-slot="dropdown-menu-radio-item"
      {...props}
    >
      <span aria-hidden="true" className={indicatorSlotClasses}>
        <DropdownMenuPrimitive.ItemIndicator>
          <Circle className="k:size-2 k:fill-current" />
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </DropdownMenuPrimitive.RadioItem>
  );
}

// 行分组：传 label 时同时渲染组标题并把 Group 的 aria-labelledby 指过去，
// 读屏在进入组时会报出组名；不传 label 时与 Radix 的 Group 完全一致。
type DropdownMenuGroupProps = React.ComponentProps<typeof DropdownMenuPrimitive.Group> & {
  label?: React.ReactNode;
};

function DropdownMenuGroup({ label, children, ...props }: DropdownMenuGroupProps) {
  const baseId = useId();
  const labelId = `${baseId}-group-label`;
  return (
    <DropdownMenuPrimitive.Group
      aria-labelledby={label != null ? labelId : undefined}
      data-slot="dropdown-menu-group"
      {...props}
    >
      {label != null ? (
        <DropdownMenuPrimitive.Label
          id={labelId}
          className={labelClasses}
          data-slot="dropdown-menu-group-label"
        >
          {label}
        </DropdownMenuPrimitive.Label>
      ) : null}
      {children}
    </DropdownMenuPrimitive.Group>
  );
}

// 子菜单：SubTrigger 右侧的箭头是装饰；方向键右开、左关与 Esc 全部由 Radix 处理。
// Radix 的 shift 中间件只处理与弹出方向垂直的轴（crossAxis 关闭），子菜单翻到
// 左侧时不会水平推回视口；这里在落位后量一次位置，用 translate 把它整体移回
// 视口内，保证左右各留 collisionPadding（默认 8px）的边距。
function DropdownMenuSub(props: React.ComponentProps<typeof DropdownMenuPrimitive.Sub>) {
  return <DropdownMenuPrimitive.Sub data-slot="dropdown-menu-sub" {...props} />;
}

function DropdownMenuSubTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.SubTrigger>) {
  return (
    <DropdownMenuPrimitive.SubTrigger
      className={cn(itemClasses, 'k:data-highlighted:bg-hover', className)}
      data-slot="dropdown-menu-sub-trigger"
      {...props}
    >
      {children}
      <ChevronRight aria-hidden="true" className="k:ms-auto k:size-4 k:text-ink-3" />
    </DropdownMenuPrimitive.SubTrigger>
  );
}

function DropdownMenuSubContent({
  className,
  sideOffset = 4,
  collisionPadding = 8,
  style,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.SubContent>) {
  // 组件本身常驻在 React 树里，只有打开时 Radix 才挂载真实内容；用回调 ref
  // 把“内容已挂载”变成 effect 依赖，避免首次 effect 拿不到节点。
  const [contentElement, setContentElement] = useState<HTMLDivElement | null>(null);
  const shiftRef = useRef(0);
  const [shift, setShift] = useState(0);
  // 事件回调里读最新一帧渲染出的位移，避免测量与新状态错一拍。
  shiftRef.current = shift;
  const padding = typeof collisionPadding === 'number' ? collisionPadding : 8;

  const clampToViewport = useCallback(() => {
    const element = contentElement;
    if (element == null) return false;
    const wrapper = element.closest('[data-radix-popper-content-wrapper]');
    // Radix 落位前把内容放在 translate(0, -200%) 上量尺寸，此时量到的位置没有意义。
    if (wrapper instanceof HTMLElement && wrapper.style.transform.includes('-200%')) {
      return false;
    }
    // 用 Popper wrapper 的位置做基准：它是未平移的落位，不受我们自己的
    // translate 影响，重复测量也不会把位移叠加两次。
    const elementRect = element.getBoundingClientRect();
    const baseRect =
      wrapper instanceof HTMLElement ? wrapper.getBoundingClientRect() : elementRect;
    const baseLeft = baseRect.left;
    const baseRight = baseRect.right;
    const viewportWidth = document.documentElement.clientWidth;
    let next = 0;
    if (baseLeft < padding) {
      next = padding - baseLeft;
    } else if (baseRight > viewportWidth - padding) {
      next = viewportWidth - padding - baseRight;
    }
    if (next !== shiftRef.current) {
      shiftRef.current = next;
      setShift(next);
    }
    return true;
  }, [contentElement, padding]);

  useLayoutEffect(() => {
    const element = contentElement;
    if (element == null) return;
    // 落位发生在 Radix 自己的 layout effect 里，等到下一帧再量；若还没落位，
    // 再等一帧，最多重试 10 次。
    let frame = 0;
    let attempts = 0;
    const scheduleClamp = () => {
      if (attempts >= 10) return;
      attempts += 1;
      frame = window.requestAnimationFrame(() => {
        if (!clampToViewport()) scheduleClamp();
      });
    };
    scheduleClamp();
    const observer =
      typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => clampToViewport());
    observer?.observe(element);
    // 窗口尺寸变化时 Radix 会重新落位，等布局稳定一帧再量。
    const handleResize = () => {
      window.requestAnimationFrame(clampToViewport);
    };
    window.addEventListener('resize', handleResize);
    return () => {
      window.cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener('resize', handleResize);
    };
  }, [contentElement, clampToViewport]);

  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.SubContent
        ref={setContentElement}
        className={cn(contentClasses, className)}
        data-slot="dropdown-menu-sub-content"
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        style={{ ...availableHeightStyle, ...style, translate: `${shift}px 0` }}
        {...props}
      />
    </DropdownMenuPrimitive.Portal>
  );
}

function DropdownMenuLabel({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Label>) {
  return (
    <DropdownMenuPrimitive.Label
      className={cn(labelClasses, className)}
      data-slot="dropdown-menu-label"
      {...props}
    />
  );
}

function DropdownMenuSeparator({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Separator>) {
  return (
    <DropdownMenuPrimitive.Separator
      className={cn(separatorClasses, className)}
      data-slot="dropdown-menu-separator"
      {...props}
    />
  );
}

export {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
};
export type { DropdownMenuItemProps };
