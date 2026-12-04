import { useEffect, useId, useState } from 'react';
import type { DemoEntry } from '@/docs/types';
import { Resizable } from '@kynthos/ui';

// 禁用演示的回调：分隔线被禁用时组件根本不会调用它，保留一个空实现只为满足
// 必填的 onValueChange。
function ignoreResize() {}

// 演示在 375px 下不能把右栏挤成一条缝：手机把初始宽度压到 112px、上限 120px，
// 给右栏留出约 180px；桌面恢复 240/280 的演示宽度。
// 这是 demo 的布局决策，不是 Resizable 的 API；Resizable 只接收调用方给的数字。
function useCompactViewport() {
  const [compact, setCompact] = useState(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia('(max-width: 639px)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const media = window.matchMedia('(max-width: 639px)');
    const update = () => setCompact(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  return compact;
}

// 左右分栏：左侧宽度受控，vertical 分隔线调宽度。面板宽度用内联样式，
// 因为它在每次拖动时都变；其余样式全部走 token 类。
function SidebarDemo() {
  const panelId = useId();
  const compact = useCompactViewport();
  const min = compact ? 96 : 160;
  const max = compact ? 120 : 280;
  const reset = compact ? 112 : 240;
  const [width, setWidth] = useState(reset);
  const [resizing, setResizing] = useState(false);

  // 视口跨过断点时，已有宽度可能超出新的上下限；夹回可用范围，避免溢出。
  useEffect(() => {
    setWidth((value) => Math.min(Math.max(value, min), max));
  }, [min, max]);

  return (
    <div className="k:grid k:max-w-xl k:gap-2">
      <div className="k:flex k:h-64 k:overflow-hidden k:rounded-card k:border k:border-line k:bg-page">
        <div
          id={panelId}
          tabIndex={0}
          className="k:shrink-0 k:overflow-auto k:bg-surface k:p-3"
          style={{ width }}
        >
          <p className="k:text-sm k:font-medium k:text-ink">Course outline</p>
          <ul className="k:mt-2 k:grid k:gap-1 k:text-xs k:text-ink-2">
            <li>Week 1 · Graphs</li>
            <li>Week 2 · Shortest paths</li>
            <li>Week 3 · Trees</li>
            <li>Week 4 · Hashing</li>
          </ul>
        </div>
        <Resizable
          label="Resize sidebar"
          controlsId={panelId}
          orientation="vertical"
          value={width}
          min={min}
          max={max}
          step={20}
          resetValue={reset}
          onValueChange={setWidth}
          onResizingChange={setResizing}
        />
        <div tabIndex={0} className="k:min-w-0 k:flex-1 k:overflow-auto k:bg-page k:p-3">
          <p className="k:text-sm k:font-medium k:text-ink">Lecture notes</p>
          <p className="k:mt-2 k:text-xs k:text-ink-2">
            Breadth-first search visits vertices level by level. With an
            adjacency list it runs in time proportional to the vertices plus the
            edges.
          </p>
          <p className="k:mt-2 k:text-xs k:text-ink-2">
            Dijkstra&apos;s algorithm adds weights: always settle the unsettled
            vertex with the smallest known distance, then relax its neighbors.
          </p>
        </div>
      </div>
      <p className="k:text-xs k:text-ink-3">
        Sidebar width: {width} px{resizing ? ' · resizing' : ''}. Drag the
        divider, focus it and press the arrow keys, or double-click it to reset
        to {reset} px.
      </p>
    </div>
  );
}

// 上下分栏：上方高度受控，horizontal 分隔线调高度。方向键换成上下键。
function HorizontalDemo() {
  const panelId = useId();
  const [height, setHeight] = useState(160);

  return (
    <div className="k:grid k:max-w-xl k:gap-2">
      <div className="k:flex k:h-80 k:flex-col k:overflow-hidden k:rounded-card k:border k:border-line k:bg-page">
        <div
          id={panelId}
          className="k:shrink-0 k:overflow-auto k:bg-surface k:p-3"
          style={{ height }}
        >
          <p className="k:text-sm k:font-medium k:text-ink">Preview</p>
          <p className="k:mt-2 k:text-xs k:text-ink-2">
            The preview keeps a fixed height. Drag the horizontal divider to
            give it more room, or focus it and use ArrowDown and ArrowUp.
          </p>
        </div>
        <Resizable
          label="Resize preview panel"
          controlsId={panelId}
          orientation="horizontal"
          value={height}
          min={100}
          max={260}
          step={20}
          resetValue={160}
          onValueChange={setHeight}
        />
        <div className="k:min-h-0 k:flex-1 k:overflow-auto k:bg-page k:p-3">
          <p className="k:text-sm k:font-medium k:text-ink">Timeline</p>
          <ul className="k:mt-2 k:grid k:gap-1 k:text-xs k:text-ink-2">
            <li>09:00 · Topic selection</li>
            <li>09:20 · Reading sprint</li>
            <li>10:00 · Group discussion</li>
          </ul>
        </div>
      </div>
      <p className="k:text-xs k:text-ink-3">
        Preview height: {height} px. PageUp and PageDown move ten steps at
        once; Home and End jump to the bounds.
      </p>
    </div>
  );
}

// 禁用态：仍在 Tab 顺序里、仍能聚焦并朗读 aria-disabled，但指针、键盘与
// 双击都不会改值。面板宽度保持固定。
function DisabledDemo() {
  const panelId = useId();
  return (
    <div className="k:grid k:max-w-xl k:gap-2">
      <div className="k:flex k:h-40 k:overflow-hidden k:rounded-card k:border k:border-line k:bg-page">
        <div id={panelId} className="k:w-48 k:shrink-0 k:overflow-auto k:bg-surface k:p-3">
          <p className="k:text-sm k:font-medium k:text-ink">Pinned panel</p>
          <p className="k:mt-2 k:text-xs k:text-ink-2">
            This panel stays 192 px wide.
          </p>
        </div>
        <Resizable
          label="Resize pinned panel"
          controlsId={panelId}
          orientation="vertical"
          value={192}
          min={160}
          max={360}
          disabled
          onValueChange={ignoreResize}
        />
        <div tabIndex={0} className="k:min-w-0 k:flex-1 k:overflow-auto k:bg-page k:p-3">
          <p className="k:text-sm k:font-medium k:text-ink">Main content</p>
          <p className="k:mt-2 k:text-xs k:text-ink-2">
            The divider between these panels cannot be moved.
          </p>
        </div>
      </div>
      <p className="k:text-xs k:text-ink-3">
        The divider is disabled. Tab to it: the focus ring is visible and
        aria-disabled is announced, but pointer, keyboard and double-click input
        do nothing.
      </p>
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'sidebar',
    title: 'Sidebar width',
    description:
      'A vertical divider controls the width of the left panel. The parent owns the width; onValueChange reports every clamped change, and onResizingChange marks the start and end of a pointer drag so the final size can be saved once. Arrow keys, PageUp/PageDown, Home/End, and double-click to reset all work here.',
    render: SidebarDemo,
  },
  {
    id: 'horizontal',
    title: 'Horizontal split',
    description:
      'orientation="horizontal" draws a horizontal line and resizes height. The pointer drags along the vertical axis, and the keyboard uses ArrowDown and ArrowUp instead of Left and Right.',
    render: HorizontalDemo,
  },
  {
    id: 'disabled',
    title: 'Disabled',
    description:
      'A disabled separator keeps its Tab stop and announces aria-disabled, so keyboard and screen reader users can find it and hear why it does not respond. Pointer, keyboard, and double-click input are all ignored, and the current size stays visible.',
    render: DisabledDemo,
  },
];
