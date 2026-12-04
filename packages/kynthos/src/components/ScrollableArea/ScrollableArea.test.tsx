import { act, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ScrollableArea } from './ScrollableArea';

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

function defineScrollMetrics(
  element: HTMLElement,
  metrics: { scrollHeight?: number; clientHeight?: number; scrollWidth?: number; clientWidth?: number },
) {
  Object.entries(metrics).forEach(([key, value]) => {
    Object.defineProperty(element, key, { configurable: true, value });
  });
}

describe('ScrollableArea', () => {
  it('默认命名 group、block 轴、无溢出时不占 Tab 序', () => {
    render(
      <ScrollableArea label="Activity log">
        <p>One line</p>
      </ScrollableArea>,
    );
    const area = screen.getByRole('group', { name: 'Activity log' });
    expect(area).toHaveClass('kynthos-scrollable-area', 'k:overflow-y-auto', 'k:overflow-x-hidden');
    expect(area).toHaveAttribute('data-axis', 'block');
    expect(area).not.toHaveAttribute('tabindex');
    expect(area).not.toHaveAttribute('data-scrollable');
  });

  it('role=region 时成为命名的地标', () => {
    render(
      <ScrollableArea label="Transcript" role="region">
        <p>Content</p>
      </ScrollableArea>,
    );
    expect(screen.getByRole('region', { name: 'Transcript' })).toBeInTheDocument();
  });

  it('block 轴溢出时进入 Tab 序并写 data-scrollable', () => {
    const handle = installResizeObserver();
    try {
      render(
        <ScrollableArea label="Activity log">
          <p>Content</p>
        </ScrollableArea>,
      );
      const area = screen.getByRole('group', { name: 'Activity log' });
      defineScrollMetrics(area, { scrollHeight: 400, clientHeight: 200, scrollWidth: 200, clientWidth: 200 });
      handle.trigger();

      expect(area).toHaveAttribute('tabindex', '0');
      expect(area).toHaveAttribute('data-scrollable', 'true');
      expect(area).toHaveAttribute('data-scrollable-block', 'true');
      expect(area).not.toHaveAttribute('data-scrollable-inline');
    } finally {
      handle.restore();
    }
  });

  it('inline 轴只看横向溢出；both 轴任一方向都可滚动', () => {
    const handle = installResizeObserver();
    try {
      const { rerender } = render(
        <ScrollableArea axis="inline" label="Inline">
          <p>Content</p>
        </ScrollableArea>,
      );
      let area = screen.getByRole('group', { name: 'Inline' });
      expect(area).toHaveClass('k:overflow-x-auto', 'k:overflow-y-hidden');
      defineScrollMetrics(area, { scrollHeight: 400, clientHeight: 200, scrollWidth: 400, clientWidth: 200 });
      handle.trigger();
      expect(area).toHaveAttribute('data-scrollable-inline', 'true');
      expect(area).not.toHaveAttribute('data-scrollable-block');

      rerender(
        <ScrollableArea axis="both" label="Both">
          <p>Content</p>
        </ScrollableArea>,
      );
      area = screen.getByRole('group', { name: 'Both' });
      defineScrollMetrics(area, { scrollHeight: 400, clientHeight: 200, scrollWidth: 200, clientWidth: 200 });
      handle.trigger();
      expect(area).toHaveAttribute('data-scrollable', 'true');
      expect(area).toHaveAttribute('data-scrollable-block', 'true');
    } finally {
      handle.restore();
    }
  });

  it('overscroll=contain 只作用于有效轴', () => {
    const { rerender } = render(
      <ScrollableArea label="Block" overscroll="contain">
        <p>Content</p>
      </ScrollableArea>,
    );
    expect(screen.getByRole('group', { name: 'Block' })).toHaveClass('k:overscroll-y-contain');

    rerender(
      <ScrollableArea axis="inline" label="Inline" overscroll="contain">
        <p>Content</p>
      </ScrollableArea>,
    );
    expect(screen.getByRole('group', { name: 'Inline' })).toHaveClass('k:overscroll-x-contain');

    rerender(
      <ScrollableArea axis="both" label="Both" overscroll="contain">
        <p>Content</p>
      </ScrollableArea>,
    );
    expect(screen.getByRole('group', { name: 'Both' })).toHaveClass('k:overscroll-contain');
  });

  it('尺寸数字按像素、字符串原样', () => {
    render(
      <ScrollableArea height={240} label="Sized" maxWidth="30rem" width={320}>
        <p>Content</p>
      </ScrollableArea>,
    );
    expect(screen.getByRole('group', { name: 'Sized' })).toHaveStyle({
      height: '240px',
      maxWidth: '480px',
      width: '320px',
    });
  });

  it('逻辑内边距：更具体的值覆盖更宽的值，不叠两套 padding', () => {
    render(
      <ScrollableArea
        label="Padded"
        padding={2}
        paddingBlockEnd={4}
        paddingInline={3}
        paddingInlineStart={1}
      >
        <p>Content</p>
      </ScrollableArea>,
    );
    const content = document.querySelector('[data-slot="scrollable-area-content"]') as HTMLElement;
    expect(content).toHaveClass('k:pt-2', 'k:pb-4', 'k:ps-1', 'k:pe-3');
    expect(content).not.toHaveClass('k:p-2', 'k:px-3');
  });

  it('内容盒按轴获得最小尺寸，children 直接渲染', () => {
    const { rerender } = render(
      <ScrollableArea label="Block">
        <button type="button">Action</button>
      </ScrollableArea>,
    );
    const content = document.querySelector('[data-slot="scrollable-area-content"]') as HTMLElement;
    expect(content).toHaveClass('k:min-h-full');
    expect(screen.getByRole('button', { name: 'Action' })).toBeInTheDocument();

    rerender(
      <ScrollableArea axis="inline" label="Inline">
        <button type="button">Action</button>
      </ScrollableArea>,
    );
    expect(document.querySelector('[data-slot="scrollable-area-content"]')).toHaveClass(
      'k:w-max',
      'k:min-w-full',
    );
  });
});
