import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { demos } from './Toast.demo';

function getDemo(id: string) {
  const demo = demos.find((entry) => entry.id === id);
  if (demo == null) throw new Error(`Missing demo: ${id}`);
  return demo.render;
}

describe('Toast demo viewports', () => {
  it('同页三个示例各有 viewport，并用不同的顶部位置避免重叠', () => {
    const Tones = getDemo('tones');
    const Action = getDemo('action');
    const Persistent = getDemo('persistent');
    render(
      <>
        <Tones />
        <Action />
        <Persistent />
      </>,
    );

    const viewports = Array.from(
      document.querySelectorAll<HTMLElement>('[data-slot="toast-viewport"]'),
    );
    expect(viewports).toHaveLength(3);
    expect(viewports.filter((element) => element.className.includes('k:top-40'))).toHaveLength(1);
    expect(viewports.filter((element) => element.className.includes('k:top-80'))).toHaveLength(1);
    // 第一个示例留在默认的 top-0；三者位置互不相同。
    const tops = viewports.map((element) => {
      if (element.className.includes('k:top-40')) return '160';
      if (element.className.includes('k:top-80')) return '320';
      return '0';
    });
    expect(new Set(tops).size).toBe(3);

    // 三个示例的触发按钮都还在，说明定位调整没有牺牲可操作性。
    expect(screen.getByRole('button', { name: 'Show success' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Delete draft' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Show persistent notice' })).toBeInTheDocument();
  });
});
