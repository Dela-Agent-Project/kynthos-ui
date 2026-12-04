import * as React from 'react';
import { cn } from '../../lib/cn';

// 行内代码：等宽字体 + 弱底色 + 小圆角，用于正文里的短代码引用。
// 渲染语义 <code>，并固定 dir="ltr"（代码方向不随页面 RTL 翻转，
// 调用方仍可显式覆盖）。
//
// v1 未做（记入 PARITY）：astryx 的 xstyle 等价槽与 code 类型刻度之外
// 的更多尺寸档；目前 size 只有 inherit 一档。

type CodeColor = 'primary' | 'secondary' | 'inherit';
type CodeSize = 'inherit';

interface CodeProps extends Omit<React.ComponentProps<'code'>, 'color'> {
  /** 文字颜色，默认 primary。 */
  color?: CodeColor;
  /** inherit：跟随周围文字的字号与行高。 */
  size?: CodeSize;
  children: React.ReactNode;
}

const colorClasses: Record<CodeColor, string> = {
  primary: 'k:text-ink',
  secondary: 'k:text-ink-2',
  inherit: '',
};

function Code({ color = 'primary', size, children, className, style, ...props }: CodeProps) {
  return (
    <code
      className={cn(
        'kynthos-code k:rounded-chip k:bg-inset k:px-1 k:py-0.5 k:font-mono k:text-sm k:break-words',
        colorClasses[color],
        className,
      )}
      data-color={color}
      data-size={size}
      data-slot="code"
      dir="ltr"
      style={{ fontSize: size === 'inherit' ? 'inherit' : undefined, lineHeight: 'inherit', ...style }}
      {...props}
    >
      {children}
    </code>
  );
}

Code.displayName = 'Code';

export { Code };
export type { CodeColor, CodeProps, CodeSize };
