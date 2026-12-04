import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@kynthos/ui';
import { cn } from '@/lib/cn';
import { copyText } from '@/lib/clipboard';

/**
 * 一行可复制的代码：安装命令、import 片段。
 * 复制结果用 role="status" 播报；按钮宽度固定，图标切换不引起布局跳动。
 */
export function CopyableCode({
  code,
  label,
  className,
}: {
  code: string;
  label: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  return (
    <div
      className={cn(
        'k:inline-flex k:max-w-full k:items-center k:gap-3 k:rounded-control k:border k:border-line k:bg-surface k:py-1 k:pr-1 k:pl-4 k:shadow-hairline',
        className,
      )}
    >
      {/* 375px 下完整 import 会超出容器；允许换行，不截断组件名。 */}
      <code className="k:min-w-0 k:break-words k:font-mono k:text-sm k:leading-relaxed k:text-ink">
        {code}
      </code>
      <Button
        type="button"
        size="icon-sm"
        variant="ghost"
        // 图标仍是 14px；手机把 28px 的按钮命中区抬到 40px，lg 恢复原尺寸。
        className="k:min-h-10 k:min-w-10 k:lg:min-h-0 k:lg:min-w-0"
        aria-label={`Copy ${label}`}
        title={`Copy ${label}`}
        onClick={async () => {
          setCopied(await copyText(code));
        }}
      >
        {copied ? (
          <Check className="k:size-3.5" aria-hidden="true" />
        ) : (
          <Copy className="k:size-3.5" aria-hidden="true" />
        )}
      </Button>
      <span role="status" className="k:sr-only">
        {copied ? 'Copied' : ''}
      </span>
    </div>
  );
}
