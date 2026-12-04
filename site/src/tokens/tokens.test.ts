// Token 架构的静态守卫：不依赖浏览器，直接在源码层面检查规矩。
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const here = import.meta.dirname;
// 唯一事实源在包里；站点的 tokens.css 只是转发。
const packageSrc = join(here, '..', '..', '..', 'packages', 'kynthos', 'src');
const tokensCss = readFileSync(join(packageSrc, 'tokens', 'tokens.css'), 'utf8');
const bridgeCss = readFileSync(join(packageSrc, 'foundations', 'tailwind-theme.css'), 'utf8');
const stripComments = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, '');

const tokenBody = stripComments(tokensCss);
const declarations = [...tokenBody.matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)].map((match) => ({
  name: `--${match[1]}`,
  value: (match[2] ?? '').trim(),
}));
const byName = new Map(declarations.map((item) => [item.name, item.value]));

const COLOR_TOKEN =
  /^--kynthos-(page|surface|inset|hover|hover-strong|ink|ink-2|ink-3|line|line-strong|line-control|field|accent|accent-hover|accent-ink|accent-tint|on-accent|success|success-tint|success-ink|on-success|warning|warning-tint|warning-ink|on-warning|danger|danger-hover|danger-tint|danger-ink|on-danger|tooltip-bg|tooltip-fg|tooltip-border|scrim|syntax-[\w-]+|shadow-color-[\w-]+|shadow-ring[\w-]*|media|on-media|paper)$/;

const FIXED_COLORS = new Set(['--kynthos-media', '--kynthos-on-media', '--kynthos-paper']);

describe('tokens.css 颜色规矩', () => {
  it('每个颜色 token 只写一个 light-dark()，不写两套 class', () => {
    const offenders = declarations.filter(({ name, value }) => {
      if (!COLOR_TOKEN.test(name)) return false;
      if (FIXED_COLORS.has(name)) return false;
      if (value.startsWith('var(--')) return false;
      return !value.includes('light-dark(');
    });
    expect(offenders).toEqual([]);
  });

  it('不使用 .dark 覆盖块或 dark: variant 机制', () => {
    expect(tokenBody).not.toContain('@custom-variant');
    expect(tokenBody).not.toMatch(/\.dark\s*\{/);
    expect(tokenBody).not.toMatch(/\.theme-light\s*\{/);
  });

  it('状态色五件套齐备（success / warning / danger）', () => {
    for (const status of ['success', 'warning', 'danger']) {
      expect(byName.has(`--kynthos-${status}`), `--kynthos-${status}`).toBe(true);
      expect(byName.has(`--kynthos-${status}-tint`), `--kynthos-${status}-tint`).toBe(true);
      expect(byName.has(`--kynthos-${status}-ink`), `--kynthos-${status}-ink`).toBe(true);
      expect(byName.has(`--kynthos-on-${status}`), `--kynthos-on-${status}`).toBe(true);
    }
  });

  it('明暗切换靠 color-scheme 属性，且有局部作用域', () => {
    expect(tokenBody).toContain("[data-kynthos-theme='light']");
    expect(tokenBody).toContain("[data-kynthos-theme='dark']");
    expect(tokenBody).toContain('[data-kynthos-brand]');
  });

  it('控件高度六档与圆角四档存在', () => {
    for (const size of ['2xs', 'xs', 'sm', 'md', 'lg', 'xl']) {
      expect(byName.has(`--kynthos-size-${size}`), `--kynthos-size-${size}`).toBe(true);
    }
    for (const radius of ['chip', 'control', 'card', 'window']) {
      expect(byName.has(`--kynthos-radius-${radius}`), `--kynthos-radius-${radius}`).toBe(true);
    }
  });
});

// OKLCH → 线性 sRGB → 相对亮度；只解析 tokens.css 里实际出现的
// `oklch(L C H)`（无百分比、无 alpha），够用来守 ink-3 on field。
function oklchLuminance(value: string): number {
  const match = value.match(/oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\)/);
  if (!match) throw new Error(`无法解析颜色：${value}`);
  const [l = 0, c = 0, h = 0] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const hue = (h * Math.PI) / 180;
  const a = c * Math.cos(hue);
  const b = c * Math.sin(hue);
  const l_ = l + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = l - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = l - 0.0894841775 * a - 1.291485548 * b;
  const l3 = l_ ** 3;
  const m3 = m_ ** 3;
  const s3 = s_ ** 3;
  const clamp = (channel: number) => Math.min(1, Math.max(0, channel));
  const r = clamp(4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3);
  const g = clamp(-1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3);
  const blue = clamp(-0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3);
  return 0.2126 * r + 0.7152 * g + 0.0722 * blue;
}

function contrastOf(fg: string, bg: string): number {
  const high = Math.max(oklchLuminance(fg), oklchLuminance(bg));
  const low = Math.min(oklchLuminance(fg), oklchLuminance(bg));
  return (high + 0.05) / (low + 0.05);
}

const defaultTokenBlock =
  tokenBody.match(
    /:root,\s*\n\s*\[data-kynthos-theme\],\s*\n\s*\[data-kynthos-brand\]\s*\{([\s\S]*?)\n\s*\}/,
  )?.[1] ?? '';
const brandTokenBlocks: Array<{ brand: string; body: string }> = [
  { brand: 'dela', body: defaultTokenBlock },
  ...Array.from(
    tokenBody.matchAll(/\[data-kynthos-brand='(\w+)'\]\s*\{([\s\S]*?)\n\s*\}/g),
    (match) => ({
      brand: match[1] ?? '',
      body: match[2] ?? '',
    }),
  ),
];

function lightDarkPair(body: string, token: string): [string, string] {
  const pattern = new RegExp(
    `--kynthos-${token}:\\s*light-dark\\((oklch\\([^)]*\\)),\\s*(oklch\\([^)]*\\))\\)`,
  );
  const match = body.match(pattern);
  if (!match?.[1] || !match[2]) throw new Error(`${token} 不是 light-dark 双值`);
  return [match[1], match[2]];
}

describe('颜色 token 对比度地板', () => {
  it('ink-3 on field 在三套品牌、明暗两态都 ≥4.5:1', () => {
    expect(brandTokenBlocks.map(({ brand }) => brand)).toEqual([
      'dela',
      'delight',
      'graphite',
      'aurora',
      'ember',
      'moss',
      'sand',
    ]);
    for (const { brand, body } of brandTokenBlocks) {
      const ink = lightDarkPair(body, 'ink-3');
      const field = lightDarkPair(body, 'field');
      for (const [theme, index] of [['light', 0], ['dark', 1]] as const) {
        const ratio = contrastOf(ink[index], field[index]);
        expect(ratio, `${brand} ${theme}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it('ProgressBar 四种 tone 对 surface 轨道在明暗两态都 ≥3:1', () => {
    const pairFor = (body: string, token: string) => {
      try {
        return lightDarkPair(body, token);
      } catch {
        // success / warning / danger 只在默认品牌块里定义。
        return lightDarkPair(defaultTokenBlock, token);
      }
    };
    for (const { brand, body } of brandTokenBlocks) {
      const surface = pairFor(body, 'surface');
      for (const tone of ['accent', 'success', 'warning', 'danger']) {
        const fill = pairFor(body, tone);
        for (const [theme, index] of [['light', 0], ['dark', 1]] as const) {
          const ratio = contrastOf(fill[index], surface[index]);
          expect(ratio, `${brand} ${theme} ${tone}`).toBeGreaterThanOrEqual(3);
        }
      }
    }
  });
});

describe('Tailwind 桥接', () => {
  it('桥接里引用的每个 token 都在 tokens.css 或主题文件自身有定义', () => {
    const bridgeBody = stripComments(bridgeCss);
    const bridgeDeclarations = new Set(
      [...bridgeBody.matchAll(/--([\w-]+)\s*:/g)].map((match) => `--${match[1]}`),
    );
    const refs = [...bridgeBody.matchAll(/var\((--[\w-]+)\)/g)].map((match) => match[1]);
    const missing = [...new Set(refs)].filter((name) => name && !byName.has(name) && !bridgeDeclarations.has(name));
    expect(missing).toEqual([]);
  });
});
