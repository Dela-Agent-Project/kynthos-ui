import type * as React from 'react';

// Chat 的槽位判空规则：null、undefined、false、'' 与其余布尔值视为“无内容”，
// 数字 0 与任何 React 节点（包括渲染结果为 null 的自定义组件）视为有内容。
// 与 astryx 的 isRenderable 语义一致；不检查组件渲染结果。
export function isRenderable(node: React.ReactNode): boolean {
  if (node == null) return false;
  if (typeof node === 'boolean') return false;
  if (node === '') return false;
  return true;
}
