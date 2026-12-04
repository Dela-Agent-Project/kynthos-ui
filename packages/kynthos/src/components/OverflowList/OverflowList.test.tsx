import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { OverflowList } from './OverflowList';
import type { OverflowItem } from './OverflowList';

function installResizeObserver() {
  const original = globalThis.ResizeObserver;
  let callback: (() => void) | null = null;
  globalThis.ResizeObserver = class {
    constructor(next: () => void) {
      callback = next;
    }
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  return {
    trigger: () => {
      act(() => {
        callback?.();
      });
    },
    restore: () => {
      globalThis.ResizeObserver = original;
    },
  };
}

const labels = ['Overview', 'Activity', 'Settings', 'Members', 'Billing'];

function renderList(extra?: {
  overflowRenderer?: (items: OverflowItem[]) => React.ReactNode;
  onOverflowChange?: (items: OverflowItem[]) => void;
  collapseFrom?: 'start' | 'end';
  minVisibleItems?: number;
  maxVisibleItems?: number;
}) {
  return render(
    <OverflowList
      collapseFrom={extra?.collapseFrom}
      gap={2}
      maxVisibleItems={extra?.maxVisibleItems}
      minVisibleItems={extra?.minVisibleItems}
      onOverflowChange={extra?.onOverflowChange}
      overflowRenderer={extra?.overflowRenderer ?? ((items) => <button type="button">+{items.length} more</button>)}
    >
      {labels.map((label) => (
        <button key={label} type="button">
          {label}
        </button>
      ))}
    </OverflowList>,
  );
}

function defineWidths(rootWidth: number, itemWidth = 80, indicatorWidth = 60) {
  const root = document.querySelector('[data-slot="overflow-list-root"]') as HTMLElement;
  Object.defineProperty(root, 'clientWidth', { configurable: true, value: rootWidth });
  document.querySelectorAll('[data-measure-index]').forEach((node) => {
    Object.defineProperty(node, 'offsetWidth', { configurable: true, value: itemWidth });
  });
  document.querySelectorAll('[data-measure-indicator]').forEach((node) => {
    Object.defineProperty(node, 'offsetWidth', { configurable: true, value: indicatorWidth });
  });
  return root;
}

// jsdom 不解析 Tailwind 的 gap 类，columnGap 恒为空串；这里把真实布局间距
// 注入 getComputedStyle，让组件的「量出来的间距」在测试里可控。
let columnGapPx = 8;

function installComputedGap() {
  const original = window.getComputedStyle;
  return vi.spyOn(window, 'getComputedStyle').mockImplementation((element, pseudo) => {
    const style = original.call(window, element, pseudo);
    Object.defineProperty(style, 'columnGap', {
      configurable: true,
      value: `${columnGapPx}px`,
    });
    return style;
  });
}

describe('OverflowList', () => {
  let gapSpy: ReturnType<typeof installComputedGap>;

  beforeEach(() => {
    columnGapPx = 8;
    gapSpy = installComputedGap();
  });

  afterEach(() => {
    gapSpy.mockRestore();
  });

  it('默认渲染为命名 list，每个可见项目是 listitem，测量层隐藏', () => {
    renderList();
    const list = screen.getAllByRole('list')[0];
    expect(list).toHaveClass('kynthos-overflow-list-row');
    expect(screen.getAllByRole('listitem').length).toBeGreaterThanOrEqual(5);
    const measure = document.querySelector('[data-slot="overflow-list-measure"]');
    expect(measure).toHaveAttribute('aria-hidden', 'true');
  });

  it('宽度不足时从末尾折叠，渲染溢出指示器并报告隐藏项', async () => {
    const onOverflowChange = vi.fn();
    const handle = installResizeObserver();
    try {
      renderList({ onOverflowChange });
      const root = defineWidths(300);
      handle.trigger();

      expect(root.querySelector('[data-slot="overflow-list"]')).toHaveAttribute('data-overflowing', 'true');
      const visibleItems = document.querySelectorAll('[data-slot="overflow-list-item"]');
      expect(visibleItems).toHaveLength(2);
      expect(visibleItems[0]).toHaveTextContent('Overview');
      expect(visibleItems[1]).toHaveTextContent('Activity');
      expect(screen.getByRole('button', { name: '+3 more' })).toBeInTheDocument();
      expect(onOverflowChange).toHaveBeenLastCalledWith([
        expect.objectContaining({ index: 2 }),
        expect.objectContaining({ index: 3 }),
        expect.objectContaining({ index: 4 }),
      ]);
      expect(onOverflowChange.mock.calls[0]?.[0]).toHaveLength(3);
    } finally {
      handle.restore();
    }
  });

  it('collapseFrom=start 时保留末尾项目，指示器在开头', () => {
    const handle = installResizeObserver();
    try {
      renderList({ collapseFrom: 'start' });
      defineWidths(300);
      handle.trigger();

      const list = document.querySelector('[data-slot="overflow-list"]') as HTMLElement;
      const children = Array.from(list.children);
      expect(children[0]).toHaveAttribute('data-slot', 'overflow-list-indicator');
      expect(children[1]).toHaveTextContent('Members');
      expect(children[2]).toHaveTextContent('Billing');
    } finally {
      handle.restore();
    }
  });

  it('maxVisibleItems 在宽度充足时仍然封顶', () => {
    const handle = installResizeObserver();
    try {
      renderList({ maxVisibleItems: 3 });
      defineWidths(2000);
      handle.trigger();

      const visibleItems = document.querySelectorAll('[data-slot="overflow-list-item"]');
      expect(visibleItems).toHaveLength(3);
      expect(screen.getByRole('button', { name: '+2 more' })).toBeInTheDocument();
    } finally {
      handle.restore();
    }
  });

  it('minVisibleItems 在极窄容器里保底显示，即使会溢出', () => {
    const handle = installResizeObserver();
    try {
      renderList({ minVisibleItems: 2 });
      defineWidths(100);
      handle.trigger();

      const visibleItems = document.querySelectorAll('[data-slot="overflow-list-item"]');
      expect(visibleItems).toHaveLength(2);
      expect(screen.getByRole('button', { name: '+3 more' })).toBeInTheDocument();
    } finally {
      handle.restore();
    }
  });

  it('宽度充足时不显示指示器，onOverflowChange 保持静默', () => {
    const onOverflowChange = vi.fn();
    const handle = installResizeObserver();
    try {
      renderList({ onOverflowChange });
      defineWidths(2000);
      handle.trigger();

      expect(screen.queryByRole('button', { name: /more/ })).toBeNull();
      expect(onOverflowChange).not.toHaveBeenCalled();
      expect(document.querySelector('[data-slot="overflow-list"]')).not.toHaveAttribute(
        'data-overflowing',
      );
    } finally {
      handle.restore();
    }
  });

  it('溢出指示器里的控件可点击', async () => {
    const user = userEvent.setup();
    const handle = installResizeObserver();
    try {
      renderList();
      defineWidths(300);
      handle.trigger();
      const more = screen.getByRole('button', { name: '+3 more' });
      await user.click(more);
      expect(more).toBeInTheDocument();
    } finally {
      handle.restore();
    }
  });

  it('间距取自真实布局而不是写死的 gap * 4', () => {
    const handle = installResizeObserver();
    try {
      renderList();
      defineWidths(300);
      handle.trigger();
      // 80*3 + 60 + 8*3 = 324 > 300，只放得下两项。
      expect(document.querySelectorAll('[data-slot="overflow-list-item"]')).toHaveLength(2);

      // 间距归零后同样的宽度能多放一项：间距确实参与并来自测量。
      columnGapPx = 0;
      handle.trigger();
      expect(document.querySelectorAll('[data-slot="overflow-list-item"]')).toHaveLength(3);
    } finally {
      handle.restore();
    }
  });
});
