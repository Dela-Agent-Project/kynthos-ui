import { act, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TableScroller } from './TableScroller';

// jsdom 没有 ResizeObserver：换成可控回调，模拟内容变宽后重新测量。
let resizeCallback: (() => void) | undefined;

class ResizeObserverMock {
  constructor(callback: () => void) {
    resizeCallback = callback;
  }
  observe() {}
  disconnect() {}
}

globalThis.ResizeObserver = ResizeObserverMock as unknown as typeof ResizeObserver;

function renderScroller() {
  const { container } = render(
    <TableScroller label="Button props">
      <table>
        <tbody>
          <tr>
            <td>variant</td>
          </tr>
        </tbody>
      </table>
    </TableScroller>,
  );
  return container.firstElementChild as HTMLElement;
}

describe('TableScroller', () => {
  it('内容不溢出时不产生 tab 停靠点，也不占用地标', () => {
    const scroller = renderScroller();
    expect(screen.getByText('variant')).toBeInTheDocument();
    expect(scroller).not.toHaveAttribute('tabindex');
    expect(scroller).not.toHaveAttribute('role');
    expect(scroller).not.toHaveAttribute('aria-label');
  });

  it('内容溢出时进入 Tab 序并带上可访问名，键盘用户能滚动', () => {
    const scroller = renderScroller();
    Object.defineProperty(scroller, 'scrollWidth', { value: 900, configurable: true });
    Object.defineProperty(scroller, 'clientWidth', { value: 320, configurable: true });
    act(() => {
      resizeCallback?.();
    });
    expect(scroller).toHaveAttribute('tabindex', '0');
    expect(scroller).toHaveAttribute('role', 'region');
    expect(scroller).toHaveAttribute('aria-label', 'Button props');
    expect(scroller).toHaveAttribute('data-overflowing', 'true');
  });
});
