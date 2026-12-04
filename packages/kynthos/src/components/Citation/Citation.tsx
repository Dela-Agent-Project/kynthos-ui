import * as React from 'react';
import { cn } from '../../lib/cn';

// 行内引用标记：label 变体显示来源标题（可带图标或 favicon），
// number 变体显示上标序号。来源链接沿用 Markdown 的安全规则：
// 只允许 http/https/mailto 与相对地址，其他协议整段退化为不可点击的 span。
//
// v1 未做（记入 PARITY）：astryx Markdown 的完整 citation 协议（[id] /
// 【id】 渲染、sources 注册表、引用来源弹层），当前是独立的安全子集；
// favicon 资源加载策略与 hover 预览未做。

interface CitationSource {
  /** 来源标题。 */
  title: string;
  /** 来源地址；协议不安全时退化为不可点击。 */
  url?: string;
  /** 图标图片地址（label 变体）。 */
  src?: string;
  /** 图标节点（label 变体），优先于 src。 */
  icon?: React.ReactNode;
}

interface CitationProps extends Omit<React.ComponentProps<'span'>, 'children'> {
  /** 引用来源。 */
  source: CitationSource;
  /** 显示序号（通常与正文标记一致）。 */
  number: number;
  /** 呈现方式，默认 label。 */
  variant?: 'label' | 'number';
}

const SAFE_PROTOCOL = /^(https?:|mailto:)/i;
const RELATIVE = /^(\/|\.\/|\.\.\/|#|\?)/;

function isSafeUrl(url: string | undefined): url is string {
  if (url == null || url.trim() === '') return false;
  const trimmed = url.trim();
  if (RELATIVE.test(trimmed)) return true;
  return SAFE_PROTOCOL.test(trimmed);
}

function Citation({ source, number, variant = 'label', className, ...props }: CitationProps) {
  const safe = isSafeUrl(source.url);
  const external = safe && /^https?:/i.test(source.url ?? '');
  const label = `${source.title}${number > 0 ? `, citation ${number}` : ''}`;
  // 稳定类名与调用方 className 都挂在根元素上（AGENTS.md 第 5 节）；
  // 内层只留视觉与交互类。
  const rootClassName = cn('kynthos-citation', className);

  if (variant === 'number') {
    const content = (
      <span aria-hidden="true" className="k:tabular-nums">
        {number}
      </span>
    );
    const shared = cn(
      'k:inline-flex k:items-center',
      safe
        ? 'k:text-accent-ink k:hover:underline k:focus-visible:outline-2 k:focus-visible:outline-offset-2 k:focus-visible:outline-solid k:focus-visible:outline-accent'
        : 'k:text-ink-3',
    );
    return (
      <span className={rootClassName} data-slot="citation" data-variant="number" {...props}>
        <sup>
          {safe ? (
            <a
              aria-label={label}
              className={shared}
              href={source.url}
              rel={external ? 'noreferrer noopener' : undefined}
              target={external ? '_blank' : undefined}
              title={source.title}
            >
              {content}
            </a>
          ) : (
            <span className={shared} title={source.title}>
              {content}
              <span className="k:sr-only">{`: ${source.title}`}</span>
            </span>
          )}
        </sup>
      </span>
    );
  }

  const inner = (
    <>
      {source.icon != null ? (
        <span aria-hidden="true" className="k:flex k:size-4 k:shrink-0 k:items-center">
          {source.icon}
        </span>
      ) : source.src != null ? (
        <img alt="" aria-hidden="true" className="k:size-4 k:shrink-0 k:rounded-chip" src={source.src} />
      ) : null}
      <span className="k:min-w-0 k:truncate">{source.title}</span>
    </>
  );

  return (
    <span className={rootClassName} data-slot="citation" data-variant="label" {...props}>
      {safe ? (
        <a
          className="k:inline-flex k:align-middle k:max-w-56 k:items-center k:gap-1 k:rounded-chip k:border k:border-line k:bg-surface k:px-1.5 k:py-0.5 k:text-xs/none k:text-ink-2 k:transition k:duration-base k:hover:border-line-strong k:hover:text-ink k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:motion-reduce:transition-none"
          href={source.url}
          rel={external ? 'noreferrer noopener' : undefined}
          target={external ? '_blank' : undefined}
          title={source.title}
        >
          {inner}
        </a>
      ) : (
        <span
          className="k:inline-flex k:align-middle k:max-w-56 k:items-center k:gap-1 k:rounded-chip k:border k:border-line k:bg-surface k:px-1.5 k:py-0.5 k:text-xs/none k:text-ink-3"
          title={source.title}
        >
          {inner}
        </span>
      )}
    </span>
  );
}

Citation.displayName = 'Citation';

export { Citation };
export type { CitationProps, CitationSource };
