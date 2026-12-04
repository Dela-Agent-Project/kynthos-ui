// 文档站展示用的代码示例。集中放这里，lint 对展示内容豁免裸色值检查，
// 样式代码本身仍然受同一套规则约束。

export const TOKEN_EXAMPLE = `/* tokens.css */
:root {
  --kynthos-accent: light-dark(oklch(0.56 0.19 255), oklch(0.78 0.13 253));
  --kynthos-on-accent: light-dark(oklch(0.995 0.002 90), oklch(0.2 0.01 260));
}

/* Components consume tokens, never raw colors */
<button className="k:bg-accent k:text-on-accent k:hover:bg-accent-hover" />`;

export const BRAND_EXAMPLE = `/* tokens.css: default brand */
:root {
  --kynthos-page: light-dark(oklch(0.985 0.001 286.376), oklch(0.209 0.004 264.477));
  --kynthos-accent: light-dark(oklch(0.56 0.19 255), oklch(0.78 0.13 253));
}

/* Another brand changes values, not names */
[data-kynthos-brand='delight'] {
  --kynthos-page: light-dark(oklch(0.976 0.014 85), oklch(0.205 0.008 65));
  --kynthos-accent: light-dark(oklch(0.58 0.16 28), oklch(0.78 0.12 30));
}`;

export const MONO_EXAMPLE = 'oklch(0.56 0.19 255)';
