import { Check, Copy, X } from 'lucide-react';
import * as React from 'react';
import { cn } from '../../lib/cn';

// 围栏代码块：标题/语言标签头部、可选行号、行高亮、统一 diff 着色与复制。
//
// 1.0 的定位（与 astryx 的差别，记入 PARITY）：纯代码块 + 行号 + copy，
// 不做语法高亮。astryx 自带 tokenizer 与语言注册表（约 3.5k 行），
// 引入会成为核心包的长期负担；行号、diff 着色与复制不依赖它。
//
// v1 未做：语法高亮（language 只作为标签与 data-language）、isCollapsible、
// width='fit-content' 的默认收缩、tokenizer/syntaxTheme/highlightMode 槽、
// 行号与高亮行的语法范围偏移。

type CodeBlockSize = 'sm' | 'md';
type CodeBlockContainer = 'card' | 'section';

interface CodeBlockProps extends Omit<React.ComponentProps<'div'>, 'children'> {
  /** 要展示的代码原文；复制按钮复制的也是这段原文。 */
  code: string;
  /** 语言标识，默认 plaintext；只用于标签与 data-language，不做高亮。 */
  language?: string;
  /** 头部标题，通常是文件名。 */
  title?: string;
  /** 是否显示语言标签，默认 true；plaintext 与 diff 下按规则隐去。 */
  hasLanguageLabel?: boolean;
  /** 是否显示行号列，默认 false。 */
  hasLineNumbers?: boolean;
  /** 行号起始值，默认 1；小于 1 时按 1 处理。 */
  startLineNumber?: number;
  /** 需要高亮的行号（与行号同一坐标），越界项忽略。 */
  highlightLines?: number[];
  /** 按统一 diff 给首字符着色：+ 新增、- 删除、@@ 段头。 */
  isDiff?: boolean;
  /** 是否显示复制按钮，默认 true。 */
  hasCopyButton?: boolean;
  /** 复制成功后的回调。 */
  onCopy?: () => void;
  /** 复制失败后的回调，参数是原始错误。 */
  onCopyError?: (error: unknown) => void;
  /** 复制按钮前的自定义操作。 */
  endContent?: React.ReactNode;
  /** 长行换行而不是横向滚动，默认 false。 */
  isWrapped?: boolean;
  /** 代码区最大高度（数字 px/字符串），超出后纵向滚动。 */
  maxHeight?: number | string;
  /** 字号档，默认 md。 */
  size?: CodeBlockSize;
  /** 外观：card 带边框圆角（默认），section 融入所在面板。 */
  container?: CodeBlockContainer;
}

type CopyState = 'idle' | 'copied' | 'failed';

const sizeClasses: Record<CodeBlockSize, string> = {
  sm: 'k:text-xs',
  md: 'k:text-sm',
};

function toLength(value: number | string | undefined): string | undefined {
  if (value === undefined) return undefined;
  return typeof value === 'number' ? `${value}px` : value;
}

function splitLines(code: string): string[] {
  const normalized = code.replaceAll('\r\n', '\n');
  const lines = normalized.split('\n');
  // 末尾换行不产生一条多余的空行（与 pre 的渲染一致）。
  if (lines.length > 1 && lines.at(-1) === '') lines.pop();
  return lines;
}

function lineTone(line: string, isDiff: boolean): string {
  if (!isDiff) return '';
  if (line.startsWith('@@')) return 'k:bg-accent-tint k:text-accent-ink';
  if (line.startsWith('+')) return 'k:bg-success-tint k:text-success-ink';
  if (line.startsWith('-')) return 'k:bg-danger-tint k:text-danger-ink';
  return '';
}

async function writeClipboard(text: string): Promise<void> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  if (typeof document === 'undefined') throw new Error('Clipboard is unavailable');
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.append(area);
  area.select();
  const ok = document.execCommand?.('copy');
  area.remove();
  if (!ok) throw new Error('Clipboard is unavailable');
}

function CodeBlock({
  code,
  language = 'plaintext',
  title,
  hasLanguageLabel = true,
  hasLineNumbers = false,
  startLineNumber = 1,
  highlightLines,
  isDiff = false,
  hasCopyButton = true,
  onCopy,
  onCopyError,
  endContent,
  isWrapped = false,
  maxHeight,
  size = 'md',
  container = 'card',
  className,
  ...props
}: CodeBlockProps) {
  const [copyState, setCopyState] = React.useState<CopyState>('idle');
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(
    () => () => {
      if (timerRef.current != null) clearTimeout(timerRef.current);
    },
    [],
  );

  const lines = splitLines(code);
  const firstLineNumber = Math.max(1, Math.trunc(startLineNumber) || 1);
  const highlighted = new Set(highlightLines ?? []);
  const languageLabel = isDiff
    ? language === 'plaintext'
      ? 'diff'
      : `${language} diff`
    : language;
  const showLanguage = hasLanguageLabel && languageLabel !== 'plaintext';
  const hasHeader = title != null || showLanguage || hasCopyButton || endContent != null;

  const copy = async () => {
    try {
      await writeClipboard(code);
      setCopyState('copied');
      onCopy?.();
    } catch (error) {
      setCopyState('failed');
      onCopyError?.(error);
    }
    if (timerRef.current != null) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopyState('idle'), 2000);
  };

  return (
    <div
      className={cn(
        'kynthos-code-block k:min-w-0 k:overflow-hidden',
        container === 'card' && 'k:rounded-card k:border k:border-line k:bg-surface',
        container === 'section' && 'k:rounded-none',
        className,
      )}
      data-container={container}
      data-diff={isDiff || undefined}
      data-language={language}
      data-slot="code-block"
      {...props}
    >
      {hasHeader ? (
        <div
          className={cn(
            'k:flex k:min-h-8 k:items-center k:justify-between k:gap-3 k:px-3 k:py-1',
            container === 'card' && 'k:border-b k:border-line',
          )}
          data-slot="code-block-header"
        >
          <div className="k:flex k:min-w-0 k:items-center k:gap-2">
            {title != null ? (
              <span className="k:truncate k:text-xs k:font-medium k:text-ink" data-slot="code-block-title">
                {title}
              </span>
            ) : null}
            {showLanguage ? (
              <span className="k:font-mono k:text-xs k:text-ink-3" data-slot="code-block-language">
                {languageLabel}
              </span>
            ) : null}
          </div>
          <div className="k:flex k:shrink-0 k:items-center k:gap-1">
            {endContent}
            {hasCopyButton ? (
              <button
                aria-label={
                  copyState === 'failed'
                    ? 'Failed to copy value to clipboard'
                    : copyState === 'copied'
                      ? 'Copied'
                      : 'Copy code'
                }
                className="k:inline-flex k:size-7 k:items-center k:justify-center k:rounded-chip k:text-ink-3 k:transition k:duration-base k:hover:bg-hover k:hover:text-ink k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-accent k:motion-reduce:transition-none"
                data-state={copyState}
                data-slot="code-block-copy"
                onClick={copy}
                type="button"
              >
                {copyState === 'copied' ? (
                  <Check aria-hidden="true" className="k:size-3.5" />
                ) : copyState === 'failed' ? (
                  <X aria-hidden="true" className="k:size-3.5" />
                ) : (
                  <Copy aria-hidden="true" className="k:size-3.5" />
                )}
              </button>
            ) : null}
            <span aria-live="polite" className="k:sr-only" role="status">
              {copyState === 'copied'
                ? 'Copied value to clipboard.'
                : copyState === 'failed'
                  ? 'Failed to copy value to clipboard.'
                  : ''}
            </span>
          </div>
        </div>
      ) : null}
      <pre
        className={cn(
          'k:m-0 k:overflow-auto k:p-3 k:font-mono k:leading-relaxed k:text-ink',
          container === 'section' ? 'k:bg-transparent' : 'k:bg-surface',
          sizeClasses[size],
          isWrapped ? 'k:whitespace-pre-wrap k:break-words' : 'k:whitespace-pre',
        )}
        data-slot="code-block-pre"
        style={{ maxHeight: toLength(maxHeight) }}
        tabIndex={0}
      >
        <code className="k:grid k:min-w-full" data-slot="code-block-code">
          {lines.map((line, index) => {
            const lineNumber = firstLineNumber + index;
            const isHighlighted = highlighted.has(lineNumber);
            return (
              <span
                className={cn(
                  'k:flex k:min-h-5 k:gap-3',
                  isHighlighted && 'k:bg-accent-tint',
                  lineTone(line, isDiff),
                )}
                data-line={lineNumber}
                data-slot="code-block-line"
                key={lineNumber}
              >
                {hasLineNumbers ? (
                  <span
                    aria-hidden="true"
                    className={cn(
                      'k:w-8 k:shrink-0 k:select-none k:text-right k:text-ink-3',
                      // 高亮行的 accent-tint 底色上 ink-3 只有 3.72:1（axe color-contrast）。
                      isHighlighted && 'k:text-ink-2',
                    )}
                    data-slot="code-block-linenumber"
                  >
                    {lineNumber}
                  </span>
                ) : null}
                <span className="k:min-w-0 k:flex-1">{line === '' ? '\u00a0' : line}</span>
              </span>
            );
          })}
        </code>
      </pre>
    </div>
  );
}

CodeBlock.displayName = 'CodeBlock';

export { CodeBlock };
export type { CodeBlockContainer, CodeBlockProps, CodeBlockSize };
