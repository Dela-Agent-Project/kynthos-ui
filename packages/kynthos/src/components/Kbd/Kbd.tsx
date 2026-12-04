import type * as React from 'react';
import { cn } from '../../lib/cn';

// <kbd> 表示用户键盘输入，不是按钮：不参与 Tab 顺序，也没有 hover/active 态。
// 刻意保持简单：不解析 keys 字符串，不做平台判断。组合快捷键由调用方并排
// 多个 Kbd、用普通文本 + 连接；「⌘ 读作 Command」这类完整读法通过 label
// 提供：<kbd> 的 ARIA role 是 generic，aria-label 在 generic 上不保证形成
// 可访问名，所以有 label 时外面包一层 role="img"，符号本身 aria-hidden。
type KbdSize = 'sm' | 'md';

const sizeClasses: Record<KbdSize, string> = {
  sm: 'k:h-4 k:min-w-4 k:px-1 k:text-2xs',
  md: 'k:h-5 k:min-w-5 k:px-1.5 k:text-xs',
};

type KbdProps = React.ComponentProps<'kbd'> & {
  /** 读屏读法，例如 Command、Up arrow；提供时外层 span 用 role="img" 承载名字。 */
  label?: string;
  /** 键帽尺寸：sm = 16px 高，md = 20px 高（默认）。 */
  size?: KbdSize;
};

function Kbd({ label, size = 'md', className, children, 'aria-hidden': ariaHidden, ...props }: KbdProps) {
  const callerHidden = ariaHidden === true || ariaHidden === 'true';
  const chip = (
    <kbd
      {...props}
      // 有 label 时符号本身必须离开无障碍树，名字由外层 role="img" 承担；
      // 没有 label 时 aria-hidden 原样透传，调用方仍可主动隐藏装饰键帽。
      aria-hidden={label ? true : ariaHidden}
      className={cn(
        'kynthos-kbd k:inline-flex k:items-center k:justify-center k:rounded-chip k:border k:border-line-control k:bg-field k:font-mono k:font-medium',
        sizeClasses[size],
        'k:leading-none k:text-ink-2 k:shadow-hairline',
        className,
      )}
      data-slot="kbd"
      data-size={size}
    >
      {children}
    </kbd>
  );

  if (!label) return chip;

  return (
    <span
      role="img"
      aria-label={label}
      // 调用方传 aria-hidden 时隐藏整个命名包装；有 label 时符号本身
      // 已经是 aria-hidden，不能靠它来隐藏外层。
      aria-hidden={callerHidden ? true : undefined}
      data-slot="kbd-label"
      className="kynthos-kbd-label k:inline-flex"
    >
      {chip}
    </span>
  );
}

export { Kbd };
export type { KbdProps, KbdSize };
