// 从 TS/TSX 源码里提取“字符串字面量的内容区间”，供 lint-styles 判断
// 哪些 token 真的出现在类名字符串里。注释、JSX 文本、模板表达式都不算。
//
// 只做词法级别扫描，不依赖 TypeScript 编译器 API（本机 TS 7 不暴露 JS API）。

export interface LiteralPart {
  /** 内容起始下标（不含引号）。 */
  start: number;
  /** 内容结束下标（不含闭引号）。 */
  end: number;
}

/** 提取所有普通字符串与模板字符串的字面量片段（模板里的 ${...} 不算）。 */
export function literalParts(text: string): LiteralPart[] {
  const parts: LiteralPart[] = [];
  let index = 0;
  while (index < text.length) {
    const quote = text[index];
    if (quote !== '"' && quote !== "'" && quote !== '`') {
      index += 1;
      continue;
    }
    let cursor = index + 1;
    let partStart = cursor;
    let closed = false;
    while (cursor < text.length) {
      const char = text[cursor];
      if (char === '\\') {
        cursor += 2;
        continue;
      }
      if (quote === '`' && char === '$' && text[cursor + 1] === '{') {
        parts.push({start: partStart, end: cursor});
        cursor += 2;
        let depth = 1;
        while (cursor < text.length && depth > 0) {
          const inner = text[cursor];
          if (inner === '\\') {
            cursor += 2;
            continue;
          }
          if (inner === '{') depth += 1;
          else if (inner === '}') depth -= 1;
          else if (inner === '"' || inner === "'" || inner === '`') {
            const nested = inner;
            cursor += 1;
            while (cursor < text.length) {
              const nestedChar = text[cursor];
              if (nestedChar === '\\') {
                cursor += 2;
                continue;
              }
              cursor += 1;
              if (nestedChar === nested) break;
            }
            continue;
          }
          cursor += 1;
        }
        partStart = cursor;
        continue;
      }
      if (char === quote) {
        parts.push({start: partStart, end: cursor});
        closed = true;
        index = cursor + 1;
        break;
      }
      if (char === '\n' && quote !== '`') break;
      cursor += 1;
    }
    if (!closed) index += 1;
  }
  return parts;
}

/** token 是否“像一个类名”：允许变体前缀、任意值括号、小数、斜杠、负号。 */
export function looksLikeClassName(token: string): boolean {
  if (!/^(?:[a-z0-9][\w-]*:)*!?-?[a-z0-9[]/.test(token)) return false;
  return /^[\w:/[\]().%!&*+=-]+$/.test(token);
}

/** 标记类：group/peer 与库的稳定类名，不是工具类但合法。 */
export function isMarkerClass(token: string): boolean {
  return (
    /^(?:k:)?(?:group|peer)(?:\/|$)/.test(token) ||
    token.startsWith('kynthos-')
  );
}
