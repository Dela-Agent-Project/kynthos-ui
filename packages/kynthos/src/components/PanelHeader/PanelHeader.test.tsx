import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PanelHeader } from './PanelHeader';

describe('PanelHeader', () => {
  it('渲染 header，默认 bordered/md，带稳定类名与 data 反射', () => {
    render(
      <PanelHeader data-testid="header">
        <h3>Filters</h3>
      </PanelHeader>,
    );
    const header = screen.getByTestId('header');

    expect(header.tagName).toBe('HEADER');
    expect(header).toHaveClass(
      'kynthos-panel-header',
      'k:flex',
      'k:shrink-0',
      'k:items-center',
      'k:gap-2',
      'k:border-b',
      'k:border-line',
      'k:px-3',
      'k:h-control-lg',
    );
    expect(header).toHaveAttribute('data-slot', 'panel-header');
    expect(header).toHaveAttribute('data-variant', 'bordered');
    expect(header).toHaveAttribute('data-size', 'md');
    expect(header).not.toHaveClass('k:h-10');
  });

  it('plain variant 去掉边框与横内边距，改用 gap-1 / px-2', () => {
    render(<PanelHeader data-testid="header" variant="plain" />);
    const header = screen.getByTestId('header');

    expect(header).toHaveAttribute('data-variant', 'plain');
    expect(header).toHaveClass('k:gap-1', 'k:px-2');
    expect(header).not.toHaveClass('k:gap-2');
    expect(header).not.toHaveClass('k:border-b');
    expect(header).not.toHaveClass('k:border-line');
    expect(header).not.toHaveClass('k:px-3');
  });

  it('size="lg" 使用 48px 的 h-control-xl，并反射到 data-size', () => {
    render(<PanelHeader data-testid="header" size="lg" />);
    const header = screen.getByTestId('header');

    expect(header).toHaveAttribute('data-size', 'lg');
    expect(header).toHaveClass('k:h-control-xl');
    expect(header).not.toHaveClass('k:h-control-lg');
    expect(header).not.toHaveClass('k:h-11');
  });

  it('className 合并进根类名，其余 header 属性透传', () => {
    render(
      <PanelHeader
        data-testid="header"
        className="k:justify-between k:bg-surface"
        id="filters-header"
        aria-label="Filters"
      />,
    );
    const header = screen.getByTestId('header');

    expect(header).toHaveClass('kynthos-panel-header', 'k:justify-between', 'k:bg-surface');
    expect(header).toHaveAttribute('id', 'filters-header');
    expect(header).toHaveAttribute('aria-label', 'Filters');
  });

  it('children 按 DOM 顺序渲染，组件不额外包一层', () => {
    render(
      <PanelHeader data-testid="header">
        <h3>Filters</h3>
        <span>3 active</span>
      </PanelHeader>,
    );
    const header = screen.getByTestId('header');

    expect(header.children).toHaveLength(2);
    expect(header.children[0]?.tagName).toBe('H3');
    expect(header.children[1]?.tagName).toBe('SPAN');
    expect(screen.getByRole('heading', { level: 3, name: 'Filters' })).toBeInTheDocument();
  });

  it('不是交互控件：不加 role、tabIndex 或点击行为', () => {
    render(<PanelHeader data-testid="header" />);
    const header = screen.getByTestId('header');

    expect(header).not.toHaveAttribute('role');
    expect(header).not.toHaveAttribute('tabindex');
    expect(header).toHaveAttribute('data-variant', 'bordered');
  });
});
