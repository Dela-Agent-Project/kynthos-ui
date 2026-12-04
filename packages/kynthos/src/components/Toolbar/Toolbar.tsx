import * as React from 'react';
import { cn } from '../../lib/cn';

// 工具条：命名 toolbar + 起始/居中/末尾三段布局 + roving tabindex。
//
// 键盘（APG Toolbar）：
// - 整条工具条只有一个 Tab 停靠点：第一个可聚焦控件 tabIndex=0，其余 -1；
// - 横向用 Left/Right，纵向用 Up/Down 在控件间移动，Home/End 到首尾；
// - aria-disabled 的控件跳过；控件集合变化时用 MutationObserver 重新初始化。
//
// v1 未做（记录在 PARITY）：size 对子控件（Button/Input/Tabs）的自动尺寸级联
// （Kynthos 没有 SizeContext，控件自己决定尺寸，工具条只给 data-size 与最小高度）、
// 纵向布局下的 divider 语义重排、RTL 方向键镜像。

type ToolbarGap = 0 | 0.5 | 1 | 1.5 | 2 | 3 | 4 | 5 | 6 | 8 | 10;
type ToolbarSize = 'sm' | 'md' | 'lg';
type ToolbarOrientation = 'horizontal' | 'vertical';
type ToolbarVariant = 'transparent' | 'surface' | 'inset';
type ToolbarDivider = 'top' | 'bottom' | 'start' | 'end';

interface ToolbarProps extends Omit<React.ComponentProps<'div'>, 'children'> {
  /** 工具条的可访问名，必填。 */
  label: string;
  /** 起始区内容。 */
  startContent?: React.ReactNode;
  /** 居中区内容；放不下时与两侧一起换行。 */
  centerContent?: React.ReactNode;
  /** 末尾区内容。 */
  endContent?: React.ReactNode;
  /** 尺寸档，默认 md；只设置最小高度与 data-size，不强制子控件尺寸。 */
  size?: ToolbarSize;
  /** 槽内间距，默认 1。 */
  gap?: ToolbarGap;
  /** 键盘方向键方向，默认 horizontal。 */
  orientation?: ToolbarOrientation;
  /** 外观，默认 transparent。 */
  variant?: ToolbarVariant;
  /** 四周分隔线，数组可多选。 */
  dividers?: ToolbarDivider[];
}

const gapClasses: Record<ToolbarGap, string> = {
  0: 'k:gap-0',
  0.5: 'k:gap-0.5',
  1: 'k:gap-1',
  1.5: 'k:gap-1.5',
  2: 'k:gap-2',
  3: 'k:gap-3',
  4: 'k:gap-4',
  5: 'k:gap-5',
  6: 'k:gap-6',
  8: 'k:gap-8',
  10: 'k:gap-10',
};

const sizeClasses: Record<ToolbarSize, string> = {
  sm: 'k:min-h-control-sm',
  md: 'k:min-h-control-md',
  lg: 'k:min-h-control-lg',
};

const variantClasses: Record<ToolbarVariant, string> = {
  transparent: '',
  surface: 'k:rounded-card k:border k:border-line k:bg-surface k:px-3',
  inset: 'k:rounded-card k:bg-inset k:px-3',
};

const dividerClasses: Record<ToolbarDivider, string> = {
  top: 'k:border-t k:border-line',
  bottom: 'k:border-b k:border-line',
  start: 'k:border-s k:border-line',
  end: 'k:border-e k:border-line',
};

// 候选集合必须包含所有 tabindex="-1" 的元素：roving tabindex 会把非当前停靠点
// 写成 -1，若选择器把它们排除，方向键导航时成员会一个个从候选里消失，
// 再也回不去（`[tabindex]:not([tabindex="-1"])` 正是这个坑）。
function getFocusableElements(root: HTMLElement): HTMLElement[] {
  const selector =
    'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]';
  return Array.from(root.querySelectorAll<HTMLElement>(selector)).filter(
    (element) => element.getAttribute('aria-hidden') !== 'true',
  );
}

function Toolbar({
  label,
  startContent,
  centerContent,
  endContent,
  size = 'md',
  gap = 1,
  orientation = 'horizontal',
  variant = 'transparent',
  dividers,
  className,
  onKeyDown,
  ...props
}: ToolbarProps) {
  const rootRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const root = rootRef.current;
    if (root == null) return;

    const initialize = () => {
      const elements = getFocusableElements(root);
      const enabled = elements.filter((element) => element.getAttribute('aria-disabled') !== 'true');
      elements.forEach((element) => {
        element.tabIndex = element === enabled[0] ? 0 : -1;
      });
    };

    initialize();
    if (typeof MutationObserver === 'undefined') return;
    const observer = new MutationObserver(initialize);
    observer.observe(root, { attributeFilter: ['disabled', 'aria-disabled'], attributes: true, childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    const root = rootRef.current;
    if (root == null) return;
    const forward = orientation === 'horizontal' ? 'ArrowRight' : 'ArrowDown';
    const backward = orientation === 'horizontal' ? 'ArrowLeft' : 'ArrowUp';
    const isForward = event.key === forward;
    const isBackward = event.key === backward;
    const isEdge = event.key === 'Home' || event.key === 'End';
    if (!isForward && !isBackward && !isEdge) return;

    const elements = getFocusableElements(root).filter(
      (element) => element.getAttribute('aria-disabled') !== 'true',
    );
    if (elements.length === 0) return;
    const activeIndex = elements.indexOf(document.activeElement as HTMLElement);
    const current = activeIndex >= 0 ? activeIndex : 0;
    let next = current;
    if (isForward) next = Math.min(current + 1, elements.length - 1);
    else if (isBackward) next = Math.max(current - 1, 0);
    else if (event.key === 'Home') next = 0;
    else next = elements.length - 1;

    event.preventDefault();
    elements.forEach((element, index) => {
      element.tabIndex = index === next ? 0 : -1;
    });
    elements[next]?.focus();
  };

  return (
    <div
      aria-label={label}
      aria-orientation={orientation === 'vertical' ? 'vertical' : undefined}
      className={cn(
        'kynthos-toolbar k:flex k:items-center',
        orientation === 'vertical'
          ? // 纵向工具条是窄轨：宽度贴内容，容器更窄时占满一行；且不参与外层
            // flex 压缩，否则 min-w-0 会把它压到几十像素、按钮横穿到旁边文字上。
            'k:w-fit k:min-w-fit k:shrink-0 k:flex-col k:items-stretch'
          : 'k:min-w-0 k:flex-row k:flex-wrap',
        sizeClasses[size],
        gapClasses[gap],
        variantClasses[variant],
        dividers?.map((divider) => dividerClasses[divider]),
        className,
      )}
      data-slot="toolbar"
      data-orientation={orientation}
      data-size={size}
      data-variant={variant}
      onKeyDown={handleKeyDown}
      ref={rootRef}
      role="toolbar"
      {...props}
    >
      {startContent != null ? (
        <div
          className={cn(
            'k:flex k:min-w-0',
            orientation === 'vertical' ? 'k:flex-col k:items-stretch' : 'k:flex-row k:items-center',
            gapClasses[gap],
          )}
          data-slot="toolbar-start"
        >
          {startContent}
        </div>
      ) : null}
      {centerContent != null ? (
        <div
          className={cn(
            'k:flex k:min-w-0 k:flex-1',
            orientation === 'vertical'
              ? 'k:flex-col k:items-stretch'
              : 'k:flex-row k:items-center k:justify-center',
            gapClasses[gap],
          )}
          data-slot="toolbar-center"
        >
          {centerContent}
        </div>
      ) : null}
      {endContent != null ? (
        <div
          className={cn(
            'k:flex k:min-w-0',
            orientation === 'vertical'
              ? 'k:flex-col k:items-stretch'
              : 'k:ms-auto k:flex-row k:items-center',
            gapClasses[gap],
          )}
          data-slot="toolbar-end"
        >
          {endContent}
        </div>
      ) : null}
    </div>
  );
}

export { Toolbar };
export type { ToolbarDivider, ToolbarGap, ToolbarOrientation, ToolbarProps, ToolbarSize, ToolbarVariant };
