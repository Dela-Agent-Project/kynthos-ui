import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Overlay } from './Overlay';

describe('Overlay', () => {
  it('always 默认显示，渲染底座与内容', () => {
    const { container } = render(
      <Overlay content={<button type="button">Quick view</button>}>
        <span>Media</span>
      </Overlay>,
    );
    const root = container.querySelector('[data-slot="overlay"]');
    expect(root).toHaveAttribute('data-show-on', 'always');
    expect(root).toHaveAttribute('data-position', 'fill');
    expect(root).toHaveAttribute('data-align', 'end');
    const layer = container.querySelector('[data-slot="overlay-layer"]');
    expect(layer).toHaveAttribute('data-visible', 'true');
    expect(layer).toHaveClass('k:opacity-100', 'k:bg-media/65', 'k:text-on-media');
    expect(screen.getByRole('button', { name: 'Quick view' })).toBeInTheDocument();
    expect(screen.getByText('Media')).toBeInTheDocument();
  });

  it('hover 触发默认透明、悬停或聚焦显示', () => {
    const { container } = render(
      <Overlay content={<span>Actions</span>} showOn="hover">
        <span>Media</span>
      </Overlay>,
    );
    const layer = container.querySelector('[data-slot="overlay-layer"]');
    expect(layer).not.toHaveAttribute('data-visible');
    expect(layer).toHaveClass('k:opacity-0', 'k:pointer-events-none');
    expect(layer).toHaveClass('k:group-hover:opacity-100', 'k:group-focus-within:opacity-100');
  });

  it('focus 只响应聚焦，hover-or-focus 作为 hover 别名', () => {
    const { container: focus } = render(
      <Overlay content={<span>Actions</span>} showOn="focus">
        <span>Media</span>
      </Overlay>,
    );
    const focusLayer = focus.querySelector('[data-slot="overlay-layer"]');
    expect(focusLayer).toHaveClass('k:group-focus-within:opacity-100');
    expect(focusLayer).not.toHaveClass('k:group-hover:opacity-100');

    const { container: alias } = render(
      <Overlay content={<span>Actions</span>} showOn="hover-or-focus">
        <span>Media</span>
      </Overlay>,
    );
    expect(alias.querySelector('[data-slot="overlay-layer"]')).toHaveClass(
      'k:group-hover:opacity-100',
    );
  });

  it('受控 isOpen 覆盖 showOn', () => {
    const { container, rerender } = render(
      <Overlay content={<span>Actions</span>} isOpen={false} showOn="hover">
        <span>Media</span>
      </Overlay>,
    );
    const layer = container.querySelector('[data-slot="overlay-layer"]');
    expect(layer).toHaveClass('k:opacity-0');
    expect(layer).not.toHaveClass('k:group-hover:opacity-100');

    rerender(
      <Overlay content={<span>Actions</span>} isOpen showOn="hover">
        <span>Media</span>
      </Overlay>,
    );
    expect(container.querySelector('[data-slot="overlay-layer"]')).toHaveClass('k:opacity-100');
  });

  it('scrim light / none 与 position、align 生效', () => {
    const { container: light } = render(
      <Overlay align="center" content={<span>Actions</span>} position="bottom" scrim="light">
        <span>Media</span>
      </Overlay>,
    );
    const lightLayer = light.querySelector('[data-slot="overlay-layer"]');
    expect(lightLayer).toHaveClass('k:bg-surface/75', 'k:text-ink');
    expect(lightLayer).toHaveClass('k:inset-x-0', 'k:bottom-0', 'k:items-center', 'k:justify-center');
    expect(light.querySelector('[data-slot="overlay"]')).toHaveAttribute('data-scrim', 'light');

    const { container: none } = render(
      <Overlay content={<span>Actions</span>} scrim={false}>
        <span>Media</span>
      </Overlay>,
    );
    const noneLayer = none.querySelector('[data-slot="overlay-layer"]');
    expect(noneLayer).not.toHaveClass('k:bg-scrim');
    expect(none.querySelector('[data-slot="overlay"]')).toHaveAttribute('data-scrim', 'none');
  });

  it('合并 className 并透传属性', () => {
    const { container } = render(
      <Overlay className="k:rounded-card" content={<span>Actions</span>} data-testid="hero">
        <span>Media</span>
      </Overlay>,
    );
    const root = container.querySelector('[data-testid="hero"]');
    expect(root).toHaveClass('kynthos-overlay', 'k:group', 'k:rounded-card');
  });
});
