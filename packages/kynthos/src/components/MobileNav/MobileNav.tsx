import { X } from 'lucide-react';
import type * as React from 'react';
import { cn } from '../../lib/cn';
import { Drawer, DrawerClose, DrawerContent } from '../Drawer/Drawer';

// 移动端导航抽屉（MobileNav）：把侧边导航（SideNav）放进模态抽屉里，
// 用 header + 关闭按钮 + 可滚动内容三区承载。断点判断留给调用方或 AppShell：
// 本组件是受控的，不监听视口宽度，也不自己渲染开关按钮。
//
// 行为继承 Drawer（Radix Dialog）：焦点陷阱、Esc/遮罩关闭、关闭后回焦、
// 背景滚动锁定。header 固定，只有内容区滚动，导航列表再长也不会带走关闭按钮。
//
// v1 未做（记录在 PARITY）：与 AppShell 的断点联动、自动选择的滑入边、
// 打开/关闭开关按钮（MobileNavToggle）、下滑手势收起。

// 关闭按钮的统一规格（全库唯一一套）：40×40 命中区、control 圆角、
// size-4 的 X 图标、默认可访问名 "Close"（可用 closeLabel 覆盖）。
// 组件之间不互相 import 视觉常量，所以这段类名在每个浮层组件里各存一份。
const closeButtonClasses =
  'k:inline-flex k:size-control-lg k:shrink-0 k:items-center k:justify-center k:rounded-control k:bg-surface k:text-ink-2 k:transition k:duration-base k:ease-out-strong k:hover:bg-hover k:hover:text-ink k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:motion-reduce:transition-none';

type MobileNavProps = {
  /** 是否打开；受控，必须与 onOpenChange 配对。 */
  open: boolean;
  /** 打开状态变化回调（关闭按钮、Escape、遮罩点击都会报告）。 */
  onOpenChange: (open: boolean) => void;
  /** 抽屉内容，通常是 SideNav。 */
  children: React.ReactNode;
  /** 头部内容：字符串渲染为标题，其他节点原样渲染。 */
  header?: React.ReactNode;
  /** 宽度（像素），默认 320；窄屏下由 Drawer 保留页面露出。 */
  width?: number;
  /** 从哪一边滑入，默认 start（LTR 左侧，与侧边导航同侧）。 */
  side?: 'start' | 'end';
  /** 对话框的可访问名；缺省用字符串 header，再缺省 "Navigation"。 */
  label?: string;
  /** 关闭按钮的可访问名，默认 "Close"（与全库关闭按钮同一规格）。 */
  closeLabel?: string;
  className?: string;
} & Omit<
  React.ComponentProps<typeof DrawerContent>,
  'children' | 'className' | 'side' | 'width' | 'padding' | 'hasCloseButton' | 'closeLabel' | 'hasScrollRegion'
>;

function MobileNav({
  open,
  onOpenChange,
  children,
  header,
  width = 320,
  side = 'start',
  label,
  closeLabel = 'Close',
  className,
  ...contentProps
}: MobileNavProps) {
  const resolvedLabel = label ?? (typeof header === 'string' ? header : 'Navigation');

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent
        {...contentProps}
        aria-label={resolvedLabel}
        className={className}
        hasCloseButton={false}
        // 滚动只保留 MobileNav 自己的 mobile-nav-content 一层；再让 Drawer
        // 包一层会出现两个嵌套滚动容器，滚动手势与滚动条位置都会打架。
        hasScrollRegion={false}
        padding="none"
        side={side}
        width={width}
      >
        <div
          className="kynthos-mobile-nav k:flex k:h-full k:min-h-0 k:flex-col"
          data-slot="mobile-nav"
        >
          <div
            className="kynthos-mobile-nav-header k:flex k:shrink-0 k:items-center k:gap-2 k:border-b k:border-line k:px-4 k:py-3"
            data-slot="mobile-nav-header"
          >
            <div className="k:min-w-0 k:flex-1 k:text-sm k:font-semibold k:text-ink">
              {header}
            </div>
            <DrawerClose
              aria-label={closeLabel}
              className={cn('kynthos-mobile-nav-close', closeButtonClasses)}
            >
              <X className="k:size-4" aria-hidden="true" />
            </DrawerClose>
          </div>
          <div
            className={cn('k:min-h-0 k:flex-1 k:overflow-y-auto')}
            data-slot="mobile-nav-content"
          >
            {children}
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
}

export { MobileNav };
export type { MobileNavProps };
