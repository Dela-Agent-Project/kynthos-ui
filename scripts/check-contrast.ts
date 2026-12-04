// 对比度地板检查：直接解析 tokens.css 的 light-dark() 双值，
// 对每个品牌（默认品牌的 :root 块 + 每个 [data-kynthos-brand] 块）、
// 明暗两态计算 WCAG 对比度。不依赖浏览器，Node 24 直接运行。
//
// 阈值：正文文字 4.5:1；大字/非文本（填充、控件边界、焦点环）3:1。
// 颜色可能是 oklch(L C H / alpha)，tint 类需要先合成到 page 上。
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const tokensPath = join(import.meta.dirname, '..', 'packages', 'kynthos', 'src', 'tokens', 'tokens.css');
const css = readFileSync(tokensPath, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

interface Rgba {
  r: number;
  g: number;
  b: number;
  a: number;
}

/** OKLCH 或 #hex → 线性 sRGB → sRGB（gamma）。半透明色按浏览器行为在 sRGB 空间合成。 */
function parseColor(input: string): Rgba {
  const hex = input.trim().match(/^#([\da-f]{3}|[\da-f]{6})$/i);
  if (hex?.[1] != null) {
    const raw = hex[1];
    const full = raw.length === 3 ? raw.replaceAll(/(.)/g, '$1$1') : raw;
    return {
      r: Number.parseInt(full.slice(0, 2), 16) / 255,
      g: Number.parseInt(full.slice(2, 4), 16) / 255,
      b: Number.parseInt(full.slice(4, 6), 16) / 255,
      a: 1,
    };
  }
  const match = input.match(
    /oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*(?:\/\s*([\d.]+)\s*)?\)/,
  );
  if (!match) throw new Error(`无法解析颜色：${input}`);
  const l = Number(match[1]);
  const c = Number(match[2]);
  const h = Number(match[3]);
  const alpha = match[4] == null ? 1 : Number(match[4]);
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
  const toGamma = (channel: number) =>
    channel <= 0.0031308 ? 12.92 * channel : 1.055 * channel ** (1 / 2.4) - 0.055;
  return {
    r: toGamma(clamp(4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3)),
    g: toGamma(clamp(-1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3)),
    b: toGamma(clamp(-0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3)),
    a: alpha,
  };
}

function composite(fg: Rgba, bg: Rgba): Rgba {
  return {
    r: fg.r * fg.a + bg.r * (1 - fg.a),
    g: fg.g * fg.a + bg.g * (1 - fg.a),
    b: fg.b * fg.a + bg.b * (1 - fg.a),
    a: 1,
  };
}

function luminance(color: Rgba): number {
  const channel = (value: number) =>
    value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  return (
    0.2126 * channel(color.r) + 0.7152 * channel(color.g) + 0.0722 * channel(color.b)
  );
}

function ratio(fg: Rgba, bg: Rgba): number {
  const high = Math.max(luminance(fg), luminance(bg));
  const low = Math.min(luminance(fg), luminance(bg));
  return (high + 0.05) / (low + 0.05);
}

/** 解析 :root,[data-kynthos-theme],[data-kynthos-brand] 与各品牌块。 */
function parseBrandBlocks(source: string): Array<{ brand: string; body: string }> {
  const blocks: Array<{ brand: string; body: string }> = [];
  // 默认品牌由多个共享块组成（surface/文字一块、syntax 一块），拼成同一个 body。
  const shared = [...source.matchAll(/:root,\s*\n\s*\[data-kynthos-theme\],\s*\n\s*\[data-kynthos-brand\]\s*\{([\s\S]*?)\n\s*\}/g)]
    .map((match) => match[1] ?? '')
    .join('\n');
  blocks.push({ brand: 'dela', body: shared });
  for (const match of source.matchAll(/\[data-kynthos-brand='(\w+)'\]\s*\{([\s\S]*?)\n\s*\}/g)) {
    blocks.push({ brand: match[1] ?? '', body: match[2] ?? '' });
  }
  return blocks;
}

function matchPair(body: string, token: string): [string, string] | null {
  const at = body.indexOf(`--kynthos-${token}:`);
  if (at < 0) return null;
  const open = body.indexOf('light-dark(', at);
  if (open < 0) return null;
  // light-dark() 的两个参数自身可能带括号（oklch(...)），按深度配平地找结尾与逗号。
  let depth = 0;
  let end = -1;
  for (let index = open + 'light-dark('.length - 1; index < body.length; index += 1) {
    if (body[index] === '(') depth += 1;
    else if (body[index] === ')') {
      depth -= 1;
      if (depth === 0) {
        end = index;
        break;
      }
    }
  }
  if (end < 0) return null;
  const inner = body.slice(open + 'light-dark('.length, end);
  let innerDepth = 0;
  let split = -1;
  for (let index = 0; index < inner.length; index += 1) {
    if (inner[index] === '(') innerDepth += 1;
    else if (inner[index] === ')') innerDepth -= 1;
    else if (inner[index] === ',' && innerDepth === 0) {
      split = index;
      break;
    }
  }
  if (split < 0) return null;
  return [inner.slice(0, split).trim(), inner.slice(split + 1).trim()];
}

/** 品牌块可以只覆盖部分 token；缺省回落到默认品牌块。 */
function tokenPair(body: string, defaultBody: string, token: string): [string, string] {
  const pair = matchPair(body, token) ?? matchPair(defaultBody, token);
  if (pair == null) throw new Error(`缺少 light-dark 双值：--kynthos-${token}`);
  return pair;
}

interface Rule {
  fg: string;
  bg: string;
  threshold: number;
  label: string;
}

const RULES: Rule[] = [
  { fg: 'ink', bg: 'page', threshold: 4.5, label: 'ink / page' },
  { fg: 'ink', bg: 'surface', threshold: 4.5, label: 'ink / surface' },
  { fg: 'ink', bg: 'field', threshold: 4.5, label: 'ink / field' },
  { fg: 'ink-2', bg: 'page', threshold: 4.5, label: 'ink-2 / page' },
  { fg: 'ink-2', bg: 'surface', threshold: 4.5, label: 'ink-2 / surface' },
  // 选中态控件（secondary 按钮、当前导航项）底色是 hover-strong：ink-3 在上面
  // 只有 4.2:1，所以这类表面上的次要文字必须是 ink-2 或更深。
  { fg: 'ink', bg: 'hover-strong', threshold: 4.5, label: 'ink / hover-strong' },
  { fg: 'ink-2', bg: 'hover-strong', threshold: 4.5, label: 'ink-2 / hover-strong' },
  { fg: 'ink-3', bg: 'page', threshold: 4.5, label: 'ink-3 / page' },
  { fg: 'ink-3', bg: 'surface', threshold: 4.5, label: 'ink-3 / surface' },
  { fg: 'ink-3', bg: 'field', threshold: 4.5, label: 'ink-3 / field' },
  // inset（代码块、内嵌面板）比 surface 更深或更浅，三档文字都要单独确认。
  { fg: 'ink', bg: 'inset', threshold: 4.5, label: 'ink / inset' },
  { fg: 'ink-2', bg: 'inset', threshold: 4.5, label: 'ink-2 / inset' },
  { fg: 'ink-3', bg: 'inset', threshold: 4.5, label: 'ink-3 / inset' },
  // syntax-bg 是代码块的专用底色（文档站示例源码与 CodeSample 都用它），
  // 文件名行与行号是 ink-3，必须在它上面也过 4.5:1。
  { fg: 'ink', bg: 'syntax-bg', threshold: 4.5, label: 'ink / syntax-bg' },
  { fg: 'ink-2', bg: 'syntax-bg', threshold: 4.5, label: 'ink-2 / syntax-bg' },
  { fg: 'ink-3', bg: 'syntax-bg', threshold: 4.5, label: 'ink-3 / syntax-bg' },
  { fg: 'accent-ink', bg: 'page', threshold: 4.5, label: 'accent-ink / page' },
  { fg: 'accent-ink', bg: 'surface', threshold: 4.5, label: 'accent-ink / surface' },
  { fg: 'accent-ink', bg: 'accent-tint', threshold: 4.5, label: 'accent-ink / accent-tint' },
  { fg: 'success-ink', bg: 'page', threshold: 4.5, label: 'success-ink / page' },
  { fg: 'success-ink', bg: 'success-tint', threshold: 4.5, label: 'success-ink / success-tint' },
  { fg: 'warning-ink', bg: 'page', threshold: 4.5, label: 'warning-ink / page' },
  { fg: 'warning-ink', bg: 'warning-tint', threshold: 4.5, label: 'warning-ink / warning-tint' },
  { fg: 'danger-ink', bg: 'page', threshold: 4.5, label: 'danger-ink / page' },
  { fg: 'danger-ink', bg: 'danger-tint', threshold: 4.5, label: 'danger-ink / danger-tint' },
  { fg: 'on-accent', bg: 'accent', threshold: 4.5, label: 'on-accent / accent' },
  { fg: 'on-accent', bg: 'accent-hover', threshold: 4.5, label: 'on-accent / accent-hover' },
  { fg: 'on-success', bg: 'success', threshold: 4.5, label: 'on-success / success' },
  { fg: 'on-warning', bg: 'warning', threshold: 4.5, label: 'on-warning / warning' },
  { fg: 'on-danger', bg: 'danger', threshold: 4.5, label: 'on-danger / danger' },
  { fg: 'on-danger', bg: 'danger-hover', threshold: 4.5, label: 'on-danger / danger-hover' },
  { fg: 'tooltip-fg', bg: 'tooltip-bg', threshold: 4.5, label: 'tooltip-fg / tooltip-bg' },
  { fg: 'selection-fg', bg: 'selection-bg', threshold: 4.5, label: 'selection-fg / selection-bg' },
  { fg: 'accent', bg: 'surface', threshold: 3, label: 'accent / surface' },
  { fg: 'success', bg: 'surface', threshold: 3, label: 'success / surface' },
  { fg: 'warning', bg: 'surface', threshold: 3, label: 'warning / surface' },
  { fg: 'danger', bg: 'surface', threshold: 3, label: 'danger / surface' },
  { fg: 'line-control', bg: 'field', threshold: 3, label: 'line-control / field' },
  { fg: 'line-control', bg: 'surface', threshold: 3, label: 'line-control / surface' },
];

const brands = parseBrandBlocks(css);
const defaultBody = brands[0]?.body ?? '';
const failures: string[] = [];
const rows: string[] = [];

/** 半透明背景（tint、scrim、halo）合成到真实底色上；page / surface / field 三种底色都要查。 */
const BACKDROPS = ['page', 'surface', 'field'] as const;

for (const { brand, body } of brands) {
  for (const [theme, index] of [['light', 0], ['dark', 1]] as const) {
    const pairs = new Map<string, Rgba>();
    const resolveToken = (token: string): Rgba => {
      const cached = pairs.get(token);
      if (cached) return cached;
      const value = parseColor(tokenPair(body, defaultBody, token)[index] ?? '');
      pairs.set(token, value);
      return value;
    };
    // 底色自身也可能是半透明的，逐层合成到 page 上。
    const page = resolveToken('page');
    const backdrops = BACKDROPS.map((name) => {
      const raw = resolveToken(name);
      return { name, color: raw.a < 1 ? composite(raw, page) : raw };
    });
    for (const rule of RULES) {
      const rawBg = resolveToken(rule.bg);
      const rawFg = resolveToken(rule.fg);
      // 半透明背景落在 page / surface / field 上呈现的颜色不同，逐个合成后检查；
      // 不透明背景只有一种结果。
      const targets =
        rawBg.a < 1
          ? backdrops.map(({ name, color }) => ({
              label: `${rule.label} @${name}`,
              bg: composite(rawBg, color),
            }))
          : [{ label: rule.label, bg: rawBg }];
      for (const target of targets) {
        const fg = rawFg.a < 1 ? composite(rawFg, target.bg) : rawFg;
        const value = ratio(fg, target.bg);
        const ok = value >= rule.threshold;
        rows.push(
          `${ok ? 'ok  ' : 'FAIL'} ${brand.padEnd(9)} ${theme.padEnd(5)} ${target.label.padEnd(40)} ${value.toFixed(2)} (>= ${rule.threshold})`,
        );
        if (!ok) {
          failures.push(
            `${brand} ${theme} ${target.label}: ${value.toFixed(2)} < ${rule.threshold}`,
          );
        }
      }
    }
  }
}

if (process.argv.includes('--verbose')) {
  console.log(rows.join('\n'));
}

if (failures.length > 0) {
  console.error(`对比度地板未通过：${failures.length} 项`);
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}

console.log(
  `对比度地板通过：${brands.length} 个品牌（${brands.map(({ brand }) => brand).join('、')}）× 明暗两态，${rows.length} 个检查点。`,
);
