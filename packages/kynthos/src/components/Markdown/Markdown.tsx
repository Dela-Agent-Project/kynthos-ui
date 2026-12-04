import * as React from 'react';
import { cn } from '../../lib/cn';
import { Blockquote } from '../Blockquote/Blockquote';
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
} from '../Table/Table';

// Markdown 1.0：自建的小型安全子集，不引入第三方解析器。
//
// 支持：ATX 标题、段落、无序/有序列表（含一层以上嵌套）、围栏代码块、
// 行内代码、链接、引用、分隔线、GFM 管道表格；行内另支持 **strong**、
// *emphasis* 与反斜杠转义。
//
// 安全约定：
// - 不解析 raw HTML；HTML 标签按普通文本渲染，永不使用 dangerouslySetInnerHTML；
// - 链接只允许 http(s)、mailto 与相对地址；javascript:/data:/vbscript:/file:
//   等协议整段渲染为文本，不进入 onLinkClick；
// - 链接属性交给 React 转义；不支持的图片语法按原文渲染。
//
// 未做（记录在 PARITY）：图片、任务列表、删除线、脚注、数学、autolink、
// 引用来源/citation、流式解析、插件协议、代码语言白名单与语法高亮、
// display=inline、自定义 components 覆盖。

type MarkdownDensity = 'default' | 'compact';
type MarkdownHeadingLevelStart = 1 | 2 | 3 | 4 | 5 | 6;
type MarkdownContentWidth = number | string;

interface MarkdownProps extends Omit<React.ComponentProps<'div'>, 'children'> {
  /** Markdown 源文本。 */
  children: string;
  /** `#` 映射到哪个 HTML 标题级别，默认 1；超过 h6 钳制。 */
  headingLevelStart?: MarkdownHeadingLevelStart;
  /** 块间距密度，默认 default。 */
  density?: MarkdownDensity;
  /** 正文最大宽度，数字按像素，默认 680。 */
  contentWidth?: MarkdownContentWidth;
  /** 正文在容器内的对齐，默认 start。 */
  contentAlign?: 'start' | 'center';
  /** 链接点击拦截；返回 false 阻止默认导航。 */
  onLinkClick?: (href: string, event: React.MouseEvent<HTMLAnchorElement>) => boolean | void;
}

type MarkdownInline =
  | { type: 'text'; value: string }
  | { type: 'strong'; children: MarkdownInline[] }
  | { type: 'em'; children: MarkdownInline[] }
  | { type: 'code'; value: string }
  | { type: 'link'; href: string; title?: string; children: MarkdownInline[] };

type MarkdownTableAlign = 'start' | 'center' | 'end' | null;

type MarkdownBlock =
  | { type: 'heading'; level: number; id: string; children: MarkdownInline[] }
  | { type: 'paragraph'; children: MarkdownInline[] }
  | { type: 'list'; ordered: boolean; start: number; items: MarkdownBlock[][] }
  | { type: 'code'; language?: string; value: string }
  | { type: 'blockquote'; children: MarkdownBlock[] }
  | { type: 'hr' }
  | {
      type: 'table';
      align: MarkdownTableAlign[];
      header: MarkdownInline[][];
      rows: MarkdownInline[][][];
    };

const headingPattern = /^ {0,3}(#{1,6})(?:[ \t]+(.*?))?[ \t]*$/;
const fencePattern = /^ {0,3}(`{3,}|~{3,})[ \t]*([^`]*)$/;
const thematicBreakPattern = /^ {0,3}((\*[ \t]*){3,}|(-[ \t]*){3,}|(_[ \t]*){3,})$/;
const blockquotePattern = /^ {0,3}> ?(.*)$/;
const unorderedItemPattern = /^( {0,3})[-*+]([ \t]+)(.*)$/;
const orderedItemPattern = /^( {0,3})(\d{1,9})([.)])([ \t]+)(.*)$/;
const tableDelimiterPattern = /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/;

function slugify(value: string): string {
  const slug = value
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '');
  return slug.length > 0 ? slug : 'section';
}

function inlineText(nodes: MarkdownInline[]): string {
  return nodes
    .map((node) => {
      if (node.type === 'text' || node.type === 'code') return node.value;
      return inlineText(node.children);
    })
    .join('');
}

/** 只允许 http(s)、mailto 与相对地址；其余协议返回 null。 */
function sanitizeUrl(raw: string): string | null {
  const url = raw.trim();
  if (url.length === 0) return null;
  const compact = Array.from(url)
    .filter((character) => {
      const code = character.codePointAt(0) ?? 0;
      return code > 0x20 && code !== 0x7f;
    })
    .join('')
    .toLowerCase();
  if (/^(javascript|data|vbscript|file):/.test(compact)) return null;
  const scheme = /^([a-z][a-z0-9+.-]*):/.exec(compact);
  if (scheme != null) {
    return scheme[1] === 'http' || scheme[1] === 'https' || scheme[1] === 'mailto' ? url : null;
  }
  if (url.startsWith('//')) return null;
  return url;
}

function matchRun(text: string, start: number, char: string): string {
  let end = start;
  while (end < text.length && text[end] === char) end += 1;
  return text.slice(start, end);
}

function parseInline(text: string): MarkdownInline[] {
  const nodes: MarkdownInline[] = [];
  let buffer = '';
  let index = 0;
  const flush = () => {
    if (buffer.length > 0) {
      nodes.push({ type: 'text', value: buffer });
      buffer = '';
    }
  };

  while (index < text.length) {
    const char = text[index] as string;

    if (char === '\\' && index + 1 < text.length) {
      const next = text[index + 1] as string;
      if (/[\\`*_{}[\]()#+\-.!>~|]/.test(next)) {
        buffer += next;
        index += 2;
        continue;
      }
    }

    if (char === '!' && text[index + 1] === '[') {
      const image = /^!\[[^\]]*\]\([^)]*\)/.exec(text.slice(index));
      if (image != null) {
        buffer += image[0];
        index += image[0].length;
        continue;
      }
    }

    if (char === '`') {
      const run = matchRun(text, index, '`');
      const closing = text.indexOf(run, index + run.length);
      if (closing !== -1) {
        flush();
        let value = text.slice(index + run.length, closing).replace(/\n/g, ' ');
        if (value.startsWith(' ') && value.endsWith(' ') && value.trim().length > 0) {
          value = value.slice(1, -1);
        }
        nodes.push({ type: 'code', value });
        index = closing + run.length;
        continue;
      }
    }

    if (char === '[') {
      const match = /^\[([^\]]*)\]\(\s*([^\s)]+)(?:\s+"([^"]*)")?\s*\)/.exec(text.slice(index));
      if (match != null) {
        flush();
        const label = parseInline(match[1] ?? '');
        const href = sanitizeUrl(match[2] ?? '');
        if (href != null) {
          nodes.push({ children: label, href, title: match[3], type: 'link' });
        } else {
          nodes.push({ type: 'text', value: match[0] });
        }
        index += match[0].length;
        continue;
      }
    }

    if (char === '*' || char === '_') {
      if (
        char === '_' &&
        index > 0 &&
        /[A-Za-z0-9]/.test(text[index - 1] as string) &&
        /[A-Za-z0-9]/.test(text[index + 1] ?? '')
      ) {
        buffer += char;
        index += 1;
        continue;
      }
      const marker = text.startsWith(char + char, index) ? char + char : char;
      const closing = text.indexOf(marker, index + marker.length);
      if (closing > index + marker.length) {
        const inner = text.slice(index + marker.length, closing);
        if (inner.trim().length > 0) {
          flush();
          nodes.push({
            children: parseInline(inner),
            type: marker.length === 2 ? 'strong' : 'em',
          });
          index = closing + marker.length;
          continue;
        }
      }
    }

    buffer += char;
    index += 1;
  }

  flush();
  return nodes;
}

function splitTableRow(line: string): string[] {
  let text = line.trim();
  if (text.startsWith('|')) text = text.slice(1);
  if (text.endsWith('|')) text = text.slice(0, -1);
  const cells: string[] = [];
  let current = '';
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index] as string;
    if (char === '\\' && text[index + 1] === '|') {
      current += '\\|';
      index += 1;
    } else if (char === '|') {
      cells.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  cells.push(current.trim());
  return cells;
}

function parseAlignCell(cell: string): MarkdownTableAlign {
  const left = cell.startsWith(':');
  const right = cell.endsWith(':');
  if (left && right) return 'center';
  if (right) return 'end';
  if (left) return 'start';
  return null;
}

function isBlockStart(lines: string[], index: number): boolean {
  const line = lines[index] ?? '';
  if (headingPattern.test(line) || fencePattern.test(line) || thematicBreakPattern.test(line)) {
    return true;
  }
  if (blockquotePattern.test(line)) return true;
  if (unorderedItemPattern.test(line) || orderedItemPattern.test(line)) return true;
  if (line.includes('|') && tableDelimiterPattern.test(lines[index + 1] ?? '')) return true;
  return false;
}

function parseBlocks(
  lines: string[],
  headingLevelStart: number,
  headingIds: Map<string, number>,
): MarkdownBlock[] {
  const blocks: MarkdownBlock[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index] as string;
    if (line.trim().length === 0) {
      index += 1;
      continue;
    }

    const fence = fencePattern.exec(line);
    if (fence != null) {
      const marker = fence[1] as string;
      const language = (fence[2] ?? '').trim();
      const content: string[] = [];
      index += 1;
      while (index < lines.length) {
        const candidate = lines[index] as string;
        const closing = /^ {0,3}(`{3,}|~{3,})[ \t]*$/.exec(candidate);
        if (closing != null && closing[1]?.startsWith(marker[0] as string)) {
          index += 1;
          break;
        }
        content.push(candidate);
        index += 1;
      }
      blocks.push({ language: language || undefined, type: 'code', value: content.join('\n') });
      continue;
    }

    const heading = headingPattern.exec(line);
    if (heading != null) {
      const rawLevel = (heading[1] ?? '#').length;
      const rawText = (heading[2] ?? '').replace(/[ \t]+#+[ \t]*$/, '');
      const children = parseInline(rawText);
      const base = slugify(inlineText(children));
      const count = (headingIds.get(base) ?? 0) + 1;
      headingIds.set(base, count);
      blocks.push({
        children,
        id: count === 1 ? `md-${base}` : `md-${base}-${count}`,
        level: Math.min(6, headingLevelStart + rawLevel - 1),
        type: 'heading',
      });
      index += 1;
      continue;
    }

    if (thematicBreakPattern.test(line)) {
      blocks.push({ type: 'hr' });
      index += 1;
      continue;
    }

    if (blockquotePattern.test(line)) {
      const inner: string[] = [];
      while (index < lines.length) {
        const candidate = lines[index] as string;
        const quote = blockquotePattern.exec(candidate);
        if (quote == null) break;
        inner.push(quote[1] ?? '');
        index += 1;
      }
      blocks.push({ children: parseBlocks(inner, headingLevelStart, headingIds), type: 'blockquote' });
      continue;
    }

    const unordered = unorderedItemPattern.exec(line);
    const ordered = orderedItemPattern.exec(line);
    if (unordered != null || ordered != null) {
      const isOrdered = ordered != null;
      const start = isOrdered ? Number.parseInt(ordered?.[2] ?? '1', 10) : 1;
      const items: MarkdownBlock[][] = [];
      const baseIndent = (unordered?.[1] ?? ordered?.[1] ?? '').length;
      const markerWidth = isOrdered
        ? (ordered?.[2]?.length ?? 1) + (ordered?.[3]?.length ?? 1) + (ordered?.[4]?.length ?? 1)
        : (unordered?.[2]?.length ?? 1);

      while (index < lines.length) {
        if ((lines[index] as string).trim().length === 0) {
          let lookahead = index + 1;
          while (lookahead < lines.length && (lines[lookahead] as string).trim().length === 0) {
            lookahead += 1;
          }
          const candidate = lines[lookahead] ?? '';
          const candidateUnordered = unorderedItemPattern.exec(candidate);
          const candidateOrdered = orderedItemPattern.exec(candidate);
          const candidateIndent = (candidateUnordered?.[1] ?? candidateOrdered?.[1] ?? '').length;
          const candidateIsItem = isOrdered ? candidateOrdered != null : candidateUnordered != null;
          if (candidateIsItem && candidateIndent === baseIndent) {
            index = lookahead;
            continue;
          }
          break;
        }
        const current = lines[index] as string;
        const currentUnordered = unorderedItemPattern.exec(current);
        const currentOrdered = orderedItemPattern.exec(current);
        const currentIndent = (currentUnordered?.[1] ?? currentOrdered?.[1] ?? '').length;
        const matchesUnordered = isOrdered ? currentOrdered != null : currentUnordered != null;
        if (!matchesUnordered || currentIndent !== baseIndent) break;

        const firstContent = isOrdered
          ? (currentOrdered?.[5] ?? '')
          : (currentUnordered?.[3] ?? '');
        const itemLines: string[] = [firstContent];
        index += 1;
        while (index < lines.length) {
          const candidate = lines[index] as string;
          const nextUnordered = unorderedItemPattern.exec(candidate);
          const nextOrdered = orderedItemPattern.exec(candidate);
          const nextIndent = (nextUnordered?.[1] ?? nextOrdered?.[1] ?? '').length;
          const nextIsItem = isOrdered ? nextOrdered != null : nextUnordered != null;
          if (nextIsItem && nextIndent <= baseIndent) break;
          if (candidate.trim().length === 0) {
            const after = lines[index + 1] ?? '';
            const afterUnordered = unorderedItemPattern.exec(after);
            const afterOrdered = orderedItemPattern.exec(after);
            const afterIndent = (afterUnordered?.[1] ?? afterOrdered?.[1] ?? '').length;
            if (after.trim().length === 0 || (!after.startsWith(' ') && !after.startsWith('\t'))) break;
            if (afterIndent <= baseIndent && (afterUnordered != null || afterOrdered != null)) break;
            itemLines.push('');
            index += 1;
            continue;
          }
          if (nextIsItem) {
            itemLines.push(candidate.slice(Math.min(nextIndent, markerWidth + baseIndent)));
            index += 1;
            continue;
          }
          itemLines.push(candidate.replace(new RegExp(`^ {0,${markerWidth + baseIndent}}`), ''));
          index += 1;
        }
        items.push(parseBlocks(itemLines, headingLevelStart, headingIds));
      }

      blocks.push({ items, ordered: isOrdered, start, type: 'list' });
      continue;
    }

    if (line.includes('|') && tableDelimiterPattern.test(lines[index + 1] ?? '')) {
      const header = splitTableRow(line);
      const align = splitTableRow(lines[index + 1] ?? '').map(parseAlignCell);
      index += 2;
      const rows: MarkdownInline[][][] = [];
      while (index < lines.length) {
        const candidate = lines[index] as string;
        if (candidate.trim().length === 0 || !candidate.includes('|')) break;
        rows.push(splitTableRow(candidate).map((cell) => parseInline(cell)));
        index += 1;
      }
      blocks.push({ align, header: header.map((cell) => parseInline(cell)), rows, type: 'table' });
      continue;
    }

    const paragraph: string[] = [line.trim()];
    index += 1;
    while (index < lines.length) {
      const candidate = lines[index] as string;
      if (candidate.trim().length === 0) break;
      if (isBlockStart(lines, index)) break;
      paragraph.push(candidate.trim());
      index += 1;
    }
    blocks.push({ children: parseInline(paragraph.join(' ')), type: 'paragraph' });
  }

  return blocks;
}

interface MarkdownRenderContext {
  density: MarkdownDensity;
  onLinkClick?: MarkdownProps['onLinkClick'];
}

function renderInline(nodes: MarkdownInline[], context: MarkdownRenderContext): React.ReactNode[] {
  return nodes.map((node, index) => {
    switch (node.type) {
      case 'text':
        return <React.Fragment key={index}>{node.value}</React.Fragment>;
      case 'code':
        return (
          <code
            className="kynthos-markdown-code k:rounded-chip k:bg-inset k:px-1 k:py-0.5 k:font-mono k:text-ink"
            data-slot="markdown-inline-code"
            key={index}
          >
            {node.value}
          </code>
        );
      case 'strong':
        return <strong key={index}>{renderInline(node.children, context)}</strong>;
      case 'em':
        return <em key={index}>{renderInline(node.children, context)}</em>;
      case 'link':
        return (
          <a
            className="kynthos-markdown-link k:rounded-chip k:text-accent-ink k:underline k:underline-offset-2 k:hover:no-underline k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent"
            href={node.href}
            key={index}
            rel={/^https?:/i.test(node.href) ? 'noopener noreferrer' : undefined}
            title={node.title}
            onClick={(event) => {
              const result = context.onLinkClick?.(node.href, event);
              if (result === false) event.preventDefault();
            }}
          >
            {renderInline(node.children, context)}
          </a>
        );
      default:
        return null;
    }
  });
}

function renderBlocks(blocks: MarkdownBlock[], context: MarkdownRenderContext): React.ReactNode[] {
  const paragraphMargin = context.density === 'compact' ? 'k:my-2' : 'k:my-3';
  return blocks.map((block, index) => {
    switch (block.type) {
      case 'heading': {
        const Heading = `h${block.level}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
        // h1–h3 建立层级；h4–h6 仍保留可辨认的层级：h4 16px semibold、
        // h5 16px medium、h6 14px semibold。此前 h4–h6 全部退化为 14px
        // 正文，和段落完全同字号同字重。
        const sizeClasses =
          block.level === 1
            ? 'k:text-xl'
            : block.level === 2
              ? 'k:text-lg'
              : block.level === 3
                ? 'k:text-base'
                : block.level === 6
                  ? 'k:text-sm'
                  : 'k:text-base';
        const weightClasses = block.level === 5 ? 'k:font-medium' : 'k:font-semibold';
        const spacingClasses = block.level === 6 ? 'k:mt-4 k:mb-1.5' : 'k:mt-5 k:mb-2';
        return (
          <Heading
            className={cn(
              'kynthos-markdown-heading k:scroll-mt-20 k:text-ink',
              spacingClasses,
              weightClasses,
              sizeClasses,
            )}
            data-heading-level={block.level}
            data-slot="markdown-heading"
            id={block.id}
            key={index}
          >
            {renderInline(block.children, context)}
          </Heading>
        );
      }
      case 'paragraph':
        return (
          <p className={cn('kynthos-markdown-paragraph k:text-ink', paragraphMargin)} key={index}>
            {renderInline(block.children, context)}
          </p>
        );
      case 'list': {
        const List = block.ordered ? 'ol' : 'ul';
        return (
          <List
            className={cn(
              'kynthos-markdown-list k:my-3 k:ps-5 k:text-ink',
              block.ordered ? 'k:list-decimal' : 'k:list-disc',
            )}
            key={index}
            start={block.ordered && block.start !== 1 ? block.start : undefined}
          >
            {block.items.map((item, itemIndex) => (
              <li className="k:my-1 k:ps-1" key={itemIndex}>
                {item.map((child, childIndex) =>
                  child.type === 'paragraph' ? (
                    <React.Fragment key={childIndex}>
                      {renderInline(child.children, context)}
                    </React.Fragment>
                  ) : (
                    <React.Fragment key={childIndex}>{renderBlocks([child], context)}</React.Fragment>
                  ),
                )}
              </li>
            ))}
          </List>
        );
      }
      case 'code':
        return (
          <pre
            className="kynthos-markdown-pre k:my-3 k:overflow-x-auto k:rounded-card k:border k:border-line k:bg-inset k:p-3"
            data-slot="markdown-code-block"
            key={index}
          >
            <code
              className="k:font-mono k:text-xs k:text-ink"
              data-language={block.language}
              data-slot="markdown-code"
            >
              {block.value}
            </code>
          </pre>
        );
      case 'blockquote':
        return (
          <Blockquote key={index}>{renderBlocks(block.children, context)}</Blockquote>
        );
      case 'hr':
        return (
          <hr
            className="kynthos-markdown-hr k:my-4 k:border-0 k:border-t k:border-line"
            key={index}
          />
        );
      case 'table':
        return (
          <div className="kynthos-markdown-table k:my-3" key={index}>
            <Table density="compact" dividers="rows">
              <TableHeader>
                <TableRow>
                  {block.header.map((cell, cellIndex) => (
                    <TableHeaderCell align={block.align[cellIndex] ?? 'start'} key={cellIndex}>
                      {renderInline(cell, context)}
                    </TableHeaderCell>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {block.rows.map((row, rowIndex) => (
                  <TableRow key={rowIndex}>
                    {row.map((cell, cellIndex) => (
                      <TableCell align={block.align[cellIndex] ?? 'start'} key={cellIndex}>
                        {renderInline(cell, context)}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        );
      default:
        return null;
    }
  });
}

function toLength(value: MarkdownContentWidth | undefined): string | undefined {
  if (value === undefined) return undefined;
  return typeof value === 'number' ? `${value}px` : value;
}

function Markdown({
  children,
  headingLevelStart = 1,
  density = 'default',
  contentWidth = 680,
  contentAlign = 'start',
  onLinkClick,
  className,
  style,
  ...props
}: MarkdownProps) {
  const blocks = React.useMemo(
    () => parseBlocks(children.replace(/\r\n?/g, '\n').split('\n'), headingLevelStart, new Map()),
    [children, headingLevelStart],
  );

  return (
    <div
      className={cn('kynthos-markdown k:min-w-0 k:text-sm k:leading-relaxed k:text-ink', className)}
      data-slot="markdown"
      // 视觉与排版 prop 全部反射成 data-*，主题层可以只靠属性选择器覆盖。
      data-density={density}
      data-content-align={contentAlign}
      data-content-width={String(contentWidth)}
      data-heading-level-start={headingLevelStart}
      style={style}
      {...props}
    >
      <div
        className={cn('k:min-w-0', contentAlign === 'center' && 'k:mx-auto')}
        data-slot="markdown-content"
        style={{ maxWidth: toLength(contentWidth) }}
      >
        {renderBlocks(blocks, { density, onLinkClick })}
      </div>
    </div>
  );
}

export { Markdown };
export type {
  MarkdownContentWidth,
  MarkdownDensity,
  MarkdownHeadingLevelStart,
  MarkdownProps,
};
