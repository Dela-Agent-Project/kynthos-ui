// 对比度抽查：在真实 DOM 里解析 token 的计算色，用 canvas 统一转成 sRGB。
// 这样 oklch、light-dark()、带 alpha 的 tint 都能得到浏览器实际渲染的结果。

export interface Rgba {
  r: number;
  g: number;
  b: number;
  a: number;
}

let canvas: HTMLCanvasElement | null = null;

function toRgba(color: string): Rgba {
  canvas ??= document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  let context: CanvasRenderingContext2D | null = null;
  try {
    context = canvas.getContext('2d', { willReadFrequently: true });
  } catch {
    // jsdom 没有 canvas 实现；测试环境返回黑色，真实浏览器不受影响。
    return { r: 0, g: 0, b: 0, a: 1 };
  }
  if (!context) return { r: 0, g: 0, b: 0, a: 1 };
  context.clearRect(0, 0, 1, 1);
  context.fillStyle = 'transparent';
  context.fillStyle = color;
  context.fillRect(0, 0, 1, 1);
  const [r = 0, g = 0, b = 0, a = 255] = context.getImageData(0, 0, 1, 1).data;
  return { r, g, b, a: a / 255 };
}

/** 把前景色按 alpha 合成到背景色上（背景视为不透明）。 */
export function composite(fg: Rgba, bg: Rgba): Rgba {
  const a = fg.a;
  return {
    r: fg.r * a + bg.r * (1 - a),
    g: fg.g * a + bg.g * (1 - a),
    b: fg.b * a + bg.b * (1 - a),
    a: 1,
  };
}

function channelLuminance(value: number): number {
  const c = value / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

export function luminance(color: Rgba): number {
  return (
    0.2126 * channelLuminance(color.r) +
    0.7152 * channelLuminance(color.g) +
    0.0722 * channelLuminance(color.b)
  );
}

export function contrastRatio(a: Rgba, b: Rgba): number {
  const high = Math.max(luminance(a), luminance(b));
  const low = Math.min(luminance(a), luminance(b));
  return (high + 0.05) / (low + 0.05);
}

export function readResolvedColor(variable: string): Rgba {
  if (typeof document === 'undefined') return { r: 0, g: 0, b: 0, a: 1 };
  const probe = document.createElement('span');
  probe.style.color = `var(${variable})`;
  probe.style.position = 'absolute';
  probe.style.pointerEvents = 'none';
  probe.style.opacity = '0';
  document.body.appendChild(probe);
  const color = getComputedStyle(probe).color;
  probe.remove();
  return toRgba(color);
}

/**
 * 计算两个 token 的对比度。fg / bg 是 CSS 变量名（含 --）。
 * bg 带 alpha 时按 backdropToken 衬底（tint 类通常衬在 surface 上）。
 */
export function tokenContrast(
  fgToken: string,
  bgToken: string,
  backdropToken = '--kynthos-page',
): number {
  const rawBg = readResolvedColor(bgToken);
  const backdrop = readResolvedColor(backdropToken);
  const bg = rawBg.a < 1 ? composite(rawBg, backdrop) : rawBg;
  const rawFg = readResolvedColor(fgToken);
  const fg = rawFg.a < 1 ? composite(rawFg, bg) : rawFg;
  return contrastRatio(fg, bg);
}

export interface ContrastCheck {
  fg: string;
  bg: string;
  backdrop?: string;
  label: string;
  ratio: number;
  threshold: number;
}

export function runContrastChecks(checks: ReadonlyArray<Omit<ContrastCheck, 'ratio'>>): ContrastCheck[] {
  return checks.map((check) => ({
    ...check,
    ratio: tokenContrast(check.fg, check.bg, check.backdrop),
  }));
}
