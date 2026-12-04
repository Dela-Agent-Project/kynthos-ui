// 文档站所有代码块的语法高亮。shiki 体积大且只在需要时才用到，所以整块动态引入；
// 只打包站点真正用得到的语言与两套高对比主题，其余语言不产出 chunk；
// 用 JS 正则引擎，不引入 wasm。
// defaultColor: false 让 shiki 只写 --shiki-light / --shiki-dark 变量、不写内联色：
// 内联色的优先级高于任何样式表规则，暗色覆盖永远赢不了。明暗改由 globals.css
// 用 light-dark() 解析，跟着最近的 data-kynthos-theme 作用域走。结果按源码缓存。
type Highlighter = (code: string, lang: string) => Promise<string>;

let highlighter: Promise<Highlighter> | null = null;
const cache = new Map<string, Promise<string>>();

export function highlightCode(code: string, lang = 'tsx'): Promise<string> {
  const key = `${lang}\u0000${code}`;
  const cached = cache.get(key);
  if (cached) return cached;
  highlighter ??= (async () => {
    const [
      { createHighlighterCore },
      { createJavaScriptRegexEngine },
      tsx,
      ts,
      css,
      bash,
      json,
      light,
      dark,
    ] = await Promise.all([
      import('shiki/core'),
      import('shiki/engine/javascript'),
      import('@shikijs/langs/tsx'),
      import('@shikijs/langs/ts'),
      import('@shikijs/langs/css'),
      import('@shikijs/langs/bash'),
      import('@shikijs/langs/json'),
      import('@shikijs/themes/github-light-high-contrast'),
      import('@shikijs/themes/github-dark-high-contrast'),
    ]);
    const core = await createHighlighterCore({
      langs: [tsx.default, ts.default, css.default, bash.default, json.default],
      themes: [light.default, dark.default],
      engine: createJavaScriptRegexEngine(),
    });
    // 高对比主题：注释与关键字在站点代码底色上也要过 4.5:1。
    return (source: string, language: string) =>
      Promise.resolve(
        core.codeToHtml(source, {
          lang: language,
          themes: { light: 'github-light-high-contrast', dark: 'github-dark-high-contrast' },
          defaultColor: false,
        }),
      );
  })();
  const highlighted = highlighter.then((highlight) => highlight(code, lang));
  cache.set(key, highlighted);
  return highlighted;
}
