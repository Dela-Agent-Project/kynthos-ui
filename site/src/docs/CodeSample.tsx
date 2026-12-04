import { Check, Copy } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@kynthos/ui';
import { highlightCode } from '@/docs/highlight';
import { cn } from '@/lib/cn';
import { copyText } from '@/lib/clipboard';

/**
 * 文档站唯一的静态代码块表面：Tokens / Themes / 安装页 / token 编辑器都用它。
 * 与示例卡里的 Code 视图共用同一套 shiki 输出与配色（.kynthos-demo-code），
 * 只是不设折叠高度；首帧先给纯文本，高亮完成后替换，容器高度不跳。
 */
export function CodeSample({
  code,
  lang = 'tsx',
  label,
  className,
}: {
  code: string;
  lang?: 'tsx' | 'ts' | 'css' | 'bash' | 'json';
  /** 右上角显示的语言标签；也是复制按钮可访问名的一部分。 */
  label?: string;
  className?: string;
}) {
  const [html, setHtml] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let live = true;
    highlightCode(code, lang)
      .then((markup) => {
        if (live) setHtml(markup);
      })
      // 高亮失败只退回纯文本；用 warn，避免被门禁按控制台错误判失败。
      .catch((reason: unknown) => {
        console.warn('[kynthos] code sample highlighting failed', reason);
      });
    return () => {
      live = false;
    };
  }, [code, lang]);

  const name = label ?? lang;

  return (
    <div
      className={cn(
        'k:overflow-hidden k:rounded-card k:border k:border-line k:bg-code k:text-ink',
        className,
      )}
    >
      <div className="k:flex k:items-center k:justify-between k:gap-2 k:border-b k:border-line k:px-3 k:py-1.5">
        <span className="k:font-mono k:text-xs k:text-ink-3">{name}</span>
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          // 图标仍是 14px；手机把命中区抬到 40px，lg 恢复原尺寸。
          className="k:min-h-10 k:min-w-10 k:lg:min-h-0 k:lg:min-w-0"
          aria-label={`Copy ${name} code`}
          title={`Copy ${name} code`}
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
      {html === null ? (
        // 横向可滚动区域必须能被键盘聚焦（axe scrollable-region-focusable）。
        <pre
          tabIndex={0}
          className="k:m-0 k:overflow-auto k:p-4 k:font-mono k:text-xs k:leading-relaxed"
        >
          <code>{code}</code>
        </pre>
      ) : (
        // shiki 输出的 <pre class="shiki"> 自带 tabindex，滚动区域本身可聚焦。
        <div
          className="kynthos-demo-code kynthos-code-sample"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      )}
    </div>
  );
}
