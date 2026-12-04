import * as React from 'react';
import { cn } from '../../lib/cn';

// 应用骨架的五槽布局：header / start / content（children 别名）/ end / footer。
//
// - height="fill"：根撑满父容器高度（h-full + min-h-0），内容区可独立滚动；
// - height="auto"：随内容增长，不强制高度；
// - contentWidth：内容区最大宽度并居中；
// - padding：内容区内边距（0–10）；defaultHasDividers 在槽之间画 border-line。
//
// 子组件 LayoutHeader / LayoutContent / LayoutFooter / LayoutPanel 供手动组合；
// 通过 Layout 的槽位使用时，槽容器会统一加上 data-slot 与分隔线。
//
// v1 未做（记录在 PARITY）：Layout 的 padding/divider context 级联、嵌套 Layout
// 的独立 padding、可拖拽的 Panel 宽度与粘性槽位。

type LayoutHeight = 'fill' | 'auto';
type LayoutPadding = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
type LayoutSize = number | string;

interface LayoutProps extends Omit<React.ComponentProps<'div'>, 'children' | 'content'> {
  /** 顶部槽。 */
  header?: React.ReactNode;
  /** 起始侧栏槽（LTR 左侧）。 */
  start?: React.ReactNode;
  /** 主内容；children 是它的别名。 */
  content?: React.ReactNode;
  /** 末尾侧栏槽（LTR 右侧）。 */
  end?: React.ReactNode;
  /** 底部槽。 */
  footer?: React.ReactNode;
  /** fill 撑满父容器，auto 随内容增长，默认 fill。 */
  height?: LayoutHeight;
  /** 内容最大宽度，数字按像素；提供时居中。 */
  contentWidth?: LayoutSize;
  /** 内容区内边距，默认 0。 */
  padding?: LayoutPadding;
  /** 槽之间画分隔线，默认 false。 */
  defaultHasDividers?: boolean;
  children?: React.ReactNode;
}

const paddingClasses: Record<LayoutPadding, string> = {
  0: 'k:p-0',
  1: 'k:p-1',
  2: 'k:p-2',
  3: 'k:p-3',
  4: 'k:p-4',
  5: 'k:p-5',
  6: 'k:p-6',
  7: 'k:p-7',
  8: 'k:p-8',
  9: 'k:p-9',
  10: 'k:p-10',
};

function toLength(value: LayoutSize | undefined): string | undefined {
  if (value === undefined) return undefined;
  return typeof value === 'number' ? `${value}px` : value;
}

function Layout({
  header,
  start,
  content,
  end,
  footer,
  height = 'fill',
  contentWidth,
  padding = 0,
  defaultHasDividers = false,
  children,
  className,
  ...props
}: LayoutProps) {
  const body = content ?? children;
  return (
    <div
      className={cn(
        'kynthos-layout k:flex k:min-w-0 k:flex-col',
        height === 'fill' && 'k:h-full k:min-h-0',
        className,
      )}
      data-height={height}
      data-slot="layout"
      {...props}
    >
      {header != null ? (
        <div
          className={cn('k:shrink-0', defaultHasDividers && 'k:border-b k:border-line')}
          data-slot="layout-header"
        >
          {header}
        </div>
      ) : null}
      <div className="k:flex k:min-h-0 k:min-w-0 k:flex-1">
        {start != null ? (
          <div
            className={cn('k:shrink-0', defaultHasDividers && 'k:border-e k:border-line')}
            data-slot="layout-start"
          >
            {start}
          </div>
        ) : null}
        <div className={cn('k:min-w-0 k:flex-1', paddingClasses[padding])} data-slot="layout-content">
          <div
            className={cn('k:min-w-0', contentWidth != null && 'k:w-full k:mx-auto')}
            style={{ maxWidth: toLength(contentWidth) }}
          >
            {body}
          </div>
        </div>
        {end != null ? (
          <div
            className={cn('k:shrink-0', defaultHasDividers && 'k:border-s k:border-line')}
            data-slot="layout-end"
          >
            {end}
          </div>
        ) : null}
      </div>
      {footer != null ? (
        <div
          className={cn('k:shrink-0', defaultHasDividers && 'k:border-t k:border-line')}
          data-slot="layout-footer"
        >
          {footer}
        </div>
      ) : null}
    </div>
  );
}

function LayoutHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return <div className={cn('kynthos-layout-header k:shrink-0', className)} data-slot="layout-header" {...props} />;
}

function LayoutContent({ className, ...props }: React.ComponentProps<'div'>) {
  return <div className={cn('kynthos-layout-content k:min-w-0 k:flex-1', className)} data-slot="layout-content" {...props} />;
}

function LayoutFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return <div className={cn('kynthos-layout-footer k:shrink-0', className)} data-slot="layout-footer" {...props} />;
}

function LayoutPanel({ className, ...props }: React.ComponentProps<'div'>) {
  return <div className={cn('kynthos-layout-panel k:min-w-0', className)} data-slot="layout-panel" {...props} />;
}

export { Layout, LayoutContent, LayoutFooter, LayoutHeader, LayoutPanel };
export type { LayoutHeight, LayoutPadding, LayoutProps, LayoutSize };
