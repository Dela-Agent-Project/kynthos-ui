import * as React from 'react';
import { cn } from '../../lib/cn';

// 连接式按钮组：共享边框、圆角只留在外缘，横向/纵向排列。
//
// 键盘（APG roving tabindex）：
// - 整组只有一个 Tab 停靠点；方向键沿排列方向移动（两端循环），
//   Home/End 到首尾，禁用的成员被跳过；成员集合变化时用
//   MutationObserver 重新初始化。
// - 点击任意成员后，它成为新的 Tab 停靠点。
//
// isDisabled：不克隆子按钮，改为在捕获阶段拦截 click 让动作不执行，
// 同时写 aria-disabled 与 data-disabled；成员仍可聚焦，整组仍是一个
// Tab 停靠点（与 astryx 的可发现性一致）。
//
// v1 未做（记入 PARITY）：size 向子按钮的自动尺寸级联（Kynthos 没有
// SizeContext，size 只写 data-size）、触屏按压跟手高亮、RTL 方向键镜像。

type ButtonGroupOrientation = 'horizontal' | 'vertical';
type ButtonGroupSize = 'sm' | 'md' | 'lg';
type ButtonGroupElevation = 'none' | 'low' | 'med' | 'high';

interface ButtonGroupProps extends Omit<React.ComponentProps<'div'>, 'children'> {
  /** 按钮组的可访问名，必填。 */
  label: string;
  /** 组内按钮，通常是 Button 或仅图标按钮。 */
  children: React.ReactNode;
  /** 排列方向，默认 horizontal。 */
  orientation?: ButtonGroupOrientation;
  /** 组内按钮的默认尺寸意图，默认 md；只写 data-size，不强制子按钮。 */
  size?: ButtonGroupSize;
  /** 是否禁用整组。 */
  isDisabled?: boolean;
  /** 整组静止阴影，默认 none。 */
  elevation?: ButtonGroupElevation;
}

const elevationClasses: Record<ButtonGroupElevation, string> = {
  none: '',
  low: 'k:shadow-btn',
  med: 'k:shadow-card',
  high: 'k:shadow-raised',
};

const MEMBER_SELECTOR = 'button, a[href], [tabindex]';

function getMembers(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(MEMBER_SELECTOR)).filter(
    (element) =>
      element.getAttribute('aria-hidden') !== 'true' &&
      !element.hasAttribute('disabled') &&
      element.getAttribute('aria-disabled') !== 'true',
  );
}

function ButtonGroup({
  label,
  children,
  orientation = 'horizontal',
  size = 'md',
  isDisabled = false,
  elevation = 'none',
  className,
  onClickCapture,
  onKeyDown,
  onFocus,
  ...props
}: ButtonGroupProps) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const horizontal = orientation === 'horizontal';

  const initialize = React.useCallback(() => {
    const root = rootRef.current;
    if (root == null) return;
    const members = getMembers(root);
    // 保留当前停靠点（如果仍在成员里），否则用第一个可用成员。
    const current = members.find((element) => element.tabIndex === 0);
    const stop = current ?? members[0];
    for (const element of Array.from(root.querySelectorAll<HTMLElement>(MEMBER_SELECTOR))) {
      const next = element === stop ? 0 : -1;
      // 只有真正变化才写属性：setAttribute 即使值相同也会触发 MutationObserver，
      // 无条件赋值会让 observer 自我触发成死循环。比较属性而不是 tabIndex
      // 属性值，原生 button 的默认 tabIndex 是 0，要显式写出来才能覆盖。
      if (element.getAttribute('tabindex') !== String(next)) {
        element.setAttribute('tabindex', String(next));
      }
    }
  }, []);

  React.useEffect(() => {
    initialize();
    const root = rootRef.current;
    if (root == null || typeof MutationObserver === 'undefined') return;
    const observer = new MutationObserver(initialize);
    observer.observe(root, {
      attributeFilter: ['disabled', 'aria-disabled', 'href'],
      attributes: true,
      childList: true,
      subtree: true,
    });
    return () => observer.disconnect();
  }, [initialize]);

  const moveTo = (target: HTMLElement) => {
    const root = rootRef.current;
    if (root == null) return;
    for (const element of Array.from(root.querySelectorAll<HTMLElement>(MEMBER_SELECTOR))) {
      const next = element === target ? 0 : -1;
      if (element.getAttribute('tabindex') !== String(next)) {
        element.setAttribute('tabindex', String(next));
      }
    }
    target.focus();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    const root = rootRef.current;
    if (root == null) return;
    const forward = horizontal ? 'ArrowRight' : 'ArrowDown';
    const backward = horizontal ? 'ArrowLeft' : 'ArrowUp';
    const isForward = event.key === forward;
    const isBackward = event.key === backward;
    const isEdge = event.key === 'Home' || event.key === 'End';
    if (!isForward && !isBackward && !isEdge) return;

    const members = getMembers(root);
    if (members.length === 0) return;
    const activeIndex = members.indexOf(document.activeElement as HTMLElement);
    const current = activeIndex >= 0 ? activeIndex : 0;
    let next = current;
    if (isForward) next = (current + 1) % members.length;
    else if (isBackward) next = (current - 1 + members.length) % members.length;
    else if (event.key === 'Home') next = 0;
    else next = members.length - 1;

    event.preventDefault();
    const target = members[next];
    if (target != null) moveTo(target);
  };

  const handleFocus = (event: React.FocusEvent<HTMLDivElement>) => {
    onFocus?.(event);
    const root = rootRef.current;
    if (root == null) return;
    const target = event.target as HTMLElement;
    if (target === root) return;
    const members = getMembers(root);
    if (members.includes(target)) moveTo(target);
  };

  return (
    <div
      aria-disabled={isDisabled || undefined}
      aria-label={label}
      className={cn(
        'kynthos-button-group k:inline-flex k:isolate',
        horizontal ? 'k:flex-row' : 'k:flex-col',
        elevationClasses[elevation],
        // 连接式外观：清除每个成员的圆角，只给首尾外缘恢复；
        // 从第二个成员起用负外边距吃掉双边框。
        'k:*:rounded-none',
        horizontal
          ? 'k:*:first:rounded-s-control k:*:last:rounded-e-control k:*:not-first:-ms-px'
          : 'k:*:first:rounded-t-control k:*:last:rounded-b-control k:*:not-first:-mt-px',
        isDisabled && 'k:opacity-60',
        className,
      )}
      data-disabled={isDisabled || undefined}
      data-elevation={elevation}
      data-orientation={orientation}
      data-size={size}
      data-slot="button-group"
      onClickCapture={(event) => {
        onClickCapture?.(event);
        if (isDisabled) {
          event.preventDefault();
          event.stopPropagation();
        }
      }}
      onFocus={handleFocus}
      onKeyDown={handleKeyDown}
      ref={rootRef}
      role="group"
      {...props}
    >
      {children}
    </div>
  );
}

ButtonGroup.displayName = 'ButtonGroup';

export { ButtonGroup };
export type { ButtonGroupElevation, ButtonGroupOrientation, ButtonGroupProps, ButtonGroupSize };
