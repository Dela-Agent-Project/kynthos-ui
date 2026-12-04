import type * as React from 'react';
import { cn } from '../../lib/cn';
import { Tooltip } from '../Tooltip/Tooltip';

// 独立状态点 StatusDot：真正的「点」而不是徽章里的装饰。用于表格状态列、
// 队列监控与在线状态。颜色之外一定有 label（role="img" + aria-label），
// 只靠颜色表达状态是不合格的。
//
// v1 未做（记录在 PARITY）：与 Badge 的语义词汇统一；点尺寸档（当前固定 8px）。

type StatusDotVariant = 'success' | 'warning' | 'error' | 'accent' | 'neutral';

const variantClasses: Record<StatusDotVariant, string> = {
  success: 'k:text-success-ink',
  warning: 'k:text-warning-ink',
  error: 'k:text-danger-ink',
  accent: 'k:text-accent-ink',
  neutral: 'k:text-ink-3',
};

type StatusDotProps = {
  /** 状态语义，必填。 */
  variant: StatusDotVariant;
  /** 可访问名，必填；读屏必须能听到状态。 */
  label: string;
  /** 脉冲动画，prefers-reduced-motion 下停止。 */
  isPulsing?: boolean;
  /** 悬停提示文本；缺省不显示提示。 */
  tooltip?: string;
  /** 替代实心点的自定义图标。 */
  icon?: React.ReactNode;
  className?: string;
};

function StatusDot({
  variant,
  label,
  isPulsing = false,
  tooltip,
  icon,
  className,
}: StatusDotProps) {
  const dot = (
    <span
      aria-label={label}
      className={cn(
        'kynthos-status-dot k:relative k:inline-flex k:size-2 k:shrink-0 k:items-center k:justify-center k:rounded-full k:outline-none',
        tooltip != null &&
          'k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent',
        variantClasses[variant],
        className,
      )}
      data-slot="status-dot"
      data-variant={variant}
      role="img"
      // 只有带 tooltip 的点才是交互目标；纯装饰的静态状态点不进 Tab 序。
      tabIndex={tooltip != null ? 0 : undefined}
    >
      {isPulsing ? (
        <span
          aria-hidden="true"
          className={cn(
            'k:absolute k:inset-0 k:rounded-full k:bg-current k:opacity-60 k:animate-ping k:motion-reduce:animate-none',
          )}
          data-slot="status-dot-pulse"
        />
      ) : null}
      {icon ?? <span aria-hidden="true" className="k:size-2 k:rounded-full k:bg-current" />}
    </span>
  );

  if (tooltip == null) return dot;
  return <Tooltip content={tooltip}>{dot}</Tooltip>;
}

export { StatusDot };
export type { StatusDotProps, StatusDotVariant };
