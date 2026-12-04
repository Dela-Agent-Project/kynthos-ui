import * as React from 'react';
import { cn } from '../../lib/cn';
import {
  ChatComposerTokenElement,
  type ChatComposerToken,
} from './ChatComposerTokenElement';

// 把纯文本中的令牌值替换为内联芯片。空值忽略；没有匹配时原样输出文本，
// 因此可以对每条消息无条件使用。安全子集：只做字面匹配，不解析语法，
// 也不把令牌标签当成消息正文的替代。

export interface ChatTokenizedTextProps extends React.ComponentProps<'span'> {
  /** 含序列化令牌值的纯文本。 */
  children: string;
  /** 令牌定义；空 value 忽略，其余按字面匹配。 */
  tokens?: ChatComposerToken[];
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function renderTokenized(text: string, tokens: ChatComposerToken[]): React.ReactNode[] {
  const matchable = tokens.filter((token) => token.value.length > 0);
  if (matchable.length === 0) return [text];

  // 长值优先，避免前缀更短的令牌抢先匹配（例如 @ann 与 @anna）。
  const sorted = [...matchable].sort((a, b) => b.value.length - a.value.length);
  const byValue = new Map(sorted.map((token) => [token.value, token]));
  const pattern = sorted.map((token) => escapeRegExp(token.value)).join('|');
  const parts = text.split(new RegExp(`(${pattern})`, 'g'));
  const output: React.ReactNode[] = [];
  parts.forEach((part, index) => {
    if (part === '') return;
    const token = byValue.get(part);
    if (token == null) {
      output.push(part);
      return;
    }
    output.push(<ChatComposerTokenElement key={`${index}-${token.value}`} token={token} />);
  });
  return output;
}

function ChatTokenizedText({ children, tokens, className, ...rest }: ChatTokenizedTextProps) {
  const parts = tokens != null && tokens.length > 0 ? renderTokenized(children, tokens) : children;

  return (
    <span
      className={cn('kynthos-chat-tokenized-text k:inline', className)}
      data-slot="chat-tokenized-text"
      {...rest}
    >
      {parts}
    </span>
  );
}

export { ChatTokenizedText };
