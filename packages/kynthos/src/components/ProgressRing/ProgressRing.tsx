import { cva } from 'class-variance-authority';
import type * as React from 'react';
import { cn } from '../../lib/cn';

// ProgressRing 把「已完成 / 已知总量」压进一个正方形，值语义与 ProgressBar
// 完全一致：value + max + label + tone，非有限 value 按 0、非法 max 回退 100、
// 结果 clamp 到 0..max。两者只差在空间：需要一行可见 label、长任务名或
// 横跨整块区域的进度用 ProgressBar；卡片角落、指标块、并排多个进度用环。
//
// 画法与 ProgressBar 同源：轨道是「surface 管内 + line-control 外圈」。
// 四种 tone 的强填充对 surface 均 ≥3:1（warning 亮色就是按这条下限校正的），
// 外圈让空轨在 page/surface 上都能看见。几何全部是 SVG 用户单位，CSS 只把
// 48 单位缩放到 44/52/64px，不出现任何任意值 CSS。
const progressRingVariants = cva(
  'kynthos-progress-ring k:relative k:inline-flex k:shrink-0 k:items-center k:justify-center k:align-middle',
  {
    variants: {
      size: {
        sm: 'k:size-11',
        md: 'k:size-13',
        lg: 'k:size-16',
      } satisfies Record<ProgressRingSize, string>,
    },
    defaultVariants: {
      size: 'md',
    },
  },
);

// 弧色取 tone 的强填充（stroke-accent 经 Tailwind 桥接解析到 --accent，
// 不是 -ink）：进度是图形信息，需要和 surface 轨道有 ≥3:1 反差。
const progressRingFillVariants = cva(
  'k:transition-all k:duration-slow k:ease-out-strong k:motion-reduce:transition-none',
  {
    variants: {
      tone: {
        accent: 'k:stroke-accent',
        success: 'k:stroke-success',
        warning: 'k:stroke-warning',
        danger: 'k:stroke-danger',
      } satisfies Record<ProgressRingTone, string>,
    },
    defaultVariants: {
      tone: 'accent',
    },
  },
);

type ProgressRingTone = 'accent' | 'success' | 'warning' | 'danger';
type ProgressRingSize = 'sm' | 'md' | 'lg';

// viewBox 固定 48：中心线 21、描边 3，管内缘 19.5、外缘 22.5；
// 外圈半径 23、宽 1（紧贴管外缘，覆盖 22.5–23.5），最外缘 23.5 离画布边
// 还有 0.5 单位，放大后不会被裁切。内孔半径 19.5（直径 39 单位），
// 最小档 44px 时内孔约 35.8px，容得下 text-xs 的「100%」（30.1px）。
const VIEWBOX = 48;
const CENTER = VIEWBOX / 2;
const STROKE_WIDTH = 3;
const RING_RADIUS = 21;
const OUTLINE_RADIUS = 23;
const OUTLINE_WIDTH = 1;
// 圆周长取两位小数，便于 dasharray/dashoffset 的文档与测试使用。
const CIRCUMFERENCE = Math.round(2 * Math.PI * RING_RADIUS * 100) / 100;

// 不确定态画虚线整环并绕中心旋转，而不是「闪烁的四分之一弧」：闪烁会把
// 弧线透明度压到 50%，warning 对轨道的对比度在谷值会跌破 3:1；旋转不改变
// 颜色，弧线在所有帧都保持全不透明。虚线是静态形状——reduced-motion 下
// 旋转停止后，它仍然和任何确定值的实心圆弧一眼可分。虚线用平头端点，
// 避免圆头把 4/6 的图案糊成一条实线。
const INDETERMINATE_DASH = '4 6';

// 环心百分比的字号随直径升一档：44px 容得下 text-xs 的「100%」，
// 52 / 64px 用 text-sm 与 text-base 才不至于显得空。
const VALUE_TEXT_SIZE: Record<ProgressRingSize, string> = {
  sm: 'k:text-xs',
  md: 'k:text-sm',
  lg: 'k:text-base',
};

type ProgressRingProps = Omit<React.ComponentProps<'span'>, 'children'> & {
  /** 已完成量。非有限数按 0 处理；超出 0..max 的值被夹住。indeterminate 时不参与弧长与 aria-valuenow。 */
  value: number;
  /** 上限，默认 100；0、负数或非有限数回退到 100，保证 aria-valuemax 与百分比有效。 */
  max?: number;
  /** 任务名，必填；role=progressbar 的可访问名。环本身不渲染可见 label，旁边要有可见文字说明在做什么。 */
  label: string;
  /** 弧色语气：accent 进行中、success 完成、warning 需要留意、danger 失败或取消。 */
  tone?: ProgressRingTone;
  /** 直径档：sm = 44px、md = 52px、lg = 64px；三档共用同一份 SVG 几何。 */
  size?: ProgressRingSize;
  /** 环心显示取整后的百分比。纯视觉补充，对读屏隐藏；indeterminate 时忽略。 */
  showValue?: boolean;
  /** 进度未知时使用：虚线整环绕中心旋转，颜色保持全不透明；省略 aria-valuenow，aria-valuetext 为 In progress，value 不参与。 */
  indeterminate?: boolean;
};

function ProgressRing({
  value,
  max = 100,
  label,
  tone = 'accent',
  size = 'md',
  showValue = false,
  indeterminate = false,
  className,
  ...props
}: ProgressRingProps) {
  // 与 ProgressBar 逐字相同的值规则：分母不能是 0/NaN，值不能越界。
  const safeMax = Number.isFinite(max) && max > 0 ? max : 100;
  const safeValue = Number.isFinite(value) ? value : 0;
  const clampedValue = Math.min(Math.max(0, safeValue), safeMax);
  const fraction = clampedValue / safeMax;
  // 取整向下：99.6% 显示 99%，只有真正完成才读 100%；弧长仍用原始
  // fraction，避免取整让过渡一跳一跳。
  const displayPercent = Math.floor(fraction * 100);
  const showValueText = showValue && !indeterminate;
  // 圆弧从 12 点钟顺时针长出来：dasharray 设为整圆周长，offset 退掉未完成部分。
  // 不确定态没有弧长，offset 与 value 都不参与。offset 取三位小数：
  // 0.001 用户单位在任何尺寸下都远小于一个像素，但避免了 DOM 里的浮点尾巴。
  const dashOffset = indeterminate
    ? undefined
    : Math.round(CIRCUMFERENCE * (1 - fraction) * 1000) / 1000;

  return (
    <span
      {...props}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={indeterminate ? undefined : clampedValue}
      // 不确定态没有数值：用 valuetext 说明状态，读屏不会把它读成 0。
      aria-valuetext={indeterminate ? 'In progress' : undefined}
      data-slot="progress-ring"
      data-tone={tone}
      data-size={size}
      data-indeterminate={indeterminate || undefined}
      className={cn(progressRingVariants({ size }), className)}
    >
      <svg
        aria-hidden="true"
        focusable="false"
        fill="none"
        viewBox={`0 0 ${VIEWBOX} ${VIEWBOX}`}
        className={cn(
          'k:block k:size-full',
        )}
      >
        {/* 外圈只负责让空轨可见：line-control 对 page 与 surface 都 ≥3:1。 */}
        <circle
          data-slot="progress-ring-track-outline"
          cx={CENTER}
          cy={CENTER}
          r={OUTLINE_RADIUS}
          strokeWidth={OUTLINE_WIDTH}
          className="k:stroke-line-control"
        />
        {/* 管内画成 surface：四种 tone 的强填充对它都 ≥3:1（三品牌两主题里最低 3.230:1）。 */}
        <circle
          data-slot="progress-ring-track"
          cx={CENTER}
          cy={CENTER}
          r={RING_RADIUS}
          strokeWidth={STROKE_WIDTH}
          className="k:stroke-surface"
        />
        {/* 起点固定在 12 点钟。这个静态旋转必须放在父级 <g> 上：同一个
            circle 如果同时带 transform 属性和 CSS 动画，CSS 的 transform
            会以错误的原点接管，弧线绕到环外并被 SVG 裁掉。 */}
        <g transform={`rotate(-90 ${CENTER} ${CENTER})`} data-slot="progress-ring-fill-rotation">
          <circle
            data-slot="progress-ring-fill"
            cx={CENTER}
            cy={CENTER}
            r={RING_RADIUS}
            strokeWidth={STROKE_WIDTH}
            // 圆头让短弧至少落下一个圆点；不确定态改回平头，虚线才清晰。
            strokeLinecap={indeterminate ? 'butt' : 'round'}
            strokeDasharray={indeterminate ? INDETERMINATE_DASH : CIRCUMFERENCE}
            strokeDashoffset={indeterminate ? undefined : dashOffset}
            className={cn(
              progressRingFillVariants({ tone }),
              indeterminate && 'k:animate-spin k:motion-reduce:animate-none k:transform-fill k:origin-center',
            )}
          />
        </g>
      </svg>
      {showValueText ? (
        // 百分比不进可访问名：aria-valuenow 已经承载数值，这里只是视觉补充。
        <span
          data-slot="progress-ring-value"
          aria-hidden="true"
          className={cn(
            'k:pointer-events-none k:absolute k:inset-0 k:flex k:items-center k:justify-center k:font-medium k:tabular-nums k:text-ink-2',
            VALUE_TEXT_SIZE[size],
          )}
        >
          {displayPercent}%
        </span>
      ) : null}
    </span>
  );
}

export { ProgressRing, progressRingFillVariants, progressRingVariants };
export type { ProgressRingProps, ProgressRingSize, ProgressRingTone };
