// 组件文档的数据契约：每组件一份 <Name>.doc.ts + <Name>.demo.tsx。
// 文档站从这些数据生成页面，禁止在页面里硬编码组件清单（AGENTS.md 第 8 节）。
import type { ComponentType } from 'react';

export type ComponentCategory =
  | 'controls'
  | 'overlays'
  | 'forms'
  | 'feedback'
  | 'display'
  | 'layout';

export type ComponentStatus = 'stable' | 'new' | 'experimental';

export interface PropRow {
  name: string;
  type: string;
  defaultValue?: string;
  description: string;
}

export interface StateRow {
  state: string;
  behavior: string;
}

export interface A11yRow {
  criterion: string;
  implementation: string;
}

export interface ThemingRow {
  hook: string;
  description: string;
}

export interface ComponentDoc {
  /** URL slug，小写 kebab-case，例如 dropdown-menu */
  slug: string;
  /** 组件导出名，例如 DropdownMenu */
  name: string;
  /** Display title, e.g. Dropdown menu */
  title: string;
  summary: string;
  category: ComponentCategory;
  status: ComponentStatus;
  /** 引入的批次，用于 gallery 分组与进度核对 */
  batch: number;
  props: PropRow[];
  states: StateRow[];
  a11y: A11yRow[];
  theming: ThemingRow[];
  related?: string[];
}

export interface DemoEntry {
  id: string;
  title: string;
  description?: string;
  /** 演示必须明暗两态可见：gallery 会并排渲染 light/dark 两个作用域。
      含 Portal 的演示（Dialog、Menu…）设为 true，只渲染一份并跟随站点主题，
      因为 Portal 会脱离局部作用域；其明暗两态由 visual-check 的整页截图覆盖。 */
  portal?: boolean;
  /** Portal 演示的打开方式；visual-check 用它截取浮层展开态。 */
  openVia?: 'click' | 'hover' | 'context-menu';
  render: ComponentType;
}

/** 构建期从 .demo.tsx 抽出的示例元数据：不含 render，搜索索引与目录只用它。 */
export interface DemoMeta {
  id: string;
  title: string;
  description?: string;
  portal?: boolean;
  openVia?: DemoEntry['openVia'];
}

/** 构建期从 .doc.ts 抽出的文档索引：侧栏、组件列表与搜索只用它。
 *  完整的 props / states / a11y / theming 正文按路由懒加载，不进首屏。 */
export interface DocMeta {
  slug: string;
  name: string;
  title: string;
  summary: string;
  category: ComponentCategory;
  status: ComponentStatus;
  batch: number;
  /** props 表的 name 原样（可能把一组 prop 写在一起），搜索时再拆。 */
  propNames: string[];
}

export const CATEGORY_LABELS: Record<ComponentCategory, string> = {
  controls: 'Controls',
  overlays: 'Overlays',
  forms: 'Forms',
  feedback: 'Feedback',
  display: 'Display',
  layout: 'Layout',
};
