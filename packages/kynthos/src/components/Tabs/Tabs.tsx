import { createContext, useContext, useEffect, useId, useRef } from 'react';
import type * as React from 'react';
import { cn } from '../../lib/cn';

// 标签条：WAI-ARIA Tabs 模式（role="tablist" / role="tab" / aria-selected）。
// 方向键按 APG 自动激活：移动焦点同时选中（与 Radix Tabs 一致），Home/End 到
// 首尾，两端循环。禁用标签在键盘顺序与方向键里都被跳过。
//
// 与 astryx TabList 的差异（v1）：不做安全导航（href 只渲染成 <a role="tab">，
// 是否阻止默认跳转由调用方决定）、不做溢出的 TabMenu 折叠菜单、不做
// isFullBleed 与滚动边缘渐隐、不做 RTL 方向键镜像。溢出用横向滚动 +
// 选中项滚入视野处理。

type TabsSize = 'sm' | 'md' | 'lg';
type TabsLayout = 'hug' | 'fill';

interface TabsContextValue {
  value: string;
  onValueChange: (value: string) => void;
  size: TabsSize;
  layout: TabsLayout;
}

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabsContext(component: string): TabsContextValue {
  const context = useContext(TabsContext);
  if (context == null) {
    throw new Error(`${component} 必须放在 <Tabs> 内部（Kynthos Tabs）。`);
  }
  return context;
}

type TabsProps = {
  /** 当前选中的标签值（受控）。 */
  value: string;
  /** 选中变化回调；方向键自动激活也会调用。 */
  onValueChange: (value: string) => void;
  /** 标签高度与字号，默认 md。 */
  size?: TabsSize;
  /** hug：标签按内容宽度；fill：标签等分撑满容器。 */
  layout?: TabsLayout;
  /** 在标签条下方画一条分隔线，选中标签的指示条压在线上。 */
  hasDivider?: boolean;
  /** 标签条的可访问名（role="tablist" 需要它）。 */
  'aria-label'?: string;
  'aria-labelledby'?: string;
  className?: string;
  children: React.ReactNode;
};

const stripSizeClasses: Record<TabsSize, string> = {
  sm: 'k:gap-0.5',
  md: 'k:gap-0.5',
  lg: 'k:gap-1',
};

function Tabs({
  value,
  onValueChange,
  size = 'md',
  layout = 'hug',
  hasDivider = false,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  className,
  children,
}: TabsProps) {
  const stripRef = useRef<HTMLDivElement>(null);

  // 选中项滚回视野：横向滚动的标签条在受控值变化后仍要能看到当前标签。
  // 只滚标签条自身——scrollIntoView 会连带把整页滚到标签条位置，挂在页面下方
  // 的 Tabs 一挂载就把页面拽走。scrollLeft 的增减与书写方向无关，RTL 同样成立。
  useEffect(() => {
    const strip = stripRef.current;
    if (!strip) return;
    const selected = strip.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
    if (!selected) return;
    const stripRect = strip.getBoundingClientRect();
    const rect = selected.getBoundingClientRect();
    if (rect.left < stripRect.left) {
      strip.scrollLeft -= stripRect.left - rect.left + 8;
    } else if (rect.right > stripRect.right) {
      strip.scrollLeft += rect.right - stripRect.right + 8;
    }
  }, [value]);

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const isForward = event.key === 'ArrowRight';
    const isBackward = event.key === 'ArrowLeft';
    if (!isForward && !isBackward && event.key !== 'Home' && event.key !== 'End') return;
    const strip = stripRef.current;
    if (!strip) return;
    // 方向键只在可用的标签之间移动：禁用项与作为填充的其他节点都跳过。
    const tabs = Array.from(strip.querySelectorAll<HTMLElement>('[role="tab"]')).filter(
      (tab) => !tab.hasAttribute('disabled') && tab.getAttribute('aria-disabled') !== 'true',
    );
    if (tabs.length === 0) return;
    const current = tabs.indexOf(document.activeElement as HTMLElement);
    let nextIndex: number;
    if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = tabs.length - 1;
    } else if (current === -1) {
      nextIndex = isForward ? 0 : tabs.length - 1;
    } else {
      nextIndex = (current + (isForward ? 1 : -1) + tabs.length) % tabs.length;
    }
    const next = tabs[nextIndex];
    if (!next) return;
    event.preventDefault();
    next.focus();
    // 自动激活：焦点到达即选中（APG 的 automatic activation）。
    const nextValue = next.dataset.value;
    if (nextValue != null && nextValue !== value) onValueChange(nextValue);
  }

  return (
    <TabsContext.Provider value={{ value, onValueChange, size, layout }}>
      <div
        ref={stripRef}
        role="tablist"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-orientation="horizontal"
        data-slot="tabs"
        data-size={size}
        data-layout={layout}
        onKeyDown={handleKeyDown}
        className={cn(
          'kynthos-tabs k:flex k:w-full k:min-w-0 k:items-end',
          hasDivider ? 'k:border-b k:border-line' : undefined,
          layout === 'fill' ? 'k:flex-nowrap' : 'k:overflow-x-auto',
          stripSizeClasses[size],
          className,
        )}
      >
        {children}
      </div>
    </TabsContext.Provider>
  );
}

type TabProps = {
  /** 唯一值，与 Tabs 的 value 匹配。 */
  value: string;
  /** 标签文字；isLabelHidden 时作为 aria-label。 */
  label: string;
  /** 视觉隐藏标签，只显示图标与 endContent。 */
  isLabelHidden?: boolean;
  /** 未选中时显示的图标（装饰性）。 */
  icon?: React.ReactNode;
  /** 选中时显示的图标；缺省回退到 icon。 */
  selectedIcon?: React.ReactNode;
  /** 标签之后的非交互内容，如计数或状态点。 */
  endContent?: React.ReactNode;
  /** 用链接渲染标签；href 提供时渲染 <a role="tab">。 */
  href?: string;
  /** 该标签控制的 panel id，写入 aria-controls。 */
  panelId?: string;
  isDisabled?: boolean;
  /** 标签按钮的 id；不传时由所在 Tabs 自动生成。 */
  id?: string;
  className?: string;
  onClick?: React.MouseEventHandler<HTMLElement>;
};

const tabSizeClasses: Record<TabsSize, string> = {
  sm: 'k:h-control-sm k:px-2.5 k:text-xs',
  md: 'k:h-control-md k:px-3 k:text-sm',
  lg: 'k:h-control-lg k:px-4 k:text-sm',
};

function Tab({
  value,
  label,
  isLabelHidden = false,
  icon,
  selectedIcon,
  endContent,
  href,
  panelId,
  isDisabled = false,
  id,
  className,
  onClick,
}: TabProps) {
  const tabs = useTabsContext('Tab');
  const baseId = useId();
  const tabId = id ?? `${baseId}-tab`;
  const isSelected = tabs.value === value;
  const sharedProps = {
    id: tabId,
    role: 'tab' as const,
    'aria-selected': isSelected,
    'aria-controls': panelId,
    'aria-label': isLabelHidden ? label : undefined,
    'aria-disabled': isDisabled || undefined,
    tabIndex: isSelected && !isDisabled ? 0 : -1,
    'data-slot': 'tab',
    'data-value': value,
    'data-selected': isSelected || undefined,
    'data-disabled': isDisabled || undefined,
    className: cn(
      'kynthos-tab k:relative k:inline-flex k:min-w-0 k:shrink-0 k:items-center k:justify-center k:gap-1.5 k:rounded-chip k:font-medium k:whitespace-nowrap k:outline-none k:transition-colors k:duration-fast k:ease-out-strong k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:-outline-offset-2 k:focus-visible:outline-accent k:motion-reduce:transition-none',
      tabs.layout === 'fill' ? 'k:flex-1 k:basis-0' : undefined,
      tabSizeClasses[tabs.size],
      isSelected
        ? 'k:bg-hover k:text-ink'
        : 'k:text-ink-3 k:hover:bg-hover k:hover:text-ink',
      isDisabled ? 'k:cursor-not-allowed k:opacity-50 k:hover:bg-transparent k:hover:text-ink-3' : undefined,
      className,
    ),
    onClick: (event: React.MouseEvent<HTMLElement>) => {
      onClick?.(event);
      // 链接标签：默认不阻止导航；选中状态在点击时同步报告。
      if (!isDisabled && tabs.value !== value) tabs.onValueChange(value);
    },
  };

  const content = (
    <>
      {icon != null || selectedIcon != null ? (
        <span aria-hidden="true" className="k:inline-flex k:shrink-0 k:items-center">
          {isSelected ? (selectedIcon ?? icon) : icon}
        </span>
      ) : null}
      <span className={cn(isLabelHidden ? 'k:sr-only' : 'k:truncate')}>{label}</span>
      {endContent != null ? (
        <span aria-hidden="true" className="k:inline-flex k:shrink-0 k:items-center">
          {endContent}
        </span>
      ) : null}
      {isSelected ? (
        <span
          aria-hidden="true"
          data-slot="tab-indicator"
          className="kynthos-tab-indicator k:pointer-events-none k:absolute k:inset-x-1 k:-bottom-px k:h-0.5 k:rounded-full k:bg-accent"
        />
      ) : null}
    </>
  );

  if (href != null) {
    return (
      <a
        {...sharedProps}
        href={href}
        onClick={(event) => {
          if (isDisabled) {
            event.preventDefault();
            return;
          }
          sharedProps.onClick(event);
        }}
      >
        {content}
      </a>
    );
  }

  return (
    <button {...sharedProps} type="button" disabled={isDisabled}>
      {content}
    </button>
  );
}

export { Tab, Tabs };
export type { TabProps, TabsLayout, TabsProps, TabsSize };
