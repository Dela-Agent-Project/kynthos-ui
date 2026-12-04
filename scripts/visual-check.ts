// 视觉检查：真浏览器截图 + 布局溢出 + 文本对比度抽查。
// 用法：
//   node scripts/visual-check.ts --batch phase1
//   node scripts/visual-check.ts --batch batch1 --brand graphite --routes /components,/components/button
// 截图与报告落在 research/screenshots/<batch>/<brand>/（research/ 不进仓库）。
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { join } from 'node:path';
import { chromium } from 'playwright';
import type { Locator, Page } from 'playwright';
import { preview } from 'vite';

const args = process.argv.slice(2);
function arg(name: string, fallback?: string): string | undefined {
  const index = args.indexOf(`--${name}`);
  return index >= 0 ? args[index + 1] : fallback;
}

const batch = arg('batch', 'ad-hoc') ?? 'ad-hoc';
const brand = arg('brand', 'dela') ?? 'dela';
// 品牌清单从 token 源读取，新增品牌不需要再改这里。
const tokenCss = readFileSync(
  join(import.meta.dirname, '..', 'packages', 'kynthos', 'src', 'tokens', 'tokens.css'),
  'utf8',
);
const KNOWN_BRANDS = [
  'dela',
  ...new Set(
    [...tokenCss.matchAll(/\[data-kynthos-brand='(\w+)'\]/g)].map((match) => match[1] ?? ''),
  ),
];
if (!KNOWN_BRANDS.includes(brand)) {
  throw new Error(`未知品牌：${brand}（${KNOWN_BRANDS.join(' / ')}）`);
}
const routesArg = arg('routes');
const routes = routesArg
  ? routesArg.split(',').map((route) => route.trim()).filter(Boolean)
  : ['/', '/components', '/tokens', '/foundations', '/themes', '/changelog'];

const outDir = join(import.meta.dirname, '..', 'research', 'screenshots', batch, brand);
mkdirSync(outDir, { recursive: true });

// 先挑一个空闲端口，避免与残留的 preview 进程或并行检查撞端口。
// 不用 listen(0)：系统可能分到 6665 这类 Chromium 明确封锁的端口
// （ERR_UNSAFE_PORT），预检本身会通过，但浏览器拒绝访问。固定落在
// 4200–4799 这个不在封锁表里的区间，并在使用前实际绑定一次确认可用。
const previewPort = await new Promise<number>((resolvePort, rejectPort) => {
  let attempts = 0;
  const tryPort = () => {
    attempts += 1;
    if (attempts > 20) {
      rejectPort(new Error('找不到可用的 preview 端口（4200–4799）'));
      return;
    }
    const port = 4200 + Math.floor(Math.random() * 600);
    const probe = createServer();
    probe.once('error', tryPort);
    probe.listen(port, '127.0.0.1', () => {
      probe.close(() => resolvePort(port));
    });
  };
  tryPort();
});
const server = await preview({
  configFile: join(import.meta.dirname, '..', 'vite.config.ts'),
  preview: { host: '127.0.0.1', port: previewPort, strictPort: true },
});
const base = `http://127.0.0.1:${previewPort}`;
const browser = await chromium.launch();

interface Failure {
  route: string;
  theme: string;
  width: number | 'state';
  kind: 'overflow' | 'console' | 'contrast' | 'focus' | 'portal' | 'target' | 'semantics';
  detail: string;
}

const failures: Failure[] = [];
// 记录每次写入；同名文件在明暗两轮会被覆盖，报告用 Set 去重后计数。
const shots: string[] = [];
let pageChecked = 0;
let frameChecked = 0;

const viewports = [
  { width: 1120, height: 900, label: 'desktop' },
  { width: 375, height: 812, label: 'mobile' },
] as const;

// 页面内对比度抽查：只检查直接包含文字的元素，背景按祖先链合成。
// scopeSelector 为空时查整个 body；状态截图传入演示帧，避免重复报同一处。
const contrastAudit = (scopeSelector: string | null) => {
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  const context = canvas.getContext('2d', { willReadFrequently: true });

  const toRgba = (color: string) => {
    if (!context) return null;
    context.clearRect(0, 0, 1, 1);
    context.fillStyle = 'rgba(0,0,0,0)';
    context.fillStyle = color;
    context.fillRect(0, 0, 1, 1);
    const data = context.getImageData(0, 0, 1, 1).data;
    return { r: data[0] ?? 0, g: data[1] ?? 0, b: data[2] ?? 0, a: (data[3] ?? 255) / 255 };
  };

  const composite = (fg: any, bg: any) => ({
    r: fg.r * fg.a + bg.r * (1 - fg.a),
    g: fg.g * fg.a + bg.g * (1 - fg.a),
    b: fg.b * fg.a + bg.b * (1 - fg.a),
    a: 1,
  });

  const luminance = (color: any) => {
    const channel = (value: number) => {
      const c = value / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * channel(color.r) + 0.7152 * channel(color.g) + 0.0722 * channel(color.b);
  };

  const ratio = (a: any, b: any) => {
    const high = Math.max(luminance(a), luminance(b));
    const low = Math.min(luminance(a), luminance(b));
    return (high + 0.05) / (low + 0.05);
  };

  const problems: string[] = [];
  let checked = 0;
  const root = scopeSelector
    ? document.querySelector<HTMLElement>(scopeSelector)
    : document.body;
  if (!root) return { checked, problems: [`找不到检查范围：${scopeSelector ?? 'body'}`] };

  // 透明元素会被祖先 opacity 整体淡化；文字和底色一起算，才抓得到
  // “hover 降透明度导致对比度掉到 4.5:1 以下”这类问题。
  const white = { r: 255, g: 255, b: 255, a: 1 };
  const bodyBgRaw = toRgba(getComputedStyle(document.body).backgroundColor);
  const pageBase = bodyBgRaw
    ? bodyBgRaw.a >= 1
      ? bodyBgRaw
      : composite(bodyBgRaw, white)
    : white;
  // 局部帧的底色才是 opacity 合成时的衬底；用 body 会在暗页/亮帧下算错。
  const rootBgRaw = toRgba(getComputedStyle(root).backgroundColor);
  const base =
    rootBgRaw && rootBgRaw.a >= 0.999
      ? rootBgRaw
      : rootBgRaw && rootBgRaw.a > 0
        ? composite(rootBgRaw, pageBase)
        : pageBase;
  const opacityOf = (element: Element) => {
    let value = 1;
    for (let node: Element | null = element; node; node = node.parentElement) {
      const opacity = Number(getComputedStyle(node).opacity);
      if (Number.isFinite(opacity)) value *= opacity;
    }
    return value;
  };
  const faded = (color: any, opacity: number) => ({
    r: color.r * opacity + base.r * (1 - opacity),
    g: color.g * opacity + base.g * (1 - opacity),
    b: color.b * opacity + base.b * (1 - opacity),
    a: 1,
  });

  const inspect = (element: HTMLElement, fgRaw: any, text: string, source: string) => {
    const style = getComputedStyle(element);
    const opacity = opacityOf(element);
    if (opacity === 0) return;
    const chain: any[] = [];
    let cursor: HTMLElement | null = element;
    while (cursor) {
      const bgRaw = toRgba(getComputedStyle(cursor).backgroundColor);
      if (bgRaw && bgRaw.a > 0) chain.push(bgRaw);
      cursor = cursor.parentElement;
    }
    let bg = { ...base };
    for (let index = chain.length - 1; index >= 0; index -= 1) bg = composite(chain[index], bg);
    const fg = fgRaw.a < 1 ? composite(fgRaw, bg) : fgRaw;
    const value = ratio(faded(fg, opacity), faded(bg, opacity));
    const size = Number.parseFloat(style.fontSize);
    const weight = Number(style.fontWeight) || 400;
    const large = size >= 24 || (size >= 18.66 && weight >= 700);
    const threshold = large ? 3 : 4.5;
    checked += 1;
    if (value < threshold) {
      const label = `${element.tagName.toLowerCase()}.${(element.className || '').toString().split(/\s+/).slice(0, 2).join('.')}`;
      problems.push(
        `${source}${label} “${text.slice(0, 24)}” ${value.toFixed(2)}:1 < ${threshold}:1（${size}px/${weight}）`,
      );
    }
  };

  for (const element of Array.from(root.querySelectorAll('*'))) {
    if (!(element instanceof HTMLElement)) continue;
    const style = getComputedStyle(element);
    if (style.display === 'none' || style.visibility === 'hidden') continue;
    if (element.closest('[aria-hidden="true"]')) continue;
    // WCAG 1.4.3 豁免不可用控件；禁用态只检查同一帧里的其他文字。
    if (element.closest(':disabled, [aria-disabled="true"]')) continue;
    const rect = element.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) continue;
    // sr-only 文本被裁成 1×1 像素，只服务读屏；它的颜色不承担视觉对比度，
    // 不能拿来当失败项（Lightbox 的隐藏标题就是这种节点）。
    if (rect.width <= 1 && rect.height <= 1) continue;
    const directText = Array.from(element.childNodes)
      .filter((node) => node.nodeType === Node.TEXT_NODE)
      .map((node) => node.textContent?.trim() ?? '')
      .join('');
    if (!directText) continue;
    const fgRaw = toRgba(style.color);
    if (!fgRaw) continue;
    inspect(element, fgRaw, directText, '');
  }

  // placeholder 是伪元素，直接文字节点的抽查看不到它。
  for (const element of Array.from(
    root.querySelectorAll<HTMLElement>('input[placeholder], textarea[placeholder]'),
  )) {
    if (element.closest(':disabled, [aria-disabled="true"]')) continue;
    if (element.closest('[aria-hidden="true"]')) continue;
    if (element.getAttribute('placeholder')?.trim() === '') continue;
    const style = getComputedStyle(element);
    if (style.display === 'none' || style.visibility === 'hidden') continue;
    const rect = element.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) continue;
    const pseudo = getComputedStyle(element, '::placeholder');
    const fgRaw = toRgba(pseudo.color);
    if (!fgRaw) continue;
    inspect(element, fgRaw, element.getAttribute('placeholder') ?? '', '::placeholder ');
  }

  return { checked, problems: problems.slice(0, 12) };
};

// Field 组合的浏览器证据：id/aria-* 必须落到真实控件上，而不是停在包装层。
// RadioGroup 还检查组级错误下“选中项与未选中项边框同色”，防止 accent 的
// 选中边框在样式层叠里压过 danger 的错误边框。
async function verifyFieldCompositions(
  page: Page,
  route: string,
  pageTheme: string,
  viewportLabel: string,
) {
  if (route.endsWith('/select')) {
    const trigger = page.locator('[data-demo="field-select"] [role="combobox"]').first();
    if ((await trigger.count()) === 0) {
      failures.push({
        route,
        theme: pageTheme,
        width: 'state',
        kind: 'semantics',
        detail: `${viewportLabel} · 找不到 Field + Select 演示`,
      });
      return;
    }
    const info = await trigger.evaluate((element) => {
      const labelledBy = element.getAttribute('aria-labelledby');
      const describedBy = (element.getAttribute('aria-describedby') ?? '')
        .split(' ')
        .filter(Boolean);
      return {
        label: labelledBy ? document.getElementById(labelledBy)?.textContent?.trim() : null,
        described: describedBy.map(
          (id) => document.getElementById(id)?.textContent?.trim() ?? null,
        ),
        invalid: element.getAttribute('aria-invalid'),
      };
    });
    if (info.label !== 'Course') {
      failures.push({
        route,
        theme: pageTheme,
        width: 'state',
        kind: 'semantics',
        detail: `${viewportLabel} · Field + Select 的 aria-labelledby 没有指向可见 label（得到 ${JSON.stringify(info.label)}）`,
      });
    }
    if (info.invalid !== 'true' || info.described.some((text) => !text)) {
      failures.push({
        route,
        theme: pageTheme,
        width: 'state',
        kind: 'semantics',
        detail: `${viewportLabel} · Field + Select 的 aria-invalid/aria-describedby 未落到 combobox（invalid=${info.invalid}，described=${JSON.stringify(info.described)}）`,
      });
    }
  }

  if (route.endsWith('/radio-group')) {
    const group = page.locator('[data-demo="field-error"] [role="radiogroup"]').first();
    if ((await group.count()) === 0) {
      failures.push({
        route,
        theme: pageTheme,
        width: 'state',
        kind: 'semantics',
        detail: `${viewportLabel} · 找不到 Field + RadioGroup 错误态演示`,
      });
      return;
    }
    await page.mouse.move(0, 0);
    await page.waitForTimeout(200);
    const info = await group.evaluate((element) => {
      const labelledBy = element.getAttribute('aria-labelledby');
      const selected = element.querySelector('[aria-checked="true"]');
      const unselected = element.querySelector('[aria-checked="false"]');
      const border = (node: Element | null) =>
        node ? getComputedStyle(node).borderTopColor : null;
      const errorText = element.closest('[data-slot="field"]')?.querySelector('[role="alert"]');
      return {
        label: labelledBy ? document.getElementById(labelledBy)?.textContent?.trim() : null,
        invalid: element.getAttribute('aria-invalid'),
        selected: border(selected),
        unselected: border(unselected),
        expected: errorText ? getComputedStyle(errorText).color : null,
      };
    });
    if (info.label !== 'Preferred study slot' || info.invalid !== 'true') {
      failures.push({
        route,
        theme: pageTheme,
        width: 'state',
        kind: 'semantics',
        detail: `${viewportLabel} · Field + RadioGroup 的名称或错误态没有落到 radiogroup（label=${JSON.stringify(info.label)}，invalid=${info.invalid}）`,
      });
    }
    if (
      !info.selected ||
      !info.expected ||
      info.selected !== info.expected ||
      info.unselected !== info.expected
    ) {
      failures.push({
        route,
        theme: pageTheme,
        width: 'state',
        kind: 'semantics',
        detail: `${viewportLabel} · 组级 error 下选中项边框 ${info.selected}、未选中项 ${info.unselected} 应等于错误文字色 ${info.expected}`,
      });
    }
  }
}

const interactiveSelector = [
  'button:not([disabled])',
  // Skip link 等 sr-only 交互元素在未聚焦时只有 1px 裁剪盒，悬停必然被祖先拦截；
  // 排除它们，hover 状态检查应命中真正可见的控件。
  'a[href]:not([class*="sr-only"])',
  // 原生文件/隐藏输入永远不该被直接交互：FileInput 用按钮触发隐藏 input，
  // 隐藏 input 只承担表单值。把它们排除，避免悬停/点击命中不可见元素。
  'input:not([disabled]):not([type="hidden"]):not([type="file"])',
  'textarea:not([disabled])',
  'select:not([disabled])',
  '[role="button"]:not([aria-disabled="true"])',
  '[role="slider"]:not([aria-disabled="true"])',
  // 分隔线用 tabindex 进入键盘，不是 button/slider；补进来才会有 focus 状态证据。
  '[role="separator"][tabindex]',
]
  // inert 子树里的控件（例如收起的 Swipe 动作）不可交互，也永远无法通过指针
  // 命中；把它们排除，避免 hover 检查一直重试到超时。
  .map((selector) => `${selector}:not([inert] *)`)
  .join(', ');

const stateSelectors = {
  busy: '[aria-busy="true"]',
  disabled: ':disabled, [aria-disabled="true"]',
  invalid: '[aria-invalid="true"]',
  readonly: '[readonly]',
} as const;

// 隐藏浮层里的控件（例如 Overlay 的 showOn="focus"）带 pointer-events:none，
// 指针命中会落到下层内容，Playwright 的 hover 会一直重试到超时。
// 命中测试通过才 hover；不通过时先聚焦让浮层显形，这部分由调用方处理。
async function isHitTestable(locator: Locator): Promise<boolean> {
  return locator.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return false;
    if (getComputedStyle(element).pointerEvents === 'none') return false;
    const hit = document.elementFromPoint(
      rect.left + rect.width / 2,
      rect.top + rect.height / 2,
    );
    return hit !== null && (hit === element || element.contains(hit));
  });
}

// 组件详情页的状态证据：默认 / hover / focus，以及只在该组件确实存在时才截的
// busy、disabled、invalid、readonly。只截 [data-demo-frame] 内部，明暗两帧分开。
// 进度条的非文本对比：填充必须对轨道 ≥3:1（WCAG 1.4.11），不确定态
// 必须有可见的 In progress 且不能残留 aria-valuenow；长标签不能撑破容器。
async function verifyProgressBars(
  page: Page,
  route: string,
  pageTheme: string,
  viewportLabel: string,
) {
  const problems = await page.evaluate(() => {
    interface Rgba {
      r: number;
      g: number;
      b: number;
      a: number;
    }
    // getComputedStyle 对 oklch/light-dark 可能保留 oklch() 写法；用 1×1
    // canvas 让浏览器自己解析成 sRGB，避免在脚本里重写颜色转换。
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    const parse = (value: string): Rgba | null => {
      if (!context) return null;
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = 'rgba(0,0,0,0)';
      context.fillStyle = value;
      context.fillRect(0, 0, 1, 1);
      const data = context.getImageData(0, 0, 1, 1).data;
      return {
        r: data[0] ?? 0,
        g: data[1] ?? 0,
        b: data[2] ?? 0,
        a: (data[3] ?? 255) / 255,
      };
    };
    const channel = (value: number) => {
      const c = value / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    const luminance = (color: Rgba) =>
      0.2126 * channel(color.r) + 0.7152 * channel(color.g) + 0.0722 * channel(color.b);
    const ratio = (a: Rgba, b: Rgba) => {
      const high = Math.max(luminance(a), luminance(b));
      const low = Math.min(luminance(a), luminance(b));
      return (high + 0.05) / (low + 0.05);
    };

    const found: string[] = [];
    for (const bar of Array.from(document.querySelectorAll('[role="progressbar"]'))) {
      const isBar = bar.getAttribute('data-slot') === 'progress-bar';
      const fillSelector = isBar ? '[data-slot="progress-bar-fill"]' : '[data-slot="progress-ring-fill"]';
      const trackSelector = isBar ? '[data-slot="progress-bar-track"]' : '[data-slot="progress-ring-track"]';
      const fill = bar.querySelector(fillSelector);
      const track = bar.querySelector(trackSelector);
      if (!fill || !track) {
        found.push(`${isBar ? 'progressbar' : 'progress-ring'} 缺少 fill 或 track`);
        continue;
      }
      const colorOf = (element: Element) => {
        const style = getComputedStyle(element);
        return isBar ? style.backgroundColor : style.stroke;
      };
      const fillRaw = parse(colorOf(fill));
      const trackRaw = parse(colorOf(track));
      if (!fillRaw || !trackRaw) {
        found.push('无法解析填充或轨道颜色');
        continue;
      }
      const fillColor = {
        r: fillRaw.r * fillRaw.a + trackRaw.r * (1 - fillRaw.a),
        g: fillRaw.g * fillRaw.a + trackRaw.g * (1 - fillRaw.a),
        b: fillRaw.b * fillRaw.a + trackRaw.b * (1 - fillRaw.a),
        a: 1,
      };
      const value = ratio(fillColor, trackRaw);
      if (value < 3) {
        found.push(
          `填充对轨道 ${value.toFixed(2)}:1 < 3:1（${isBar ? 'bar' : 'ring'} tone=${bar.getAttribute('data-tone') ?? '?'}）`,
        );
      }

      const indeterminate = bar.hasAttribute('data-indeterminate');
      if (indeterminate) {
        if (bar.hasAttribute('aria-valuenow')) found.push('不确定态仍有 aria-valuenow');
        if (bar.getAttribute('aria-valuetext') !== 'In progress') {
          found.push('不确定态缺少 aria-valuetext="In progress"');
        }
        if (isBar) {
          const visible = Array.from(bar.querySelectorAll('span')).some(
            (span) =>
              span.textContent?.trim() === 'In progress' &&
              span.getBoundingClientRect().width > 0 &&
              getComputedStyle(span).visibility !== 'hidden',
          );
          if (!visible) found.push('不确定态缺少可见的 In progress 文案');
        }
      } else if (!bar.hasAttribute('aria-valuenow')) {
        found.push('确定态缺少 aria-valuenow');
      }

      const root = bar as HTMLElement;
      if (root.scrollWidth > root.clientWidth + 1) {
        found.push(`进度条横向溢出 ${root.scrollWidth} > ${root.clientWidth}`);
      }
    }
    return found;
  });

  for (const detail of problems) {
    failures.push({
      route,
      theme: pageTheme,
      width: 'state',
      kind: detail.includes('溢出') ? 'overflow' : 'contrast',
      detail: `${viewportLabel} · ${detail}`,
    });
  }
}

// Slider 的空轨必须有一条可见边界：4px 的 line 轨道对 page 只有约 1.17:1，
// 所以组件加了 1px line-control 外圈。这里在浏览器里读外圈颜色与最近的
// 不透明底色，断言外圈确实存在且达到 3:1，避免以后又退回一条看不见的细线。
async function verifySliderRails(
  page: Page,
  route: string,
  pageTheme: string,
  viewportLabel: string,
) {
  if (!route.endsWith('/slider')) return;
  const problems = await page.evaluate(() => {
    interface Rgba {
      r: number;
      g: number;
      b: number;
      a: number;
    }
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    const parse = (value: string): Rgba | null => {
      if (!context) return null;
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = 'rgba(0,0,0,0)';
      context.fillStyle = value;
      context.fillRect(0, 0, 1, 1);
      const data = context.getImageData(0, 0, 1, 1).data;
      return {
        r: data[0] ?? 0,
        g: data[1] ?? 0,
        b: data[2] ?? 0,
        a: (data[3] ?? 255) / 255,
      };
    };
    const channel = (value: number) => {
      const c = value / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    const luminance = (color: Rgba) =>
      0.2126 * channel(color.r) + 0.7152 * channel(color.g) + 0.0722 * channel(color.b);
    const ratio = (a: Rgba, b: Rgba) => {
      const high = Math.max(luminance(a), luminance(b));
      const low = Math.min(luminance(a), luminance(b));
      return (high + 0.05) / (low + 0.05);
    };

    const found: string[] = [];
    const tracks = Array.from(document.querySelectorAll('[data-slot="slider-track"]'));
    if (tracks.length === 0) return ['Slider 页找不到滑轨'];
    for (const track of tracks) {
      const style = getComputedStyle(track);
      if (style.outlineStyle === 'none' || Number.parseFloat(style.outlineWidth) < 1) {
        found.push(
          `滑轨缺少可见外圈（outline-style: ${style.outlineStyle}，width: ${style.outlineWidth}）`,
        );
        continue;
      }
      const outline = parse(style.outlineColor);
      if (!outline) {
        found.push('无法解析滑轨外圈颜色');
        continue;
      }
      let background: Rgba | null = null;
      let node: Element | null = track.parentElement;
      while (node) {
        const candidate = parse(getComputedStyle(node).backgroundColor);
        if (candidate && candidate.a >= 0.9) {
          background = candidate;
          break;
        }
        node = node.parentElement;
      }
      if (!background) background = parse(getComputedStyle(document.body).backgroundColor);
      if (!background) {
        found.push('无法解析滑轨所在底色');
        continue;
      }
      const value = ratio(outline, background);
      if (value < 3) {
        found.push(`滑轨外圈对底色 ${value.toFixed(2)}:1 < 3:1`);
      }
    }
    return found;
  });

  for (const detail of problems) {
    failures.push({
      route,
      theme: pageTheme,
      width: 'state',
      kind: 'contrast',
      detail: `${viewportLabel} · ${detail}`,
    });
  }
}

// Spinner 的弧线是图形信息，必须对所在底色 ≥3:1。默认 accent 弧对 surface
// 有独立 token 证据；tone="inherit" 的弧跟随按钮 currentColor（primary 按钮
// 上是 on-accent），这里把两种模式都放进浏览器实测，避免又出现「蓝底蓝弧」。
async function verifySpinnerContrast(
  page: Page,
  route: string,
  pageTheme: string,
  viewportLabel: string,
) {
  if (!route.endsWith('/spinner')) return;
  const problems = await page.evaluate(() => {
    interface Rgba {
      r: number;
      g: number;
      b: number;
      a: number;
    }
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    const parse = (value: string): Rgba | null => {
      if (!context) return null;
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = 'rgba(0,0,0,0)';
      context.fillStyle = value;
      context.fillRect(0, 0, 1, 1);
      const data = context.getImageData(0, 0, 1, 1).data;
      return {
        r: data[0] ?? 0,
        g: data[1] ?? 0,
        b: data[2] ?? 0,
        a: (data[3] ?? 255) / 255,
      };
    };
    const channel = (value: number) => {
      const c = value / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    const luminance = (color: Rgba) =>
      0.2126 * channel(color.r) + 0.7152 * channel(color.g) + 0.0722 * channel(color.b);
    const ratio = (a: Rgba, b: Rgba) => {
      const high = Math.max(luminance(a), luminance(b));
      const low = Math.min(luminance(a), luminance(b));
      return (high + 0.05) / (low + 0.05);
    };

    const found: string[] = [];
    const spinners = Array.from(document.querySelectorAll('[data-slot="spinner"]'));
    if (spinners.length === 0) return ['Spinner 页找不到 spinner'];
    for (const spinner of spinners) {
      const arc = spinner.querySelector('[data-slot="spinner-arc"]');
      if (!arc) {
        found.push('spinner 缺少弧线');
        continue;
      }
      const style = getComputedStyle(arc);
      // stroke: currentColor 的 computed value 可能保留关键字，颜色实际在 color。
      const stroke = style.stroke === 'currentColor' ? style.color : style.stroke;
      const arcColor = parse(stroke);
      if (!arcColor) {
        found.push('无法解析 Spinner 弧线颜色');
        continue;
      }
      let background: Rgba | null = null;
      let node: Element | null = spinner.parentElement;
      while (node) {
        const candidate = parse(getComputedStyle(node).backgroundColor);
        if (candidate && candidate.a >= 0.9) {
          background = candidate;
          break;
        }
        node = node.parentElement;
      }
      if (!background) background = parse(getComputedStyle(document.body).backgroundColor);
      if (!background) {
        found.push('无法解析 Spinner 所在底色');
        continue;
      }
      const value = ratio(arcColor, background);
      if (value < 3) {
        found.push(
          `spinner tone=${spinner.getAttribute('data-tone') ?? '?'} 弧线对底色 ${value.toFixed(2)}:1 < 3:1`,
        );
      }
    }
    return found;
  });

  for (const detail of problems) {
    failures.push({
      route,
      theme: pageTheme,
      width: 'state',
      kind: 'contrast',
      detail: `${viewportLabel} · ${detail}`,
    });
  }
}

// Radix Collapsible 会把它自己内容节点的行内 transition-duration 临时写成 0s；
// 如果动画也放在同一节点上，真实浏览器里根本不会产生 transition（单测的合成
// transitionend 看不出来）。这里点开第一个折叠项，用 getAnimations() 确认
// 内层 grid 真的在跑 200ms 的 grid-template-rows 过渡，再确认收起后内容卸载。
async function verifyCollapsibleMotion(
  page: Page,
  route: string,
  pageTheme: string,
  viewportLabel: string,
) {
  if (!route.endsWith('/collapsible')) return;
  const trigger = page.locator('[data-slot="collapsible-trigger"]').first();
  if ((await trigger.count()) === 0) {
    failures.push({
      route,
      theme: pageTheme,
      width: 'state',
      kind: 'semantics',
      detail: `${viewportLabel} · Collapsible 页找不到 trigger`,
    });
    return;
  }
  if ((await trigger.getAttribute('aria-expanded')) === 'true') {
    await trigger.click();
    await page.waitForTimeout(300);
  }

  const motion = async () =>
    page.evaluate(() => {
      const grid = document.querySelector('[data-slot="collapsible-content-grid"]');
      if (!grid) return { found: false, animations: [], computed: '' };
      const animations = grid.getAnimations().map((animation) => {
        const timing = animation.effect?.getTiming();
        return {
          duration: typeof timing?.duration === 'number' ? timing.duration : -1,
          property:
            animation instanceof CSSTransition ? animation.transitionProperty : 'animation',
        };
      });
      return {
        found: true,
        animations,
        computed: getComputedStyle(grid).transitionDuration,
      };
    });

  await trigger.click();
  await page.waitForTimeout(30);
  const opening = await motion();
  const openingGrid = opening.animations.find(
    (animation) => animation.property === 'grid-template-rows',
  );
  if (!opening.found || !openingGrid || openingGrid.duration < 150) {
    failures.push({
      route,
      theme: pageTheme,
      width: 'state',
      kind: 'semantics',
      detail: `${viewportLabel} · Collapsible 展开没有真实的 grid 过渡（computed ${opening.computed || '?'}）`,
    });
  }

  await page.waitForTimeout(280);
  {
    const text = await page
      .locator('[data-slot="collapsible-content"]')
      .first()
      .evaluate((content) => (content.textContent ?? '').trim().length);
    if (text === 0) {
      failures.push({
        route,
        theme: pageTheme,
        width: 'state',
        kind: 'semantics',
        detail: `${viewportLabel} · Collapsible 展开后内容为空`,
      });
    }
  }

  await trigger.click();
  await page.waitForTimeout(30);
  const closing = await motion();
  const closingGrid = closing.animations.find(
    (animation) => animation.property === 'grid-template-rows',
  );
  if (!closing.found || !closingGrid || closingGrid.duration < 150) {
    failures.push({
      route,
      theme: pageTheme,
      width: 'state',
      kind: 'semantics',
      detail: `${viewportLabel} · Collapsible 收起没有真实的 grid 过渡`,
    });
  }
  await page.waitForTimeout(300);
  const afterClose = await page.evaluate(() => {
    const content = document.querySelector('[data-slot="collapsible-content"]');
    return content ? (content.textContent ?? '').trim().length : -1;
  });
  if (afterClose !== 0) {
    failures.push({
      route,
      theme: pageTheme,
      width: 'state',
      kind: 'semantics',
      detail: `${viewportLabel} · Collapsible 收起动画结束后内容未卸载`,
    });
  }
}

// 批次 6 的浮层与组合控件：这些行为（底部吸附、全屏图片、toast 可见性、
// 菜单打开、spinbutton 键控）光看静态截图发现不了，必须在浏览器里真的操作一遍。
async function verifyBatch6Controls(
  page: Page,
  route: string,
  pageTheme: string,
  viewportLabel: string,
) {
  const fail = (kind: Failure['kind'], detail: string) => {
    failures.push({
      route,
      theme: pageTheme,
      width: 'state',
      kind,
      detail: `${viewportLabel} · ${detail}`,
    });
  };

  if (route.endsWith('/sheet')) {
    const trigger = page
      .locator('[data-demo="course-settings"] [data-demo-frame]')
      .locator(interactiveSelector)
      .first();
    if ((await trigger.count()) === 0) {
      fail('portal', 'Sheet 找不到打开触发器');
      return;
    }
    await trigger.click();
    const sheet = page.locator('[data-slot="sheet-content"]');
    try {
      await sheet.waitFor({ state: 'visible', timeout: 3000 });
    } catch {
      fail('portal', 'Sheet 点击后 3s 内没有打开');
      return;
    }
    const geometry = await sheet.evaluate((element) => {
      const box = element.getBoundingClientRect();
      const close = element.querySelector<HTMLElement>('[data-slot="sheet-close"]');
      const closeBox = close?.getBoundingClientRect();
      return {
        role: element.getAttribute('role'),
        width: box.width,
        height: box.height,
        top: box.top,
        bottom: box.bottom,
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight,
        closeWidth: closeBox?.width ?? 0,
        closeHeight: closeBox?.height ?? 0,
        closeLabel: close?.getAttribute('aria-label') ?? null,
      };
    });
    if (geometry.role !== 'dialog') fail('semantics', `Sheet role 是 ${geometry.role}`);
    if (Math.abs(geometry.bottom - geometry.viewportHeight) > 1.5) {
      fail('overflow', `Sheet 没有贴住底边：bottom ${geometry.bottom} / viewport ${geometry.viewportHeight}`);
    }
    if (geometry.top < -1 || geometry.height > geometry.viewportHeight + 1) {
      fail('overflow', `Sheet 超出视口高度：top ${geometry.top}，height ${geometry.height}`);
    }
    if (geometry.width > geometry.viewportWidth + 1) {
      fail('overflow', `Sheet 比视口宽：${geometry.width} > ${geometry.viewportWidth}`);
    }
    if (geometry.viewportWidth >= 1120 && geometry.width > 577) {
      fail('overflow', `桌面 Sheet 超过 max-w-xl：${geometry.width}px`);
    }
    if (geometry.closeWidth < 24 || geometry.closeHeight < 24) {
      fail('target', `Sheet 关闭按钮 ${geometry.closeWidth}×${geometry.closeHeight} < 24×24`);
    }
    if (geometry.closeLabel !== 'Close') {
      fail('semantics', `Sheet 关闭按钮名字是 “${geometry.closeLabel}” 而不是 Close`);
    }
    await page.keyboard.press('Escape');
    await sheet.waitFor({ state: 'hidden', timeout: 3000 }).catch(() => undefined);
    if ((await sheet.count()) > 0 && (await sheet.isVisible())) {
      fail('portal', 'Sheet 按 Esc 后仍然可见');
    }
    await page.waitForTimeout(120);
    if (!(await trigger.evaluate((element) => document.activeElement === element))) {
      fail('focus', 'Sheet 关闭后焦点没有回到触发器');
    }
  }

  if (route.endsWith('/lightbox')) {
    const trigger = page
      .locator('[data-demo="with-caption"] [data-demo-frame]')
      .locator(interactiveSelector)
      .first();
    if ((await trigger.count()) === 0) {
      fail('portal', 'Lightbox 找不到打开触发器');
      return;
    }
    await trigger.click();
    const content = page.locator('[data-slot="lightbox-content"]');
    try {
      await content.waitFor({ state: 'visible', timeout: 3000 });
    } catch {
      fail('portal', 'Lightbox 点击后 3s 内没有打开');
      return;
    }
    if ((await page.getByRole('dialog', { name: 'Image preview' }).count()) === 0) {
      fail('semantics', 'Lightbox 对话框没有可访问名 Image preview');
    }
    const view = await content.evaluate((element) => {
      const box = element.getBoundingClientRect();
      const image = element.querySelector<HTMLImageElement>('[data-slot="lightbox-image"]');
      const imageBox = image?.getBoundingClientRect();
      return {
        width: box.width,
        height: box.height,
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight,
        imageWidth: imageBox?.width ?? 0,
        imageHeight: imageBox?.height ?? 0,
        imageAlt: image?.getAttribute('alt') ?? null,
      };
    });
    if (Math.abs(view.width - view.viewportWidth) > 1 || Math.abs(view.height - view.viewportHeight) > 1) {
      fail('overflow', `Lightbox 没有铺满视口：${view.width}×${view.height} / ${view.viewportWidth}×${view.viewportHeight}`);
    }
    if (view.imageWidth <= 0 || view.imageHeight <= 0) {
      fail('overflow', 'Lightbox 图片渲染尺寸为 0');
    }
    if (!view.imageAlt) fail('semantics', 'Lightbox 图片缺少 alt');
    if ((await page.locator('[data-slot="lightbox-overlay"]').count()) === 0) {
      fail('semantics', 'Lightbox 缺少 Dialog Overlay；Radix 的滚动锁不会生效');
    }
    // Radix 把 RemoveScroll 挂在 Overlay 上。打开时滚轮/滚动 API 不能移动背景，
    // 关闭后锁必须解除；这条断言是 reviewer B1 的回归保护。
    const lockBefore = await page.evaluate(() => window.scrollY);
    // 用真实滚轮而不是 scrollTo：overflow:hidden 约束的是用户滚动，
    // 程序化 scrollTo 可能绕过它。
    const viewportSize = page.viewportSize();
    await page.mouse.move((viewportSize?.width ?? 1120) / 2, (viewportSize?.height ?? 900) / 2);
    await page.mouse.wheel(0, 600);
    await page.waitForTimeout(150);
    const lock = await page.evaluate(() => ({
      overflow: getComputedStyle(document.body).overflow,
      locked: document.body.hasAttribute('data-scroll-locked'),
      after: window.scrollY,
    }));
    if (!lock.locked || lock.overflow !== 'hidden' || Math.abs(lock.after - lockBefore) > 1) {
      fail(
        'semantics',
        `Lightbox 没有锁住背景滚动：locked=${lock.locked}，body overflow=${lock.overflow}，scrollY ${lockBefore}→${lock.after}`,
      );
    }
    await page.locator('[data-slot="lightbox-image"]').click();
    if (!(await content.isVisible())) {
      fail('portal', '点击 Lightbox 图片不应关闭查看层');
    }
    await page.keyboard.press('Escape');
    await content.waitFor({ state: 'hidden', timeout: 3000 }).catch(() => undefined);
    if ((await content.count()) > 0 && (await content.isVisible())) {
      fail('portal', 'Lightbox 按 Esc 后仍然可见');
    }
    await page.waitForTimeout(120);
    if (!(await trigger.evaluate((element) => document.activeElement === element))) {
      fail('focus', 'Lightbox 关闭后焦点没有回到触发器');
    }
    const unlock = await page.evaluate(() => ({
      overflow: getComputedStyle(document.body).overflow,
      locked: document.body.hasAttribute('data-scroll-locked'),
    }));
    if (unlock.locked || unlock.overflow === 'hidden') {
      fail(
        'semantics',
        `Lightbox 关闭后背景滚动锁没有解除：locked=${unlock.locked}，body overflow=${unlock.overflow}`,
      );
    }
    await trigger.click();
    await content.waitFor({ state: 'visible', timeout: 3000 }).catch(() => undefined);
    // 点内容层左上角的空白区：这个点必须在图片、caption 与关闭按钮之外，
    // 才能验证「目标就是内容层本身」的关闭分支。
    await content.click({ position: { x: 5, y: 5 } });
    await content.waitFor({ state: 'hidden', timeout: 3000 }).catch(() => undefined);
    if ((await content.count()) > 0 && (await content.isVisible())) {
      fail('portal', '点击 Lightbox 遮罩空白处没有关闭');
    }
  }

  if (route.endsWith('/toast')) {
    const tones = page.locator('[data-demo="tones"]');
    const success = tones.getByRole('button', { name: 'Show success' });
    if ((await success.count()) === 0) {
      fail('semantics', 'Toast 页找不到 success 触发按钮');
      return;
    }
    await success.click();
    const successToast = page.locator('[data-slot="toast"][data-tone="success"]');
    try {
      await successToast.waitFor({ state: 'visible', timeout: 3000 });
    } catch {
      fail('portal', 'success Toast 点击后 3s 内没有出现');
      return;
    }
    const toastBox = await successToast.evaluate((element) => {
      const box = element.getBoundingClientRect();
      const close = element.querySelector<HTMLElement>('[aria-label="Dismiss notification"]');
      const closeBox = close?.getBoundingClientRect();
      return {
        width: box.width,
        height: box.height,
        top: box.top,
        bottom: box.bottom,
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight,
        closeWidth: closeBox?.width ?? 0,
        closeHeight: closeBox?.height ?? 0,
      };
    });
    if (toastBox.width > toastBox.viewportWidth + 1) {
      fail('overflow', `Toast 比视口宽：${toastBox.width} > ${toastBox.viewportWidth}`);
    }
    if (toastBox.top < -1 || toastBox.bottom > toastBox.viewportHeight + 1) {
      fail('overflow', `Toast 超出视口：top ${toastBox.top}，bottom ${toastBox.bottom}`);
    }
    if (toastBox.closeWidth < 24 || toastBox.closeHeight < 24) {
      fail('target', `Toast 关闭按钮 ${toastBox.closeWidth}×${toastBox.closeHeight} < 24×24`);
    }
    await successToast.getByRole('button', { name: 'Dismiss notification' }).click();
    await successToast.waitFor({ state: 'hidden', timeout: 3000 }).catch(() => undefined);
    if ((await successToast.count()) > 0 && (await successToast.isVisible())) {
      fail('portal', 'Toast 关闭按钮没有移除卡片');
    }

    const danger = tones.getByRole('button', { name: 'Show danger' });
    await danger.click();
    const dangerToast = page.locator('[data-slot="toast"][data-tone="danger"]');
    try {
      await dangerToast.waitFor({ state: 'visible', timeout: 3000 });
    } catch {
      fail('portal', 'danger Toast 点击后 3s 内没有出现');
      return;
    }
    if ((await page.locator('[aria-live="assertive"]').count()) === 0) {
      fail('semantics', 'danger Toast 没有 assertive 播报区');
    }
    await page.keyboard.press('Escape');
    await dangerToast.waitFor({ state: 'hidden', timeout: 3000 }).catch(() => undefined);
    if ((await dangerToast.count()) > 0 && (await dangerToast.isVisible())) {
      fail('portal', 'Toast 按 Esc 后仍然可见');
    }
  }

  if (route.endsWith('/split-button')) {
    const demo = page.locator('[data-demo="menu-only"]');
    const trigger = demo.locator('button:not([disabled])').first();
    if ((await trigger.count()) === 0) {
      fail('semantics', 'SplitButton 菜单 demo 找不到可用的菜单触发器');
      return;
    }
    const menuLabel = await trigger.getAttribute('aria-label');
    if (menuLabel !== 'More save options') {
      fail('semantics', `SplitButton 菜单触发器名字是 “${menuLabel}”`);
    }
    await trigger.click();
    const menu = page.locator('[role="menu"]:visible').first();
    try {
      await menu.waitFor({ state: 'visible', timeout: 3000 });
    } catch {
      fail('portal', 'SplitButton 菜单点击后 3s 内没有打开');
      return;
    }
    const items = await menu.locator('[role="menuitem"]').count();
    if (items < 3) fail('semantics', `SplitButton 菜单只有 ${items} 行，预期至少 3 行`);
    const file = `portal-split-button-menu-${pageTheme}-${viewportLabel}.png`;
    await page.screenshot({ path: join(outDir, file) });
    shots.push(file);
    await page.keyboard.press('Escape');
    await menu.waitFor({ state: 'hidden', timeout: 3000 }).catch(() => undefined);
    if ((await menu.count()) > 0 && (await menu.isVisible())) {
      fail('portal', 'SplitButton 菜单按 Esc 后仍然可见');
    }
    await page.waitForTimeout(120);
    if (!(await trigger.evaluate((element) => document.activeElement === element))) {
      fail('focus', 'SplitButton 菜单关闭后焦点没有回到触发器');
    }

    // 五变体：两半高度必须逐档一致，分隔线对按钮底色必须 ≥3:1。
    const variants = await page.evaluate(() => {
      interface Rgba {
        r: number;
        g: number;
        b: number;
        a: number;
      }
      const canvas = document.createElement('canvas');
      canvas.width = 1;
      canvas.height = 1;
      const context = canvas.getContext('2d', { willReadFrequently: true });
      const parse = (value: string): Rgba | null => {
        if (!context) return null;
        context.clearRect(0, 0, 1, 1);
        context.fillStyle = 'rgba(0,0,0,0)';
        context.fillStyle = value;
        context.fillRect(0, 0, 1, 1);
        const data = context.getImageData(0, 0, 1, 1).data;
        return { r: data[0] ?? 0, g: data[1] ?? 0, b: data[2] ?? 0, a: (data[3] ?? 255) / 255 };
      };
      const channel = (value: number) => {
        const c = value / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      };
      const luminance = (color: Rgba) =>
        0.2126 * channel(color.r) + 0.7152 * channel(color.g) + 0.0722 * channel(color.b);
      const ratio = (a: Rgba, b: Rgba) => {
        const high = Math.max(luminance(a), luminance(b));
        const low = Math.min(luminance(a), luminance(b));
        return (high + 0.05) / (low + 0.05);
      };
      const results: Array<{ variant: string; heightDiff: number; dividerRatio: number | null }> = [];
      for (const split of Array.from(
        document.querySelectorAll('[data-demo="variants"] .kynthos-split-button'),
      )) {
        const action = split.querySelector<HTMLElement>('.kynthos-split-button-action');
        const menu = split.querySelector<HTMLElement>('.kynthos-split-button-menu');
        if (!action || !menu) continue;
        const actionBox = action.getBoundingClientRect();
        const menuBox = menu.getBoundingClientRect();
        const divider = parse(getComputedStyle(menu).borderLeftColor);
        let background = parse(getComputedStyle(action).backgroundColor);
        let node: Element | null = action.parentElement;
        while ((!background || background.a < 0.9) && node) {
          const candidate = parse(getComputedStyle(node).backgroundColor);
          if (candidate && candidate.a >= 0.9) background = candidate;
          node = node.parentElement;
        }
        results.push({
          variant: split.getAttribute('data-variant') ?? '?',
          heightDiff: Math.abs(actionBox.height - menuBox.height),
          dividerRatio: divider && background ? ratio(divider, background) : null,
        });
      }
      return results;
    });
    if (variants.length < 5) {
      fail('semantics', `SplitButton 变体 demo 只有 ${variants.length} 个，预期 5 个`);
    }
    for (const variant of variants) {
      if (variant.heightDiff > 1) {
        fail('overflow', `SplitButton ${variant.variant} 两半高度差 ${variant.heightDiff.toFixed(1)}px`);
      }
      if (variant.dividerRatio === null) {
        fail('contrast', `SplitButton ${variant.variant} 无法解析分隔线或底色`);
      } else if (variant.dividerRatio < 3) {
        fail(
          'contrast',
          `SplitButton ${variant.variant} 分隔线对按钮底色 ${variant.dividerRatio.toFixed(2)}:1 < 3:1`,
        );
      }
    }

    // 按压时根元素整体缩到 95%，两个半边自身保持 100%，否则接缝会裂开。
    const saveAction = page
      .locator('[data-demo="save"] .kynthos-split-button-action')
      .first();
    // 前面的菜单用例可能把页面滚到 menu-only；按压前先把 save 主操作滚回视口，
    // 否则 mouse.down 落在空白处，:active 根本不会命中。
    await saveAction.scrollIntoViewIfNeeded();
    const saveBox = await saveAction.boundingBox();
    if (saveBox) {
      await page.mouse.move(saveBox.x + saveBox.width / 2, saveBox.y + saveBox.height / 2);
      await page.mouse.down();
      await page.waitForTimeout(250);
      const press = await saveAction.evaluate((element) => {
        const root = element.closest('.kynthos-split-button');
        if (!root) return { root: 'none', action: 'none' };
        const scaleOf = (node: Element) => {
          const style = getComputedStyle(node);
          // Tailwind 4 的 scale-* 写独立 scale 属性；transform 只作为旧写法兜底。
          const scale = style.scale;
          if (scale && scale !== 'none') return scale;
          return style.transform;
        };
        return {
          root: scaleOf(root),
          action: scaleOf(element),
          rootActive: root.matches(':active'),
          actionActive: element.matches(':active'),
        };
      });
      await page.mouse.up();
      const scaleValue = (value: string) => {
        if (!value || value === 'none') return 1;
        const matrix = /^matrix\(([^,]+),/.exec(value);
        if (matrix) return Number.parseFloat(matrix[1] ?? '1');
        return Number.parseFloat(value.split(/\s+/)[0] ?? '1');
      };
      if (Math.abs(scaleValue(press.root) - 0.95) > 0.02) {
        fail(
          'semantics',
          `SplitButton 按压时根节点 scale 是 ${press.root}（:active=${press.rootActive}，子按钮 :active=${press.actionActive}），预期 0.95`,
        );
      }
      if (Math.abs(scaleValue(press.action) - 1) > 0.02) {
        fail('semantics', `SplitButton 按压时主按钮自身 scale 是 ${press.action}，预期 1`);
      }
    } else {
      fail('semantics', 'SplitButton save demo 找不到可按压的主操作');
    }
  }

  if (route.endsWith('/stepper')) {
    const spin = page.locator('[data-demo="seats"] [role="spinbutton"]').first();
    if ((await spin.count()) === 0) {
      fail('semantics', 'Stepper 找不到 role=spinbutton');
    } else {
      const before = Number(await spin.getAttribute('aria-valuenow'));
      await spin.focus();
      await page.keyboard.press('ArrowUp');
      const after = Number(await spin.getAttribute('aria-valuenow'));
      if (after !== before + 1) {
        fail('semantics', `Stepper ArrowUp 从 ${before} 变成 ${after}，预期 ${before + 1}`);
      }
      await spin.fill('999');
      await page.keyboard.press('Enter');
      if ((await spin.getAttribute('aria-valuenow')) !== '8') {
        fail('semantics', `Stepper 输入 999 后没有夹到 max=8：${await spin.getAttribute('aria-valuenow')}`);
      }
      // 输入框里还有草稿时点增加：失焦提交必须先于点击生效，
      // 否则会从旧值步进，用户看到的结果与输入内容不一致。
      await spin.fill('2');
      await page.keyboard.press('Enter');
      await spin.fill('5');
      await page.locator('[data-demo="seats"] button[aria-label="Increase Seats"]').first().click();
      if ((await spin.getAttribute('aria-valuenow')) !== '6') {
        fail(
          'semantics',
          `Stepper 草稿 5 后点增加，结果是 ${await spin.getAttribute('aria-valuenow')}，预期 6`,
        );
      }
      const goals = await page
        .locator('[data-demo="seats"] [data-slot="button"]')
        .evaluateAll((nodes) =>
          nodes.map((node) => {
            const box = node.getBoundingClientRect();
            return { width: box.width, height: box.height };
          }),
        );
      for (const goal of goals) {
        if (goal.width < 24 || goal.height < 24) {
          fail('target', `Stepper 按钮 ${goal.width}×${goal.height} < 24×24`);
        }
      }
    }
    const disabled = page.locator('[data-demo="disabled"] [role="spinbutton"]').first();
    if ((await disabled.count()) > 0 && !(await disabled.isDisabled())) {
      fail('semantics', 'Stepper disabled demo 的 spinbutton 仍可编辑');
    }
  }

  if (route.endsWith('/search-input')) {
    const standalone = page.locator('[data-demo="standalone"] input').first();
    if ((await standalone.count()) === 0) {
      fail('semantics', 'SearchInput 找不到输入框');
    } else {
      if ((await standalone.getAttribute('type')) !== 'search') {
        fail('semantics', 'SearchInput 默认 type 不是 search');
      }
      const layout = await page
        .locator('[data-demo="standalone"] [data-slot="search-input"]')
        .first()
        .evaluate((element) => {
          const input = element.querySelector<HTMLInputElement>('input');
          const icon = element.querySelector<SVGElement>('svg');
          const style = input ? getComputedStyle(input) : null;
          return {
            paddingLeft: style ? Number.parseFloat(style.paddingLeft) : 0,
            iconHidden: icon?.getAttribute('aria-hidden') === 'true',
            iconPointerEvents: icon ? getComputedStyle(icon).pointerEvents : null,
          };
        });
      if (layout.paddingLeft < 32) {
        fail('overflow', `SearchInput 左内边距只有 ${layout.paddingLeft}px，图标会压住文字`);
      }
      if (!layout.iconHidden || layout.iconPointerEvents !== 'none') {
        fail('semantics', 'SearchInput 图标没有同时 aria-hidden 与 pointer-events-none');
      }
    }
    if ((await page.getByRole('searchbox', { name: 'Search students' }).count()) === 0) {
      fail('semantics', 'SearchInput 在 Field 中没有被可见 label 命名');
    }
  }
}

// 批次 7 的分隔线、文件图标、面板顶栏/折叠与时间轮：24px 目标、真实键盘步进、
// 指针拖拽、aria-controls 目标、spinbutton 与滚轮都要在浏览器里真的走一遍。
async function verifyBatch7Controls(
  page: Page,
  route: string,
  pageTheme: string,
  viewportLabel: string,
) {
  const fail = (kind: Failure['kind'], detail: string) => {
    failures.push({
      route,
      theme: pageTheme,
      width: 'state',
      kind,
      detail: `${viewportLabel} · ${detail}`,
    });
  };

  if (route.endsWith('/resizable')) {
    const demo = page.locator('[data-demo="sidebar"]');
    const handle = demo.locator('[data-slot="resizable"]').first();
    if ((await handle.count()) === 0) {
      fail('semantics', 'Resizable sidebar demo 找不到分隔线');
    } else {
      const geometry = await handle.evaluate((element) => {
        const box = element.getBoundingClientRect();
        const line = element.querySelector<HTMLElement>('[data-slot="resizable-line"]');
        const lineBox = line?.getBoundingClientRect();
        return {
          width: box.width,
          height: box.height,
          lineWidth: lineBox?.width ?? 0,
          lineHeight: lineBox?.height ?? 0,
          orientation: element.getAttribute('aria-orientation'),
          value: Number(element.getAttribute('aria-valuenow')),
          lineHidden: line?.getAttribute('aria-hidden'),
        };
      });
      if (geometry.width < 24) {
        fail('target', `Resizable 竖向分隔线宽 ${geometry.width}px < 24px`);
      }
      if (geometry.lineWidth > 1.5 || geometry.lineHeight < geometry.height - 1) {
        fail(
          'overflow',
          `Resizable 视觉线尺寸异常：${geometry.lineWidth}×${geometry.lineHeight}，根高 ${geometry.height}`,
        );
      }
      if (geometry.orientation !== 'vertical' || geometry.lineHidden !== 'true') {
        fail('semantics', `Resizable 方向=${geometry.orientation}，线 aria-hidden=${geometry.lineHidden}`);
      }

      // aria-controls 不能只是字符串：目标必须真的存在，读屏才能跳到主面板。
      const relationship = await handle.evaluate((element) => {
        const id = element.getAttribute('aria-controls');
        return { id, exists: id ? document.getElementById(id) !== null : false };
      });
      if (!relationship.id || !relationship.exists) {
        fail(
          'semantics',
          `Resizable aria-controls=${relationship.id ?? '缺失'}，目标${relationship.exists ? '存在' : '不存在'}`,
        );
      }

      await handle.scrollIntoViewIfNeeded();
      // 24px 是命中区，不只是盒子尺寸：横向采样 24 个点都必须落在分隔线上。
      const hitTest = await handle.evaluate((element) => {
        const box = element.getBoundingClientRect();
        let hits = 0;
        for (let index = 0; index < 24; index += 1) {
          const x = box.left + ((index + 0.5) / 24) * box.width;
          const y = box.top + box.height / 2;
          if (document.elementFromPoint(x, y) === element) hits += 1;
        }
        return { hits, total: 24 };
      });
      if (hitTest.hits !== hitTest.total) {
        fail('target', `Resizable 命中区只有 ${hitTest.hits}/${hitTest.total} 个采样点落在自身`);
      }
      await handle.focus();
      const before = geometry.value;
      const max = Number(await handle.getAttribute('aria-valuemax'));
      await page.keyboard.press('ArrowRight');
      await page.waitForTimeout(60);
      const keyboardValue = Number(await handle.getAttribute('aria-valuenow'));
      if (keyboardValue !== Math.min(before + 20, max)) {
        fail(
          'semantics',
          `Resizable ArrowRight 从 ${before} 变成 ${keyboardValue}，预期 ${Math.min(before + 20, max)}`,
        );
      }

      const box = await handle.boundingBox();
      if (!box) {
        fail('semantics', 'Resizable 分隔线没有可拖拽的盒子');
      } else {
        await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
        await page.mouse.down();
        await page.mouse.move(box.x + box.width / 2 + 40, box.y + box.height / 2, { steps: 5 });
        await page.mouse.up();
        await page.waitForTimeout(80);
        const dragged = Number(await handle.getAttribute('aria-valuenow'));
        // 上次键盘把值改到 before+20；拖动 40px 后应再加 40，靠 max 夹住。
        const expected = Math.min(keyboardValue + 40, max);
        if (dragged !== expected) {
          fail('semantics', `Resizable 拖动 40px 后是 ${dragged}，预期 ${expected}`);
        }
        const caption = await demo.locator('p').last().textContent();
        const reset = Number(/reset\s+to\s+(\d+)\s+px/.exec(caption ?? '')?.[1] ?? 240);
        await handle.dblclick();
        await page.waitForTimeout(60);
        if (Number(await handle.getAttribute('aria-valuenow')) !== reset) {
          fail('semantics', `Resizable 双击没有回到 resetValue=${reset}`);
        }
      }
    }

    const horizontal = page.locator('[data-demo="horizontal"] [data-slot="resizable"]').first();
    if ((await horizontal.count()) > 0) {
      const size = await horizontal.evaluate((element) => {
        const box = element.getBoundingClientRect();
        return {
          width: box.width,
          height: box.height,
          orientation: element.getAttribute('aria-orientation'),
        };
      });
      if (size.height < 24) fail('target', `Resizable 横向分隔线高 ${size.height}px < 24px`);
      if (size.orientation !== 'horizontal') {
        fail('semantics', `Resizable horizontal demo 的 aria-orientation 是 ${size.orientation}`);
      }
    }

    const disabled = page.locator('[data-demo="disabled"] [data-slot="resizable"]').first();
    if ((await disabled.count()) === 0) {
      fail('semantics', 'Resizable disabled demo 找不到分隔线');
    } else {
      if ((await disabled.getAttribute('aria-disabled')) !== 'true') {
        fail('semantics', 'Resizable disabled demo 没有 aria-disabled=true');
      }
      if ((await disabled.getAttribute('tabindex')) !== '0') {
        fail('semantics', 'Resizable disabled demo 失去了 Tab 焦点');
      }
      await disabled.focus();
      const disabledBefore = await disabled.getAttribute('aria-valuenow');
      await page.keyboard.press('ArrowRight');
      await page.waitForTimeout(40);
      if ((await disabled.getAttribute('aria-valuenow')) !== disabledBefore) {
        fail('semantics', 'Resizable disabled 状态仍响应 ArrowRight');
      }
    }
  }

  if (route.endsWith('/file-icon')) {
    const icons = await page.evaluate(() => {
      return Array.from(
        document.querySelectorAll<SVGElement>('[data-slot="file-icon"]'),
      ).map((element) => {
        const box = element.getBoundingClientRect();
        return {
          kind: element.getAttribute('data-file-kind'),
          hidden: element.getAttribute('aria-hidden'),
          width: box.width,
          height: box.height,
        };
      });
    });
    if (icons.length < 5) {
      fail('semantics', `FileIcon 页面只渲染了 ${icons.length} 个图标，预期至少 5 个`);
    }
    const kinds = new Set(icons.map((icon) => icon.kind));
    for (const kind of ['image', 'code', 'text']) {
      if (!kinds.has(kind)) fail('semantics', `FileIcon 页面没有 ${kind} 类型的图标`);
    }
    for (const icon of icons) {
      if (icon.hidden !== 'true') fail('semantics', `FileIcon ${icon.kind} 没有 aria-hidden=true`);
      if (icon.width < 12 || icon.height < 12) {
        fail('target', `FileIcon ${icon.kind} 只有 ${icon.width}×${icon.height}，几乎不可见`);
      }
    }
  }

  if (route.endsWith('/panel-header')) {
    // 组件详情页的每个 demo 都有明暗两帧；只取第一帧，避免把两帧的
    // header 合并计数（4 个）误判成多渲染。
    const sizesFrame = page.locator('[data-demo="sizes"] [data-demo-frame]').first();
    const headers = await sizesFrame
      .locator('[data-slot="panel-header"]')
      .evaluateAll((nodes) =>
        nodes.map((element) => {
          const box = element.getBoundingClientRect();
          return {
            height: box.height,
            size: element.getAttribute('data-size'),
            variant: element.getAttribute('data-variant'),
          };
        }),
      );
    if (headers.length !== 2) {
      fail('semantics', `PanelHeader sizes demo 有 ${headers.length} 个 header，预期 2 个`);
    } else {
      if (headers[0]?.size !== 'md' || Math.abs((headers[0]?.height ?? 0) - 40) > 1) {
        fail('semantics', `PanelHeader md 高 ${headers[0]?.height}px，预期 40px`);
      }
      if (headers[1]?.size !== 'lg' || Math.abs((headers[1]?.height ?? 0) - 48) > 1) {
        fail('semantics', `PanelHeader lg 高 ${headers[1]?.height}px，预期 48px`);
      }
    }
    const borders = await page.evaluate(() => {
      const read = (selector: string) => {
        const element = document.querySelector<HTMLElement>(selector);
        return element ? getComputedStyle(element).borderBottomWidth : null;
      };
      return {
        bordered: read('[data-demo="bordered"] [data-slot="panel-header"]'),
        plain: read('[data-demo="plain"] [data-slot="panel-header"]'),
      };
    });
    if (borders.bordered !== '1px') {
      fail('semantics', `PanelHeader bordered 的底边是 ${borders.bordered}，预期 1px`);
    }
    if (borders.plain !== '0px') {
      fail('semantics', `PanelHeader plain 仍有 ${borders.plain} 底边`);
    }
  }

  if (route.endsWith('/panel-toggle')) {
    const demo = page.locator('[data-demo="controlled"]');
    const button = demo.locator('button').first();
    if ((await button.count()) === 0) {
      fail('semantics', 'PanelToggle controlled demo 找不到按钮');
    } else {
      const targetSize = await button.evaluate((element) => {
        const box = element.getBoundingClientRect();
        const wrapper = element.closest<HTMLElement>('[data-slot="panel-toggle"]');
        return {
          width: box.width,
          height: box.height,
          wrapperDisplay: wrapper ? getComputedStyle(wrapper).display : null,
        };
      });
      if (targetSize.width < 24 || targetSize.height < 24) {
        fail('target', `PanelToggle 按钮 ${targetSize.width}×${targetSize.height} < 24×24`);
      }
      if (targetSize.wrapperDisplay !== 'contents') {
        fail('semantics', `PanelToggle 外壳 display=${targetSize.wrapperDisplay}，预期 contents`);
      }
      if ((await button.getAttribute('aria-expanded')) !== 'true') {
        fail('semantics', 'PanelToggle 初始 aria-expanded 不是 true');
      }
      const controlsId = await button.getAttribute('aria-controls');
      if (!controlsId) {
        fail('semantics', 'PanelToggle controlled demo 没有 aria-controls');
      } else {
        const bodyVisible = await page.evaluate(
          (id) => {
            const element = document.getElementById(id);
            return element ? !element.hidden : null;
          },
          controlsId,
        );
        if (bodyVisible !== true) {
          fail('semantics', 'PanelToggle 初始 aria-controls 目标不是可见的');
        }
        await button.click();
        await page.waitForTimeout(80);
        if ((await button.getAttribute('aria-expanded')) !== 'false') {
          fail('semantics', 'PanelToggle 点击后 aria-expanded 没有变成 false');
        }
        if ((await button.getAttribute('aria-label')) !== 'Expand Filters panel') {
          fail('semantics', `PanelToggle 折叠后名字是 “${await button.getAttribute('aria-label')}”`);
        }
        const bodyHidden = await page.evaluate(
          (id) => {
            const element = document.getElementById(id);
            return element ? element.hidden : null;
          },
          controlsId,
        );
        if (bodyHidden !== true) fail('semantics', 'PanelToggle 折叠后 aria-controls 目标没有 hidden');
        await button.click();
        await page.waitForTimeout(80);
        if ((await button.getAttribute('aria-expanded')) !== 'true') {
          fail('semantics', 'PanelToggle 再次点击后 aria-expanded 没有恢复 true');
        }
      }
    }
    const disabled = page.locator('[data-demo="collapsed-and-disabled"] button[disabled]').first();
    if ((await disabled.count()) === 0) {
      fail('semantics', 'PanelToggle 页面找不到 disabled 按钮');
    } else if ((await disabled.getAttribute('aria-expanded')) === null) {
      fail('semantics', 'PanelToggle disabled 按钮缺少 aria-expanded');
    }
  }

  if (route.endsWith('/time-picker')) {
    const demo = page.locator('[data-demo="start-time"]');
    const trigger = demo.locator('[data-slot="time-picker"]').first();
    if ((await trigger.count()) === 0) {
      fail('semantics', 'TimePicker start-time demo 找不到触发器');
      return;
    }
    await trigger.click();
    const dialog = page.getByRole('dialog', { name: 'Choose a time' });
    try {
      await dialog.waitFor({ state: 'visible', timeout: 3000 });
    } catch {
      fail('portal', 'TimePicker 点击后 3s 内没有打开');
      return;
    }
    const hours = dialog.getByRole('spinbutton', { name: 'Hours' });
    const minutes = dialog.getByRole('spinbutton', { name: 'Minutes' });
    if ((await hours.count()) === 0 || (await minutes.count()) === 0) {
      fail('semantics', 'TimePicker 缺少 Hours / Minutes spinbutton');
      return;
    }
    if ((await hours.getAttribute('aria-valuenow')) !== '9') {
      fail('semantics', `TimePicker 初始小时是 ${await hours.getAttribute('aria-valuenow')}，预期 9`);
    }
    await page.waitForTimeout(80);
    if (!(await hours.evaluate((element) => document.activeElement === element))) {
      fail('focus', 'TimePicker 打开后焦点没有进入 Hours 列');
    }
    const rows = await dialog.locator('[data-slot="time-row"]').evaluateAll((nodes) =>
      nodes.map((node) => {
        const box = node.getBoundingClientRect();
        return {
          width: box.width,
          height: box.height,
          hidden: node.getAttribute('aria-hidden'),
          opacity: Number.parseFloat(getComputedStyle(node).opacity),
        };
      }),
    );
    if (rows.length !== 14) {
      fail('semantics', `TimePicker 有 ${rows.length} 行，预期两列共 14 行`);
    }
    for (const row of rows) {
      if (row.width < 24 || row.height < 24) {
        fail('target', `TimePicker 行 ${row.width}×${row.height} < 24×24`);
      }
      if (row.hidden !== 'true') fail('semantics', 'TimePicker 行没有 aria-hidden');
      if (row.opacity !== 1) {
        fail('contrast', `TimePicker 行透明度 ${row.opacity}，文字对比度必须基于不透明行`);
      }
    }

    await page.keyboard.press('ArrowUp');
    await page.waitForTimeout(80);
    if ((await hours.getAttribute('aria-valuenow')) !== '10') {
      fail('semantics', `TimePicker ArrowUp 后小时是 ${await hours.getAttribute('aria-valuenow')}，预期 10`);
    }
    if (!(await trigger.textContent())?.includes('10:00')) {
      fail('semantics', `TimePicker 触发器没有显示 10:00，实际 “${await trigger.textContent()}”`);
    }
    const status = await demo.getByRole('status').textContent();
    if (!status?.includes('42')) {
      fail('semantics', `TimePicker 改时后秒没有保留：${status}`);
    }

    await minutes.focus();
    await page.keyboard.press('End');
    await page.waitForTimeout(80);
    if ((await minutes.getAttribute('aria-valuenow')) !== '59') {
      fail('semantics', `TimePicker End 后分钟是 ${await minutes.getAttribute('aria-valuenow')}，预期 59`);
    }
    await minutes.getByText('02', { exact: true }).click();
    await page.waitForTimeout(80);
    if ((await minutes.getAttribute('aria-valuenow')) !== '2') {
      fail('semantics', `TimePicker 点击 02 行后分钟是 ${await minutes.getAttribute('aria-valuenow')}，预期 2`);
    }
    if (!(await trigger.textContent())?.includes('10:02')) {
      fail('semantics', `TimePicker 点击分钟后触发器没有显示 10:02，实际 “${await trigger.textContent()}”`);
    }
    if (!(await dialog.isVisible())) fail('portal', 'TimePicker 点击行后浮层被意外关闭');
    if (!(await minutes.evaluate((element) => document.activeElement === element))) {
      fail('focus', 'TimePicker 点击行后焦点没有留在分钟列');
    }

    // 滚轮是分钟列的第三种输入方式；一格 100px 走一分钟，而且不能把背后的
    // 页面一起滚走。后者只有真浏览器能验证。
    const scrollBefore = await page.evaluate(() => window.scrollY);
    const minuteBox = await minutes.boundingBox();
    if (!minuteBox) {
      fail('semantics', 'TimePicker 分钟列没有可滚动的盒子');
    } else {
      await page.mouse.move(minuteBox.x + minuteBox.width / 2, minuteBox.y + minuteBox.height / 2);
      await page.mouse.wheel(0, -100);
      await page.waitForTimeout(80);
      const wheeled = await minutes.getAttribute('aria-valuenow');
      if (wheeled !== '3') {
        fail('semantics', `TimePicker 向上滚一格后分钟是 ${wheeled}，预期 3`);
      }
      const scrollAfter = await page.evaluate(() => window.scrollY);
      if (Math.abs(scrollAfter - scrollBefore) > 1) {
        fail(
          'semantics',
          `TimePicker 滚轮改值时页面跟着从 ${scrollBefore} 滚到 ${scrollAfter}`,
        );
      }
    }

    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden', timeout: 3000 }).catch(() => undefined);
    if ((await dialog.count()) > 0 && (await dialog.isVisible())) {
      fail('portal', 'TimePicker 按 Esc 后仍然可见');
    }
    await page.waitForTimeout(120);
    if (!(await trigger.evaluate((element) => document.activeElement === element))) {
      fail('focus', 'TimePicker 关闭后焦点没有回到触发器');
    }

    const disabled = page.locator('[data-demo="disabled"] [data-slot="time-picker"]').first();
    if ((await disabled.count()) === 0) {
      fail('semantics', 'TimePicker disabled demo 找不到触发器');
    } else {
      if (!(await disabled.isDisabled())) fail('semantics', 'TimePicker disabled demo 不是原生禁用按钮');
      await disabled.click({ force: true }).catch(() => undefined);
      await page.waitForTimeout(150);
      if ((await page.getByRole('dialog', { name: 'Choose a time' }).count()) > 0) {
        fail('portal', 'TimePicker disabled 触发器仍然打开了浮层');
      }
    }
  }
}

// Kbd 的符号读法必须真的落到 role="img" 包装上；占位脉冲与 Spinner 旋转的
// 时长/缓动必须来自 token，减少动态效果时动画必须停止，而 ProgressBar 的
// In progress 文案仍然可见。这些都是单元测试看不到的浏览器事实。
async function verifyMotionAndNames(
  page: Page,
  route: string,
  pageTheme: string,
  viewportLabel: string,
) {
  const push = (kind: Failure['kind'], detail: string) => {
    failures.push({ route, theme: pageTheme, width: 'state', kind, detail: `${viewportLabel} · ${detail}` });
  };

  if (route.endsWith('/kbd')) {
    const wrappers = await page.evaluate(() =>
      Array.from(document.querySelectorAll('[data-slot="kbd-label"][role="img"]')).map((wrapper) => ({
        name: wrapper.getAttribute('aria-label'),
        rootClass: wrapper.classList.contains('kynthos-kbd-label'),
        chipHidden: wrapper.querySelector('kbd')?.getAttribute('aria-hidden') === 'true',
      })),
    );
    if (wrappers.length === 0) push('semantics', 'Kbd 页没有任何 role="img" 的 label 包装');
    if (wrappers.some((wrapper) => !wrapper.rootClass)) {
      push('semantics', 'Kbd label 包装缺少稳定根类 kynthos-kbd-label');
    }
    for (const required of ['Command', 'Shift', 'Up arrow']) {
      if (!wrappers.some((wrapper) => wrapper.name === required)) {
        push('semantics', `Kbd 缺少名为 “${required}” 的 label 包装`);
      }
    }
    if (wrappers.some((wrapper) => !wrapper.chipHidden)) {
      push('semantics', 'label 包装内的 <kbd> 没有 aria-hidden');
    }
  }

  if (route.endsWith('/progress-bar') || route.endsWith('/skeleton')) {
    const motion = await page.evaluate(() => {
      const element = document.querySelector('.animate-pulse');
      if (!element) return null;
      const style = getComputedStyle(element);
      return { duration: style.animationDuration, easing: style.animationTimingFunction };
    });
    if (!motion) {
      push('semantics', '找不到 .animate-pulse 元素');
    } else if (motion.duration !== '2s' || motion.easing !== 'cubic-bezier(0.4, 0, 0.6, 1)') {
      push('semantics', `脉冲节奏不是 token：${motion.duration} / ${motion.easing}`);
    }

    await page.emulateMedia({ reducedMotion: 'reduce' });
    const reduced = await page.evaluate(() => {
      const pulsing = Array.from(document.querySelectorAll('.animate-pulse'));
      const animations = pulsing.map((element) => getComputedStyle(element).animationName);
      const indeterminate = document.querySelector('[data-slot="progress-bar"][data-indeterminate]');
      const status = indeterminate
        ? Array.from(indeterminate.querySelectorAll('span')).some(
            (span) =>
              span.textContent?.trim() === 'In progress' &&
              span.getBoundingClientRect().width > 0,
          )
        : null;
      return { animations, status };
    });
    await page.emulateMedia({ reducedMotion: null });

    if (reduced.animations.some((name) => name !== 'none')) {
      push('semantics', `减少动态效果时仍有动画：${reduced.animations.join(', ')}`);
    }
    if (reduced.status === false) {
      push('semantics', '减少动态效果时不确定态缺少可见的 In progress 文案');
    }
  }

  if (route.endsWith('/progress-ring')) {
    const ringMotion = await page.evaluate(() => {
      const ring = document.querySelector('[data-slot="progress-ring"][data-indeterminate]');
      const fill = ring?.querySelector('[data-slot="progress-ring-fill"]');
      if (!fill) return null;
      const style = getComputedStyle(fill);
      return {
        duration: style.animationDuration,
        easing: style.animationTimingFunction,
        animationName: style.animationName,
      };
    });
    if (!ringMotion) {
      push('semantics', 'ProgressRing 页找不到不确定态环');
    } else if (ringMotion.duration !== '1s' || ringMotion.easing !== 'linear') {
      push('semantics', `ProgressRing 旋转节奏不是 token：${ringMotion.duration} / ${ringMotion.easing}`);
    }

    await page.emulateMedia({ reducedMotion: 'reduce' });
    const reduced = await page.evaluate(() => {
      const fill = document.querySelector(
        '[data-slot="progress-ring"][data-indeterminate] [data-slot="progress-ring-fill"]',
      );
      return fill ? getComputedStyle(fill).animationName : null;
    });
    await page.emulateMedia({ reducedMotion: null });
    if (reduced !== 'none') {
      push('semantics', `减少动态效果时 ProgressRing 仍在旋转：${reduced ?? '找不到环'}`);
    }

    // 只看 animation-name 不足以证明动画画对了：静态 rotate 属性和 CSS
    // transform 抢同一个元素时，弧线会绕错圆心、跑出 SVG 再被裁掉。
    // 这里把动画暂停在多个时间点，实测 fill 的渲染盒必须留在 SVG 内，
    // 且盒中心与 SVG 中心重合。
    const geometry = await page.evaluate(async () => {
      type Sample = {
        time: number;
        inside: boolean;
        centerDx: number;
        centerDy: number;
        width: number;
        height: number;
      };
      const fill = document.querySelector<SVGCircleElement>(
        '[data-slot="progress-ring"][data-indeterminate] [data-slot="progress-ring-fill"]',
      );
      const svg = fill?.closest('svg');
      if (!fill || !svg) {
        return { error: '找不到不确定态环或 SVG' as string | null, samples: [] as Sample[] };
      }
      const animation =
        fill.getAnimations().find((item) => (item as CSSAnimation).animationName === 'spin') ??
        fill.getAnimations()[0];
      if (!animation) {
        return { error: '找不到旋转动画' as string | null, samples: [] as Sample[] };
      }

      animation.pause();
      const samples: Sample[] = [];
      for (const time of [0, 250, 500, 750, 999]) {
        animation.currentTime = time;
        await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
        const box = fill.getBoundingClientRect();
        const svgBox = svg.getBoundingClientRect();
        samples.push({
          time,
          inside:
            box.width > 0 &&
            box.height > 0 &&
            box.left >= svgBox.left - 1 &&
            box.top >= svgBox.top - 1 &&
            box.right <= svgBox.right + 1 &&
            box.bottom <= svgBox.bottom + 1,
          centerDx: Math.abs((box.left + box.right) / 2 - (svgBox.left + svgBox.right) / 2),
          centerDy: Math.abs((box.top + box.bottom) / 2 - (svgBox.top + svgBox.bottom) / 2),
          width: Math.round(box.width * 10) / 10,
          height: Math.round(box.height * 10) / 10,
        });
      }
      animation.play();
      return { error: null as string | null, samples };
    });

    if (geometry.error) {
      push('semantics', `ProgressRing 几何检查失败：${geometry.error}`);
    } else {
      const bad = geometry.samples.filter(
        (sample) => !sample.inside || sample.centerDx > 1.5 || sample.centerDy > 1.5,
      );
      if (bad.length > 0) {
        push(
          'semantics',
          `ProgressRing 旋转偏离圆心或被裁切：${bad
            .map(
              (sample) =>
                `t=${sample.time}ms 偏移 ${sample.centerDx.toFixed(1)}/${sample.centerDy.toFixed(1)}px 尺寸 ${sample.width}×${sample.height}`,
            )
            .join('；')}`,
        );
      }
    }
  }

  if (route.endsWith('/spinner')) {
    const spinner = await page.evaluate(() => {
      const root = document.querySelector('[data-slot="spinner"]');
      if (!root) return null;
      const style = getComputedStyle(root);
      return {
        duration: style.animationDuration,
        easing: style.animationTimingFunction,
        arc: root.querySelector('[data-slot="spinner-arc"]')?.getAttribute('stroke-dasharray') ?? null,
      };
    });
    if (!spinner) {
      push('semantics', 'Spinner 页找不到 data-slot="spinner"');
    } else {
      if (spinner.duration !== '1s' || spinner.easing !== 'linear') {
        push('semantics', `旋转节奏不是 token：${spinner.duration} / ${spinner.easing}`);
      }
      if (spinner.arc !== '75 25') {
        push('semantics', `Spinner 静止环不是 270°：dasharray=${spinner.arc ?? '缺失'}`);
      }
    }

    await page.emulateMedia({ reducedMotion: 'reduce' });
    const reduced = await page.evaluate(() => {
      const roots = Array.from(document.querySelectorAll('[data-slot="spinner"]'));
      return roots.map((root) => getComputedStyle(root).animationName);
    });
    await page.emulateMedia({ reducedMotion: null });
    if (reduced.length === 0 || reduced.some((name) => name !== 'none')) {
      push('semantics', `减少动态效果时 Spinner 仍在旋转：${reduced.join(', ') || '找不到 Spinner'}`);
    }
  }
}

// EmptyState 的长 token 演示必须在 288px 宽里换行，而不是把帧撑出横向滚动。
async function verifyLongText(
  page: Page,
  route: string,
  pageTheme: string,
  viewportLabel: string,
) {
  if (!route.endsWith('/empty-state')) return;
  const problems = await page.evaluate(() => {
    const root = document.querySelector<HTMLElement>(
      '[data-demo="long-text"] [data-slot="empty-state"]',
    );
    if (!root) return ['找不到 EmptyState 长文本演示'];
    const offenders = [root, ...Array.from(root.querySelectorAll<HTMLElement>('p'))].filter(
      (element) => element.scrollWidth > element.clientWidth + 1,
    );
    return offenders.map(
      (element) => `${element.tagName.toLowerCase()} 横向溢出 ${element.scrollWidth} > ${element.clientWidth}`,
    );
  });
  for (const detail of problems) {
    failures.push({
      route,
      theme: pageTheme,
      width: 'state',
      kind: 'overflow',
      detail: `${viewportLabel} · ${detail}`,
    });
  }
}

async function captureStates(page: Page, route: string, pageTheme: string, viewportLabel: string) {
  const slug = route.split('/').filter(Boolean).pop() ?? 'component';
  const demoIds = await page.$$eval('[data-demo]', (nodes) =>
    nodes
      .map((node) => node.getAttribute('data-demo'))
      .filter((id): id is string => Boolean(id)),
  );
  const firstDemo = demoIds[0];
  if (!firstDemo) return;

  // 复选框与单选圆点的可见控件只有 16px，真实指针热区是绝对定位的透明层。
  // 类名断言证明不了尺寸，这里用浏览器布局把页面上所有演示帧的控件都量一遍，
  // 守住 24px 地板，而不是只测第一个演示。
  if (route.endsWith('/checkbox') || route.endsWith('/radio-group')) {
    const controls = page.locator(
      '[data-demo-frame] [data-slot="checkbox"], [data-demo-frame] [data-slot="radio-group-item"]',
    );
    const sizes = await controls.evaluateAll((nodes) =>
      nodes.map((control) => {
        const hit = control.querySelector(
          '[data-slot="checkbox-hit-area"], [data-slot="radio-group-hit-area"]',
        );
        const rect = (node: Element | null) => {
          if (!node) return null;
          const box = node.getBoundingClientRect();
          return { width: box.width, height: box.height };
        };
        return { control: rect(control), hit: rect(hit) };
      }),
    );
    if (sizes.length === 0) {
      failures.push({
        route,
        theme: pageTheme,
        width: 'state',
        kind: 'target',
        detail: `${viewportLabel} · 页面上找不到复选框或单选控件`,
      });
    }
    sizes.forEach((size, index) => {
      if (!size.control || !size.hit) {
        failures.push({
          route,
          theme: pageTheme,
          width: 'state',
          kind: 'target',
          detail: `${viewportLabel} · 第 ${index + 1} 个控件找不到透明热区`,
        });
      } else if (size.hit.width < 24 || size.hit.height < 24) {
        failures.push({
          route,
          theme: pageTheme,
          width: 'state',
          kind: 'target',
          detail: `${viewportLabel} · 第 ${index + 1} 个热区 ${size.hit.width.toFixed(1)}×${size.hit.height.toFixed(1)}px，小于 24×24（可见控件 ${size.control.width.toFixed(1)}×${size.control.height.toFixed(1)}px）`,
        });
      }
    });
  }

  // 优先选第一个含可交互元素的演示；Badge 这类纯展示组件退回第一组。
  let demoId = firstDemo;
  for (const id of demoIds) {
    const frame = page.locator(`[data-demo="${id}"] [data-demo-frame]`);
    if ((await frame.locator(interactiveSelector).count()) > 0) {
      demoId = id;
      break;
    }
  }

  // 只审这一帧，避免整页审计把同一处问题按帧重复计数。
  const auditFrame = async (frame: Locator, label: string) => {
    await frame.evaluate((element) => element.setAttribute('data-audit-scope', 'true'));
    const audit = await page.evaluate(contrastAudit, '[data-audit-scope="true"]');
    await frame.evaluate((element) => element.removeAttribute('data-audit-scope'));
    frameChecked += audit.checked;
    if (audit.checked === 0) {
      failures.push({
        route,
        theme: pageTheme,
        width: 'state',
        kind: 'contrast',
        detail: `${label} · 状态帧对比度审计覆盖 0 个文字节点`,
      });
    }
    for (const problem of audit.problems) {
      failures.push({
        route,
        theme: pageTheme,
        width: 'state',
        kind: 'contrast',
        detail: `${label} · ${problem}`,
      });
    }
  };

  // Portal 演示只有一份、跟随页面主题；打开后用视口截图记录浮层展开态。
  // openVia 由 demo 数据声明（click / hover / context-menu）。
  const portalFrame = page.locator(`[data-demo="${demoId}"] [data-demo-frame]:not([data-kynthos-theme])`);
  if ((await portalFrame.count()) > 0) {
    const tag = `${slug}-${demoId}-portal-${pageTheme}-${viewportLabel}`;
    await portalFrame.screenshot({ path: join(outDir, `state-${tag}-default.png`) });
    shots.push(`state-${tag}-default.png`);
    await auditFrame(portalFrame, `${tag}-default`);

    const openVia = await page
      .locator(`[data-demo="${demoId}"]`)
      .getAttribute('data-demo-open-via');
    const trigger = portalFrame.locator(interactiveSelector).first();
    if (openVia && (await trigger.count()) > 0) {
      if (openVia === 'hover') {
        await trigger.hover();
      } else {
        await trigger.click({ button: openVia === 'context-menu' ? 'right' : 'left' });
      }
      const surface = page
        .locator(
          '[role="dialog"]:visible, [role="alertdialog"]:visible, [role="menu"]:visible, [role="tooltip"]:visible, [data-radix-popper-content-wrapper]:visible, [data-slot="toast"]:visible',
        )
        .first();
      try {
        await surface.waitFor({ state: 'visible', timeout: 3000 });
      } catch {
        failures.push({
          route,
          theme: pageTheme,
          width: 'state',
          kind: 'portal',
          detail: `${tag} · ${openVia} 打开后 3s 内没有可见浮层`,
        });
      }
      if ((await surface.count()) > 0) {
        await page.waitForTimeout(250);
        const file = `portal-${slug}-${demoId}-${pageTheme}-${viewportLabel}.png`;
        await page.screenshot({ path: join(outDir, file) });
        shots.push(file);
        await auditFrame(surface, `${tag}-open`);

        // 菜单：指针高亮与键盘焦点各留一张；Dialog/Popover：Tab 进入后的焦点态。
        const menuItem = surface.locator('[role="menuitem"]').first();
        if ((await menuItem.count()) > 0) {
          await menuItem.hover();
          await page.waitForTimeout(250);
          await page.screenshot({
            path: join(outDir, `portal-${slug}-${demoId}-${pageTheme}-${viewportLabel}-hover.png`),
          });
          shots.push(`portal-${slug}-${demoId}-${pageTheme}-${viewportLabel}-hover.png`);
          await page.keyboard.press('ArrowDown');
          await page.waitForTimeout(250);
          await page.screenshot({
            path: join(outDir, `portal-${slug}-${demoId}-${pageTheme}-${viewportLabel}-focus.png`),
          });
          shots.push(`portal-${slug}-${demoId}-${pageTheme}-${viewportLabel}-focus.png`);
          await auditFrame(surface, `${tag}-focus`);
        } else if (
          (await surface.getAttribute('role')) === 'dialog' ||
          (await surface.locator('[role="dialog"]').count()) > 0
        ) {
          await page.keyboard.press('Tab');
          await page.waitForTimeout(250);
          await page.screenshot({
            path: join(outDir, `portal-${slug}-${demoId}-${pageTheme}-${viewportLabel}-focus.png`),
          });
          shots.push(`portal-${slug}-${demoId}-${pageTheme}-${viewportLabel}-focus.png`);
          await auditFrame(surface, `${tag}-focus`);
        } else if ((await surface.locator('[role="option"]').count()) > 0) {
          // Select：指针高亮与键盘高亮各留一张，验证共享高亮没有分叉。
          const option = surface.locator('[role="option"]').first();
          await option.hover();
          await page.waitForTimeout(250);
          await page.screenshot({
            path: join(outDir, `portal-${slug}-${demoId}-${pageTheme}-${viewportLabel}-hover.png`),
          });
          shots.push(`portal-${slug}-${demoId}-${pageTheme}-${viewportLabel}-hover.png`);
          await auditFrame(surface, `${tag}-hover`);
          await page.keyboard.press('ArrowDown');
          await page.waitForTimeout(250);
          await page.screenshot({
            path: join(outDir, `portal-${slug}-${demoId}-${pageTheme}-${viewportLabel}-focus.png`),
          });
          shots.push(`portal-${slug}-${demoId}-${pageTheme}-${viewportLabel}-focus.png`);
          await auditFrame(surface, `${tag}-focus`);
        }

        await page.keyboard.press('Escape');
        await page.waitForTimeout(200);
        await page.mouse.move(0, 0);

        // Tooltip / HoverCard 由 hover 打开，再补一张键盘 focus 打开的证据。
        if (openVia === 'hover') {
          await page.keyboard.press('Tab');
          await trigger.focus();
          await page.waitForTimeout(500);
          if (await surface.isVisible()) {
            const focusFile = `portal-${slug}-${demoId}-${pageTheme}-${viewportLabel}-focus.png`;
            await page.screenshot({ path: join(outDir, focusFile) });
            shots.push(focusFile);
            await auditFrame(surface, `${tag}-focus`);
          } else {
            failures.push({
              route,
              theme: pageTheme,
              width: 'state',
              kind: 'portal',
              detail: `${tag} · focus 后浮层未打开`,
            });
          }
          await page.keyboard.press('Escape');
          await page.mouse.move(0, 0);
        }
      }
    }
  }

  for (const frameTheme of ['light', 'dark'] as const) {
    const frame = page.locator(`[data-demo="${demoId}"] [data-demo-frame][data-kynthos-theme="${frameTheme}"]`);
    if ((await frame.count()) === 0) continue;
    const tag = `${slug}-${demoId}-${frameTheme}-${viewportLabel}`;

    await frame.screenshot({ path: join(outDir, `state-${tag}-default.png`) });
    shots.push(`state-${tag}-default.png`);
    await auditFrame(frame, `${tag}-default`);

    const target = frame.locator(interactiveSelector).first();
    if ((await target.count()) === 0) continue;

    await target.scrollIntoViewIfNeeded();
    if (!(await isHitTestable(target))) {
      // Overlay 这类“聚焦才显形”的内容初始 pointer-events:none；
      // 先聚焦让浮层进入可交互状态，再执行 hover 检查。
      await target.focus();
      await page.waitForTimeout(250);
    }
    await target.hover();
    // 等过渡走完再截图/测量，否则量到的是 150ms 的中间态。
    await page.waitForTimeout(250);
    await frame.screenshot({ path: join(outDir, `state-${tag}-hover.png`) });
    shots.push(`state-${tag}-hover.png`);
    await auditFrame(frame, `${tag}-hover`);

    // 变体按钮（danger 等）也要逐个 hover 审计；截图只留第一张，避免文件爆炸。
    const interactiveCount = await frame.locator(interactiveSelector).count();
    for (let index = 1; index < Math.min(interactiveCount, 8); index += 1) {
      const next = frame.locator(interactiveSelector).nth(index);
      await next.scrollIntoViewIfNeeded();
      if (!(await isHitTestable(next))) continue;
      await next.hover();
      await page.waitForTimeout(250);
      await auditFrame(frame, `${tag}-hover-${index}`);
    }

    // 先按一次 Tab 切到键盘模态，再聚焦，确保 :focus-visible 命中。
    await page.keyboard.press('Tab');
    await target.focus();
    // 焦点环颜色也有 150ms 过渡，等它结束再截图/测量。
    await page.waitForTimeout(250);
    await frame.screenshot({ path: join(outDir, `state-${tag}-focus.png`) });
    shots.push(`state-${tag}-focus.png`);
    await auditFrame(frame, `${tag}-focus`);

    const ring = await target.evaluate((element) => {
      const style = getComputedStyle(element);
      return {
        outlineStyle: style.outlineStyle,
        outlineWidth: Number.parseFloat(style.outlineWidth),
      };
    });
    if (ring.outlineStyle === 'none' || ring.outlineWidth === 0) {
      failures.push({
        route,
        theme: pageTheme,
        width: 'state',
        kind: 'focus',
        detail: `${frameTheme} 帧 · ${demoId} 第一个交互元素没有可见焦点环（outline-style: ${ring.outlineStyle}，width: ${ring.outlineWidth}px）`,
      });
    }
  }

  for (const state of ['busy', 'disabled', 'invalid', 'readonly'] as const) {
    const holders = page
      .locator('[data-demo] [data-demo-frame]')
      .locator(stateSelectors[state]);
    const holderCount = await holders.count();
    // Portal 演示的帧没有 data-kynthos-theme，状态截图只能落在并排的局部帧上。
    // 第一个匹配项可能是 portal 里的禁用控件（例如 SplitButton 的 menu-only），
    // 所以逐个找，直到找到有明暗帧的 demo；不要因为第一个不可截就跳过整个状态。
    for (let index = 0; index < holderCount; index += 1) {
      const ownerId = await holders.nth(index).evaluate(
        (element) => element.closest('[data-demo]')?.getAttribute('data-demo') ?? '',
      );
      if (!ownerId) continue;
      const tag = `${slug}-${ownerId}-${viewportLabel}`;
      let captured = false;
      for (const frameTheme of ['light', 'dark'] as const) {
        const frame = page.locator(
          `[data-demo="${ownerId}"] [data-demo-frame][data-kynthos-theme="${frameTheme}"]`,
        );
        if ((await frame.count()) === 0) continue;
        await frame.screenshot({ path: join(outDir, `state-${tag}-${state}-${frameTheme}.png`) });
        shots.push(`state-${tag}-${state}-${frameTheme}.png`);
        await auditFrame(frame, `${tag}-${state}-${frameTheme}`);
        captured = true;
      }
      if (captured) break;
    }
  }
}

for (const viewport of viewports) {
  for (const theme of ['light', 'dark'] as const) {
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      colorScheme: theme,
      reducedMotion: 'no-preference',
    });
    await context.addInitScript(
      ({ mode, selectedBrand }) => {
        localStorage.setItem('kynthos-theme', mode);
        localStorage.setItem('kynthos-brand', selectedBrand);
      },
      { mode: theme, selectedBrand: brand },
    );
    const page = await context.newPage();
    const consoleErrors: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') consoleErrors.push(message.text());
    });
    page.on('pageerror', (error) => consoleErrors.push(error.message));

    for (const route of routes) {
      const name = route === '/' ? 'home' : route.replace(/^\/+/, '').replace(/\//g, '-');
      const file = `${name}-${theme}-${viewport.label}.png`;
      await page.goto(`${base}${route}`, { waitUntil: 'networkidle' });
      await page.screenshot({ path: join(outDir, file), fullPage: true });
      shots.push(file);

      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      if (overflow.scrollWidth > overflow.clientWidth + 1) {
        failures.push({
          route,
          theme,
          width: viewport.width,
          kind: 'overflow',
          detail: `横向溢出 ${overflow.scrollWidth} > ${overflow.clientWidth}`,
        });
      }

      if (consoleErrors.length > 0) {
        failures.push({
          route,
          theme,
          width: viewport.width,
          kind: 'console',
          detail: consoleErrors.splice(0).slice(0, 5).join(' | '),
        });
      }

      const audit = await page.evaluate(contrastAudit, null);
      pageChecked += audit.checked;
      if (audit.checked === 0) {
        failures.push({
          route,
          theme,
          width: viewport.width,
          kind: 'contrast',
          detail: '对比度审计覆盖 0 个文字节点',
        });
      }
      for (const problem of audit.problems) {
        failures.push({ route, theme, width: viewport.width, kind: 'contrast', detail: problem });
      }

      // 局部演示帧由 data-kynthos-theme 自己定明暗；portal 浮层跟随页面主题，
      // 所以两轮都要跑（非 portal 帧会在明暗两轮重写同一份截图）。
      if (route.startsWith('/components/')) {
        await captureStates(page, route, theme, viewport.label);
        await verifyFieldCompositions(page, route, theme, viewport.label);
        await verifyProgressBars(page, route, theme, viewport.label);
        await verifySliderRails(page, route, theme, viewport.label);
        await verifySpinnerContrast(page, route, theme, viewport.label);
        await verifyCollapsibleMotion(page, route, theme, viewport.label);
        await verifyBatch6Controls(page, route, theme, viewport.label);
        await verifyBatch7Controls(page, route, theme, viewport.label);
        await verifyMotionAndNames(page, route, theme, viewport.label);
        await verifyLongText(page, route, theme, viewport.label);
      }
    }
    await context.close();
  }
}

await browser.close();
await server.close();

const lines = [
  `# 视觉检查报告 · ${batch} · ${brand}`,
  '',
  `- 时间：${new Date().toISOString()}`,
  `- 品牌：${brand}`,
  `- 路由：${routes.join('、')}`,
  `- 对比度节点：整页 ${pageChecked} 个，状态帧 ${frameChecked} 个`,
  `- 视口：1120×900（桌面）、375×812（移动）；明暗各一轮`,
  // 非 portal 状态帧在明暗两轮会重写同名文件，内容属于局部演示帧、不随页面
  // 主题变化；报告按唯一文件名计数，避免把覆盖写入算成多张截图。
  `- 截图：${new Set(shots).size} 张（唯一文件；写入 ${shots.length} 次）`,
  `- 失败：${failures.length} 项`,
  '',
];

if (failures.length > 0) {
  lines.push('## 失败项', '');
  for (const failure of failures) {
    lines.push(
      `- [${failure.kind}] ${failure.route} · ${failure.theme} · ${failure.width === 'state' ? '状态截图' : `${failure.width}px`} — ${failure.detail}`,
    );
  }
} else {
  lines.push('全部通过：无横向溢出、无控制台错误、文字对比度全部达到地板。');
}

writeFileSync(join(outDir, 'report.md'), lines.join('\n'), 'utf8');
console.log(lines.join('\n'));
process.exit(failures.length > 0 ? 1 : 0);
