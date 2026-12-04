import type { LucideIcon } from 'lucide-react';
import * as React from 'react';
import { cn } from '../../lib/cn';

// 空态不是错误态：失败信息用 Alert / ErrorText，加载中用 Skeleton。
//
// 语义（W4 批 B 变化）：
// - title 默认渲染为 <h3>，不再是无语义的 <p>。页面大纲会因此变化，
//   调用方用 headingLevel 选择合适层级；视觉字号不随标签变。
// - actions 是操作组（通常放 Button），保留旧 action 单槽位兼容；
//   两者同时给时 actions 优先。
// - icon 接受 LucideIcon 或任意 ReactNode。组件按 aria-hidden 渲染；
//   任意节点会包在 aria-hidden 的 span 里，调用方不必再处理。
// - isCompact 收紧间距与图标尺寸，用于表格/卡片内部。
// 稳定类名与 data-slot 是主题覆盖钩子（AGENTS.md 第 5 节）。

type EmptyStateProps = Omit<React.ComponentProps<'div'>, 'title'> & {
  /** 装饰性图标：lucide 图标或任意节点，统一 aria-hidden。 */
  icon?: LucideIcon | React.ReactNode;
  /** 主文案，必填。渲染为 headingLevel 指定的标题标签。 */
  title: React.ReactNode;
  /** 标题层级 1–6，默认 3；只改标签，不改视觉字号。 */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  /** 补充说明，可选。省略时不渲染段落，也不留下空隙。 */
  description?: React.ReactNode;
  /** 操作组。通常放 Button；按钮必须有可访问名。 */
  actions?: React.ReactNode;
  /** 单个操作槽位，保留兼容；与 actions 同时给时忽略。 */
  action?: React.ReactNode;
  /** 紧凑间距，适合表格或卡片内部。 */
  isCompact?: boolean;
};

function isEmptyIconNode(icon: LucideIcon | React.ReactNode): icon is React.ReactNode {
  return React.isValidElement(icon) || typeof icon === 'string' || typeof icon === 'number';
}

function EmptyState({
  icon,
  title,
  headingLevel = 3,
  description,
  actions,
  action,
  isCompact = false,
  className,
  ...props
}: EmptyStateProps) {
  const Heading = `h${headingLevel}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  const iconClasses = isCompact ? 'k:size-6 k:text-ink-3' : 'k:size-8 k:text-ink-3';
  const actionContent = actions ?? action;
  const Icon = icon != null && !isEmptyIconNode(icon) ? (icon as LucideIcon) : null;

  return (
    <div
      className={cn(
        'kynthos-empty-state k:flex k:min-w-0 k:flex-col k:items-center k:justify-center k:text-center',
        isCompact ? 'k:gap-2 k:p-4' : 'k:gap-3 k:p-8',
        className,
      )}
      data-compact={isCompact || undefined}
      data-slot="empty-state"
      {...props}
    >
      {Icon != null ? <Icon aria-hidden="true" className={iconClasses} strokeWidth={1.5} /> : null}
      {icon != null && Icon == null ? (
        <span aria-hidden="true" className={cn('k:inline-flex', iconClasses)} data-slot="empty-state-icon">
          {icon as React.ReactNode}
        </span>
      ) : null}
      <Heading
        // 标题字号不随 isCompact 变化（紧凑档只收紧间距与图标），两分支原本是同一个值。
        className="k:m-0 k:max-w-full k:wrap-anywhere k:text-sm k:font-medium k:text-ink"
        data-slot="empty-state-title"
      >
        {title}
      </Heading>
      {description ? (
        <p className="k:max-w-full k:wrap-anywhere k:text-xs k:leading-relaxed k:text-ink-3">
          {description}
        </p>
      ) : null}
      {actionContent ? (
        <div
          className={cn(
            'k:flex k:flex-wrap k:items-center k:justify-center k:gap-2',
            !isCompact && 'k:mt-1',
            isCompact ? 'k:flex-col' : 'k:flex-row',
          )}
        >
          {actionContent}
        </div>
      ) : null}
    </div>
  );
}

export { EmptyState };
export type { EmptyStateProps };
