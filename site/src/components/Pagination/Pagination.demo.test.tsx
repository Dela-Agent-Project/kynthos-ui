import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { demos } from './Pagination.demo';

function getDemo(id: string) {
  const demo = demos.find((entry) => entry.id === id);
  if (demo == null) throw new Error(`Missing demo: ${id}`);
  return demo.render;
}

describe('Pagination narrow-container demo', () => {
  it('变体示例是可聚焦的横向滚动区域，点阵允许换行', () => {
    const Variants = getDemo('variants');
    render(<Variants />);

    const scroller = screen.getByRole('group', { name: 'Pagination variants' });
    expect(scroller).toHaveAttribute('tabindex', '0');
    expect(scroller).toHaveClass('k:overflow-x-auto');

    const dotsList = scroller.querySelector('[data-variant="dots"] ol');
    expect(dotsList).not.toBeNull();
    expect(dotsList).toHaveClass('k:flex-wrap');
  });
});
