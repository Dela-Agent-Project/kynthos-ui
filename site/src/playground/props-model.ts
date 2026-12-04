// Props Playground 的数据模型：把 .doc.ts 的 props 元数据转成控件，
// 不执行任意代码、不使用 eval；预览只把文档里声明过的 prop 传给真实组件。
import type { PropRow } from '@/docs/types';

export type ControlKind = 'boolean' | 'enum' | 'string' | 'number' | 'textarea';

export interface PlaygroundControl {
  name: string;
  kind: ControlKind;
  /** 枚举选项；其它类型为空数组。 */
  options: string[];
  /** 控件初始值；也是判断“是否偏离文档默认值”的基准。 */
  initial: string | number | boolean | undefined;
  /** 文档是否写了真实默认值（“—” 视为没有默认值）。 */
  hasDefault: boolean;
  description: string;
}

export type PlaygroundValues = Record<string, string | number | boolean | undefined>;

/** 这些 prop 不是可演示的视觉输入：回调、样式覆盖、Slot 结构。 */
const SKIP_PROPS = new Set(['className', 'style', 'key', 'ref', 'asChild', 'onChange']);

const SEEDED_TEXT_PROPS = new Set(['children', 'label', 'title', 'aria-label']);

function parseEnumOptions(type: string): string[] {
  if (!type.startsWith("'")) return [];
  return [...type.matchAll(/'([^']*)'/g)].map((match) => match[1] ?? '').filter(Boolean);
}

function strippedDefault(value: string | undefined): string | undefined {
  if (value == null) return undefined;
  const trimmed = value.trim();
  if (trimmed === '' || trimmed === '—' || trimmed === '-') return undefined;
  const quoted = trimmed.match(/^'([\s\S]*)'$/);
  return quoted?.[1] ?? trimmed;
}

function numberFromDefault(value: string | undefined): number | undefined {
  const raw = strippedDefault(value);
  if (raw == null || !/^-?\d+(\.\d+)?$/.test(raw)) return undefined;
  return Number(raw);
}

/**
 * 由文档 props 生成控件。只支持 boolean、引号联合枚举、string/ReactNode、number；
 * 回调、函数、对象与联合类型一律跳过，避免生成无法验证的输入框。
 */
export function buildControls(props: PropRow[], seedTitle: string): PlaygroundControl[] {
  const controls: PlaygroundControl[] = [];
  for (const prop of props) {
    if (SKIP_PROPS.has(prop.name) || prop.name.startsWith('on')) continue;
    const type = prop.type.trim();
    const defaultValue = strippedDefault(prop.defaultValue);
    const hasDefault = defaultValue != null;

    // 文档用 never 标注“不支持此 prop”（例如 Skeleton / Spinner 的 children）。
    // 若仍生成控件，预览会把标题当子节点传进去，Skeleton 会渲染出真实文字，
    // 脉冲动画降低不透明度时还会触发对比度门禁。
    if (type === 'never') continue;

    if (prop.name === 'children' || type.includes('ReactNode')) {
      if (prop.name === 'icon' || prop.name === 'startContent' || prop.name === 'endContent') {
        continue;
      }
      if (type.includes('LucideIcon')) continue;
      controls.push({
        name: prop.name,
        kind: 'textarea',
        options: [],
        initial: defaultValue ?? (SEEDED_TEXT_PROPS.has(prop.name) ? seedTitle : ''),
        hasDefault,
        description: prop.description,
      });
      continue;
    }

    if (type === 'boolean') {
      controls.push({
        name: prop.name,
        kind: 'boolean',
        options: [],
        initial: defaultValue === 'true',
        hasDefault,
        description: prop.description,
      });
      continue;
    }

    const enumOptions = parseEnumOptions(type);
    if (enumOptions.length > 0) {
      const initial =
        defaultValue != null && enumOptions.includes(defaultValue)
          ? defaultValue
          : enumOptions[0];
      controls.push({
        name: prop.name,
        kind: 'enum',
        options: enumOptions,
        initial,
        hasDefault,
        description: prop.description,
      });
      continue;
    }

    if (type === 'number') {
      controls.push({
        name: prop.name,
        kind: 'number',
        options: [],
        initial: numberFromDefault(prop.defaultValue),
        hasDefault,
        description: prop.description,
      });
      continue;
    }

    if (type === 'string') {
      controls.push({
        name: prop.name,
        kind: 'string',
        options: [],
        initial: defaultValue ?? (SEEDED_TEXT_PROPS.has(prop.name) ? seedTitle : ''),
        hasDefault,
        description: prop.description,
      });
    }
  }
  return controls;
}

export function initialValues(controls: PlaygroundControl[]): PlaygroundValues {
  return Object.fromEntries(controls.map((control) => [control.name, control.initial]));
}

/** 与该控件的初始基准不同才写进 JSX；没有文档默认值的枚举/文本从第一项开始。 */
export function isPropIncluded(
  control: PlaygroundControl,
  value: string | number | boolean | undefined,
): boolean {
  if (value === undefined) return false;
  if (control.kind === 'boolean') {
    // 没有文档默认值的布尔只在勾选时出现；false 是“不写”的默认。
    if (!control.hasDefault) return value === true;
    return value !== control.initial;
  }
  if (control.kind === 'number') {
    // 清空的数字输入不传给组件，避免变成 0。
    if (value === '' || typeof value !== 'number' || Number.isNaN(value)) return false;
    return !control.hasDefault || value !== control.initial;
  }
  if (control.kind === 'string' || control.kind === 'textarea') {
    if (typeof value !== 'string' || value === '') return false;
    return true;
  }
  if (!control.hasDefault) return true;
  return value !== control.initial;
}

export interface PreviewElement {
  props: Record<string, unknown>;
  children?: string;
}

/** 生成真实元素的 props 与 children，供 createElement 渲染。 */
export function buildPreview(
  controls: PlaygroundControl[],
  values: PlaygroundValues,
): PreviewElement {
  const props: Record<string, unknown> = {};
  let children: string | undefined;
  for (const control of controls) {
    const value = values[control.name];
    if (!isPropIncluded(control, value)) continue;
    if (control.name === 'children') {
      children = String(value);
      continue;
    }
    if (control.kind === 'number') props[control.name] = Number(value);
    else if (control.kind === 'boolean') props[control.name] = value === true;
    else props[control.name] = value;
  }
  return { props, children };
}

function escapeAttribute(value: string): string {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;');
}

/** 生成可复制的 JSX 源码；只展示真实渲染用到的 prop。
 *  childrenOverride 用于结构型组件的预览垫片（裸文本 children 无法构成合法列表）。 */
export function buildJsx(
  componentName: string,
  controls: PlaygroundControl[],
  values: PlaygroundValues,
  childrenOverride?: string,
): string {
  const attributes: string[] = [];
  let children: string | undefined;
  for (const control of controls) {
    const value = values[control.name];
    if (!isPropIncluded(control, value)) continue;
    if (control.name === 'children') {
      children = String(value);
      continue;
    }
    if (control.kind === 'boolean') {
      attributes.push(value === true ? control.name : `${control.name}={false}`);
    } else if (control.kind === 'number') {
      attributes.push(`${control.name}={${Number(value)}}`);
    } else {
      attributes.push(`${control.name}="${escapeAttribute(String(value))}"`);
    }
  }

  if (childrenOverride !== undefined) children = childrenOverride;
  const open = attributes.length > 0 ? `<${componentName} ${attributes.join(' ')}` : `<${componentName}`;
  if (children == null || children === '') return `${open} />`;
  if (children.includes('\n')) {
    const indented = children
      .split('\n')
      .map((line) => `  ${line}`)
      .join('\n');
    return `${open}>\n${indented}\n</${componentName}>`;
  }
  return `${open}>${children}</${componentName}>`;
}
