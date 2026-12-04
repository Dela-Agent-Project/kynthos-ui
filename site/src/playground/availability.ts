// 页内目录需要知道 Props Playground 会不会出现：组件页的目录由 ComponentDetail
// 统一生成，不能等 PropsPlayground 自己渲染后再补一项。
import * as KynthosUI from '@kynthos/ui';
import type { ComponentDoc } from '@/docs/types';
import { PLAYGROUND_DEGRADED, PLAYGROUND_SHIMS } from './playground-shims';
import { buildControls } from './props-model';

function hasExport(name: string): boolean {
  const candidate = (KynthosUI as unknown as Record<string, unknown>)[name];
  return typeof candidate === 'function' || (typeof candidate === 'object' && candidate !== null);
}

/** 与 PropsPlayground 的渲染条件保持一致；改动其中一处必须同步另一处。 */
export function hasPlayground(doc: ComponentDoc): boolean {
  if (PLAYGROUND_DEGRADED[doc.name] !== undefined) return true;
  const shim = PLAYGROUND_SHIMS[doc.name];
  if (!hasExport(doc.name) && shim?.Root === undefined) return false;
  if (shim?.hideControls === true) return true;
  const built = buildControls(doc.props, doc.title);
  const controls =
    shim?.children !== undefined
      ? built.filter((control) => control.name !== 'children')
      : built;
  return controls.length > 0 || shim?.children !== undefined || shim?.Root !== undefined;
}
