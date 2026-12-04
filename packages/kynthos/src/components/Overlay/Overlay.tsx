import * as React from 'react';
import { cn } from '../../lib/cn';

// 媒体/卡片覆盖层（不是模态遮罩）：在受限表面上叠加动作或说明，
// 可选 scrim 与显隐触发。
//
// 显隐完全由 CSS 承担：层始终渲染、默认透明且 pointer-events-none，
// hover / focus-within 时显示。这样隐藏状态下的动作仍能被 Tab 到达，
// 聚焦即显示（与 astryx 的键盘承诺一致），也不需要 JS 监听。
// 受控（isOpen）时没有 CSS 触发可用，关闭态必须彻底退出可交互树：
// 层上同时写 inert 与 aria-hidden，按钮不再能被 Tab 聚焦、读屏也不会读到。
//
// v1 未做（记入 PARITY）：触屏点按切换（astryx 的 click/mouseup 协议）、
// 从子元素读取圆角、bottom/top scrim 的渐变过渡、useOverlay 的容器 hook。

type OverlayScrim = 'dark' | 'light' | false;
type OverlayPosition = 'fill' | 'bottom' | 'top';
type OverlayAlign = 'start' | 'center' | 'end';
type OverlayShowOn = 'hover' | 'always' | 'focus' | 'hover-or-focus';

interface OverlayProps extends Omit<React.ComponentProps<'div'>, 'children' | 'content'> {
  /** 底座内容（图片、视频、卡片等）。 */
  children?: React.ReactNode;
  /** 覆盖层内容。 */
  content: React.ReactNode;
  /** 显隐触发，默认 always。hover 也会在键盘聚焦时显示。 */
  showOn?: OverlayShowOn;
  /** 受控显隐；提供后优先于 showOn。 */
  isOpen?: boolean;
  /** scrim 模式，默认 dark；false 表示不画背景。 */
  scrim?: OverlayScrim;
  /** 覆盖层在表面内的位置，默认 fill。 */
  position?: OverlayPosition;
  /** 覆盖内容的对齐方式，默认 end。 */
  align?: OverlayAlign;
}

const alignClasses: Record<OverlayAlign, string> = {
  start: 'k:items-start k:justify-start',
  center: 'k:items-center k:justify-center',
  end: 'k:items-end k:justify-end',
};

const positionClasses: Record<OverlayPosition, string> = {
  fill: 'k:inset-0',
  bottom: 'k:inset-x-0 k:bottom-0',
  top: 'k:inset-x-0 k:top-0',
};

// 媒体上的文字必须对任意亮度的底图都可读：黑色 65% 叠在白底上仍有约 7:1，
// 比页面模态遮罩（--kynthos-scrim，亮色 30%）更重，所以不复用那个 token。
const scrimClasses: Record<'dark' | 'light', string> = {
  dark: 'k:bg-media/65 k:text-on-media',
  light: 'k:bg-surface/75 k:text-ink',
};

function Overlay({
  children,
  content,
  showOn = 'always',
  isOpen,
  scrim = 'dark',
  position = 'fill',
  align = 'end',
  className,
  ...props
}: OverlayProps) {
  const controlled = isOpen !== undefined;
  const forcedOpen = isOpen === true;
  const revealOnHover = !controlled && (showOn === 'hover' || showOn === 'hover-or-focus');
  const revealOnFocus = !controlled && (showOn === 'focus' || showOn === 'hover' || showOn === 'hover-or-focus');
  const alwaysVisible = !controlled && showOn === 'always';
  const visible = alwaysVisible || forcedOpen;
  // 受控且关闭时没有任何 CSS 触发能把它显示出来：只靠 opacity-0 与
  // pointer-events-none 的话，层里的按钮仍然能被 Tab 聚焦，读屏也会读到
  // 看不见的操作。这一支必须整体退出可交互与可访问树（inert + aria-hidden）。
  const isInert = controlled && !forcedOpen;

  return (
    <div
      className={cn('kynthos-overlay k:group k:relative k:isolate k:overflow-hidden', className)}
      data-align={align}
      data-position={position}
      data-scrim={scrim === false ? 'none' : scrim}
      data-slot="overlay"
      data-show-on={showOn}
      {...props}
    >
      {children}
      <div
        aria-hidden={isInert || undefined}
        inert={isInert}
        className={cn(
          'k:absolute k:z-overlay k:flex k:p-3 k:transition-opacity k:duration-base k:ease-out-strong k:motion-reduce:transition-none',
          positionClasses[position],
          alignClasses[align],
          scrim === false ? '' : scrimClasses[scrim],
          visible
            ? 'k:opacity-100'
            : cn(
                'k:opacity-0 k:pointer-events-none',
                revealOnHover && 'k:group-hover:pointer-events-auto k:group-hover:opacity-100',
                revealOnFocus && 'k:group-focus-within:pointer-events-auto k:group-focus-within:opacity-100',
              ),
        )}
        data-slot="overlay-layer"
        data-visible={visible || undefined}
      >
        {content}
      </div>
    </div>
  );
}

Overlay.displayName = 'Overlay';

export { Overlay };
export type { OverlayAlign, OverlayPosition, OverlayProps, OverlayScrim, OverlayShowOn };
