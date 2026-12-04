import * as React from 'react';
import { cn } from '../../lib/cn';

// 引用块：原生 <blockquote>，行首强调线 + 次要文字色。
//
// 语义取舍（学 astryx）：cite 渲染为裸 <cite>，不包 <footer>。
// <blockquote> 是 sectioning root，内部 <footer> 会映射成 contentinfo 地标，
// 在正文里出现一个假的页面页脚。
//
// v1 未做：嵌套引用的逐层缩进样式（HTML 允许嵌套，视觉只统一一道线）、
// 引号装饰与 author/avatar 组合槽。

type BlockquoteProps = Omit<React.ComponentProps<'blockquote'>, 'cite'> & {
  /** 引用来源，渲染为 <cite>。 */
  cite?: React.ReactNode;
};

function Blockquote({ cite, children, className, ...props }: BlockquoteProps) {
  return (
    <blockquote
      className={cn(
        'kynthos-blockquote k:my-3 k:border-s-2 k:border-line-strong k:ps-4 k:text-sm k:leading-relaxed k:text-ink-2',
        className,
      )}
      data-slot="blockquote"
      {...props}
    >
      {children}
      {cite != null ? (
        <cite className="k:mt-1 k:block k:text-xs k:not-italic k:text-ink-3" data-slot="blockquote-cite">
          {cite}
        </cite>
      ) : null}
    </blockquote>
  );
}

export { Blockquote };
export type { BlockquoteProps };
