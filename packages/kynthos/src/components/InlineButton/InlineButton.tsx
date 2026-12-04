import type * as React from 'react';
import { cn } from '../../lib/cn';

// 夹在一行文字里的操作（错误提示后的「重试」、条款旁的「查看」）：
// 不设自己的颜色与字号，直接继承所在文字；下划线是唯一的可点击线索，
// 因此不需要 variant/size，也不接受把选项写死的扩展方式。
function InlineButton({ className, type, ...props }: React.ComponentProps<'button'>) {
  return (
    <button
      className={cn(
        'kynthos-inline-button k:rounded-chip k:underline k:decoration-1 k:underline-offset-2 k:outline-none k:transition-colors k:duration-base k:not-disabled:hover:decoration-2 k:not-disabled:hover:underline-offset-4 k:not-disabled:active:decoration-2 k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:disabled:cursor-not-allowed k:disabled:opacity-50 k:motion-reduce:transition-none',
        className,
      )}
      data-slot="inline-button"
      type={type ?? 'button'}
      {...props}
    />
  );
}

export { InlineButton };
