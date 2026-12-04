import { cva } from 'class-variance-authority';
import type * as React from 'react';
import { cn } from '../../lib/cn';

// Spinner 只画一个「不知道还剩多久」的旋转环：默认是一条完整轨道圆 +
// 一段 75% 圆弧；放在填充按钮里时用 tone="inherit"，弧线继承按钮的
// currentColor，并省略轨道（任何固定颜色都不可能在所有填充底色上保持可见）。
// 两种互斥模式：
// - 装饰（默认）：根节点 aria-hidden，用于按钮、输入框等已经有自己忙状态文案的地方；
// - 播报（给 label）：根节点改成 role="status"，label 以 sr-only 文本呈现，aria-hidden 移除。
// 不给数值语义（没有 aria-valuenow）：百分比进度用 ProgressBar，本组件只表示不确定时长。
// 稳定类名与 data-* 反射是主题覆盖钩子（AGENTS.md 第 5 节）。
const spinnerVariants = cva(
  // shrink-0：放进 flex 行（按钮、工具栏）时不压缩成椭圆；align-middle 让它在文字行里居中。
  // 旋转放在根节点：调用方的 className 可以用 animate-none 冻结成 reduced-motion 的静态样子；
  // 转速由 --duration-spin 经桥接映射到 animate-spin，主题改 token 即可统一调整。
  'kynthos-spinner k:inline-flex k:shrink-0 k:animate-spin k:items-center k:justify-center k:align-middle k:motion-reduce:animate-none',
  {
    variants: {
      size: {
        sm: 'k:size-4',
        md: 'k:size-5',
        lg: 'k:size-6',
      } satisfies Record<SpinnerSize, string>,
    },
    defaultVariants: {
      size: 'md',
    },
  },
);

type SpinnerSize = 'sm' | 'md' | 'lg';
type SpinnerTone = 'accent' | 'inherit';

type SpinnerProps = Omit<React.ComponentProps<'span'>, 'children'> & {
  /** 环的直径：sm = 16px，md = 20px，lg = 24px。描边随盒子等比缩放。 */
  size?: SpinnerSize;
  /** 弧线配色：accent 带 line-control 轨道，适合 page/surface；inherit 用 currentColor 且不画轨道，适合放在 primary 等填充按钮内。 */
  tone?: SpinnerTone;
  /** 播报文案：提供后根节点变成 role="status"（polite），文本以 sr-only 呈现。
   *  空白字符串视同未提供，保持装饰态；要让它对读屏隐藏就不要传 label。 */
  label?: string;
};

function Spinner({ size = 'md', tone = 'accent', label, className, role, ...props }: SpinnerProps) {
  // 空白 label 视同未提供：空的状态区会让读屏读到一条空消息（astryx AR1 记录的已知缺口）。
  const announce = typeof label === 'string' && label.trim() !== '' ? label : undefined;

  return (
    <span
      {...props}
      // 展开之后写这两个属性：装饰态固定 aria-hidden；播报态强制 status 并抹掉
      // 调用方透传的 aria-hidden，保证两种模式不会被透传属性悄悄翻转。
      role={announce === undefined ? role : 'status'}
      aria-hidden={announce === undefined ? 'true' : undefined}
      className={cn(spinnerVariants({ size }), className)}
      data-slot="spinner"
      data-size={size}
      data-tone={tone}
    >
      {/* viewBox 24 + r=9 + stroke 3：在任何 size 下描边都占直径的 1/8 左右。
          pathLength=100 把周长归一成 100，虚线 75/25 就是固定的 270° 圆弧；
          圆路径从 3 点钟方向顺时针起画，静止时缺口落在右上，是有意的「加载环」形状，
          减少动态效果时冻结的仍是这个完整可辨的圆环，而不是随机停下的残图。 */}
      <svg
        aria-hidden="true"
        className="k:size-full"
        fill="none"
        focusable="false"
        viewBox="0 0 24 24"
      >
        {tone === 'accent' ? (
          <circle
            className="k:stroke-line-control"
            cx="12"
            cy="12"
            data-slot="spinner-track"
            r="9"
            strokeWidth="3"
          />
        ) : null}
        <circle
          className={tone === 'accent' ? 'k:stroke-accent' : 'k:stroke-current'}
          cx="12"
          cy="12"
          data-slot="spinner-arc"
          pathLength={100}
          r="9"
          strokeDasharray="75 25"
          strokeLinecap="round"
          strokeWidth="3"
        />
      </svg>
      {announce === undefined ? null : <span className="k:sr-only">{announce}</span>}
    </span>
  );
}

export { Spinner, spinnerVariants };
export type { SpinnerProps, SpinnerSize, SpinnerTone };
