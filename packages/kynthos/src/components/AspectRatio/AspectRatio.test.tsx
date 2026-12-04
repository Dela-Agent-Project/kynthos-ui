import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AspectRatio } from './AspectRatio';

describe('AspectRatio', () => {
  it('默认矩形、按比例内联输出 aspect-ratio 并填满宽度', () => {
    const { container } = render(
      <AspectRatio ratio={16 / 9}>
        <img alt="Widescreen" src="image.jpg" />
      </AspectRatio>,
    );
    const root = container.querySelector<HTMLElement>('[data-slot="aspect-ratio"]');
    expect(root).not.toBeNull();
    expect(root).toHaveAttribute('data-shape', 'rectangle');
    expect(root).toHaveClass('kynthos-aspect-ratio', 'k:relative', 'k:w-full', 'k:overflow-clip');
    expect(Number.parseFloat(root?.style.aspectRatio ?? '0')).toBeCloseTo(16 / 9);
  });

  it('ellipse 使用整圆裁剪', () => {
    const { container } = render(
      <AspectRatio ratio={1} shape="ellipse">
        <span>Avatar</span>
      </AspectRatio>,
    );
    const root = container.querySelector('[data-slot="aspect-ratio"]');
    expect(root).toHaveClass('k:rounded-full');
    expect(root).toHaveAttribute('data-shape', 'ellipse');
  });

  it('fit=cover/contain 拉伸直接子元素，center 使用居中布局', () => {
    const { container: cover } = render(
      <AspectRatio fit="cover" ratio={4 / 3}>
        <img alt="Cover" src="cover.jpg" />
      </AspectRatio>,
    );
    const coverSlot = cover.querySelector('[data-slot="aspect-ratio-content"]');
    expect(coverSlot).toHaveClass('k:*:size-full', 'k:*:object-cover');

    const { container: contain } = render(
      <AspectRatio fit="contain" ratio={4 / 3}>
        <img alt="Contain" src="contain.jpg" />
      </AspectRatio>,
    );
    expect(contain.querySelector('[data-slot="aspect-ratio-content"]')).toHaveClass(
      'k:*:object-contain',
    );

    const { container: center } = render(
      <AspectRatio fit="center" ratio={1}>
        <span>Logo</span>
      </AspectRatio>,
    );
    const centerSlot = center.querySelector('[data-slot="aspect-ratio-content"]');
    expect(centerSlot).toHaveClass('k:flex', 'k:items-center', 'k:justify-center');
    expect(centerSlot).not.toHaveClass('k:*:size-full');
  });

  it('省略 fit 时不改动子元素，data-fit 不输出', () => {
    const { container } = render(
      <AspectRatio ratio={1}>
        <span>Plain</span>
      </AspectRatio>,
    );
    const root = container.querySelector('[data-slot="aspect-ratio"]');
    expect(root).not.toHaveAttribute('data-fit');
    expect(container.querySelector('[data-slot="aspect-ratio-content"]')).not.toHaveClass(
      'k:flex',
    );
  });

  it('style 可覆盖比例，其余属性透传', () => {
    const { container } = render(
      <AspectRatio
        aria-label="Preview"
        className="k:max-w-80"
        data-testid="ratio"
        ratio={2}
        style={{ aspectRatio: '4 / 3' }}
      >
        <span>Content</span>
      </AspectRatio>,
    );
    const root = container.querySelector<HTMLElement>('[data-testid="ratio"]');
    expect(root?.style.aspectRatio).toBe('4 / 3');
    expect(root).toHaveClass('k:max-w-80');
    expect(root).toHaveAttribute('aria-label', 'Preview');
  });
});
