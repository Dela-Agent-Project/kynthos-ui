import { cva } from 'class-variance-authority';
import type * as React from 'react';
import { cn } from '../../lib/cn';

// 进度条只讲两件事：已知多少（确定值按百分比填充），或不知道多少
// （indeterminate：固定 40% 宽的填充原地脉冲，右侧常驻 In progress）。
// marks、tooltip、自定义 formatter 等扩展刻意不做，保持 API 概念少；
// 需要额外说明时由调用方在组件旁组合文字。稳定类名与 data-* 反射是主题
// 覆盖钩子（AGENTS.md 第 5 节）。
const progressBarTrackVariants = cva(
  // 轨道用 surface + line-control 描边：四种 tone 的强填充对 surface
  // 都 ≥3:1（warning 已按此下限校正），描边让空轨在页面与卡片上都可辨。
  'k:w-full k:overflow-hidden k:rounded-full k:border k:border-line-control k:bg-surface',
  {
    variants: {
      size: {
        sm: 'k:h-1.5',
        md: 'k:h-2.5',
      } satisfies Record<ProgressBarSize, string>,
    },
    defaultVariants: {
      size: 'sm',
    },
  },
);

// 填充取状态的强填充角色（bg-accent/bg-success/...），不取 -tint 或 -ink：
// 进度是图形信息，需要与 surface 轨道有 ≥3:1 反差。
const progressBarFillVariants = cva(
  'k:h-full k:rounded-full k:transition-all k:duration-slow k:ease-out-strong k:motion-reduce:transition-none',
  {
    variants: {
      tone: {
        accent: 'k:bg-accent',
        success: 'k:bg-success',
        warning: 'k:bg-warning',
        danger: 'k:bg-danger',
      } satisfies Record<ProgressBarTone, string>,
    },
    defaultVariants: {
      tone: 'accent',
    },
  },
);

type ProgressBarTone = 'accent' | 'success' | 'warning' | 'danger';
type ProgressBarSize = 'sm' | 'md';

type ProgressBarProps = Omit<React.ComponentProps<'div'>, 'children'> & {
  /** 已完成量。非有限数按 0 处理；超出 0..max 的值被夹住。indeterminate 时不参与宽度与 aria-valuenow。 */
  value: number;
  /** 上限，默认 100；0、负数或非有限数回退到 100，保证 aria-valuemax 有效。 */
  max?: number;
  /** 任务名，必填；同时是 role=progressbar 的可访问名。写「在做什么」，不要写笼统的 Loading。 */
  label: string;
  /** 填充语气：accent 进行中、success 完成、warning 需要留意、danger 失败或取消。 */
  tone?: ProgressBarTone;
  /** 轨道高度：sm = 6px，md = 10px。 */
  size?: ProgressBarSize;
  /** 在 label 右侧显示取整后的百分比。纯视觉补充，对读屏隐藏；indeterminate 时忽略（改显示 In progress）。 */
  showValue?: boolean;
  /** 只把 label 视觉隐藏（sr-only），可访问名保留。 */
  hideLabel?: boolean;
  /** 进度未知时使用：省略 aria-valuenow，填充固定 40% 宽原地脉冲，右侧常驻 In progress，value 不参与。 */
  indeterminate?: boolean;
};

function ProgressBar({
  value,
  max = 100,
  label,
  tone = 'accent',
  size = 'sm',
  showValue = false,
  hideLabel = false,
  indeterminate = false,
  className,
  ...props
}: ProgressBarProps) {
  // max 异常时按 100 处理：分母、aria-valuemax 与填充百分比都不能是 0 或 NaN，
  // 否则 aria-valuenow 会失真、百分比会泄漏 NaN。
  const safeMax = Number.isFinite(max) && max > 0 ? max : 100;
  const safeValue = Number.isFinite(value) ? value : 0;
  const clampedValue = Math.min(Math.max(0, safeValue), safeMax);
  const percent = (clampedValue / safeMax) * 100;
  // 取整向下：99.6% 显示 99%，未完成的任务永远不会提前读作 100%；
  // 只有 clampedValue 真正等于 max 时才显示 100%。填充宽度仍用原始
  // percent，避免取整让动画一跳一跳。
  const displayPercent = Math.floor(percent);

  const showValueText = showValue && !indeterminate;
  // indeterminate 的宽度固定 40%，刻意不使用 value。
  const fillPercent = indeterminate ? 40 : percent;

  return (
    <div
      {...props}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={indeterminate ? undefined : clampedValue}
      // 不确定态没有数值；用 valuetext 说明状态，读屏不会把它读成 0。
      aria-valuetext={indeterminate ? 'In progress' : undefined}
      data-slot="progress-bar"
      data-tone={tone}
      data-size={size}
      data-indeterminate={indeterminate || undefined}
      className={cn('kynthos-progress-bar k:grid k:w-full k:min-w-0 k:gap-1.5', className)}
    >
      {!hideLabel || showValueText || indeterminate ? (
        <div className="k:flex k:items-baseline k:justify-between k:gap-2">
          <span className={cn('k:min-w-0 k:wrap-anywhere k:text-sm k:text-ink', hideLabel && 'k:sr-only')}>
            {label}
          </span>
          {indeterminate ? (
            <span aria-hidden="true" className="k:shrink-0 k:text-xs k:text-ink-3">
              In progress
            </span>
          ) : showValueText ? (
            <span aria-hidden="true" className="k:shrink-0 k:text-xs k:tabular-nums k:text-ink-3">
              {displayPercent}%
            </span>
          ) : null}
        </div>
      ) : (
        <span className="k:sr-only">{label}</span>
      )}
      <div data-slot="progress-bar-track" className={progressBarTrackVariants({ size })}>
        <div
          data-slot="progress-bar-fill"
          className={cn(
            progressBarFillVariants({ tone }),
            indeterminate && 'k:animate-pulse k:motion-reduce:animate-none',
          )}
          style={{ width: `${fillPercent}%` }}
        />
      </div>
    </div>
  );
}

export { ProgressBar, progressBarFillVariants, progressBarTrackVariants };
export type { ProgressBarProps, ProgressBarSize, ProgressBarTone };
