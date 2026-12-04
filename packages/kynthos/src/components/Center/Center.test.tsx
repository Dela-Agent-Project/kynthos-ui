import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Center } from './Center';

describe('Center', () => {
  it('默认双轴居中且是块级 flex', () => {
    const { container } = render(<Center>Body</Center>);
    const center = container.querySelector('[data-slot="center"]');
    expect(center).not.toBeNull();
    expect(center).toHaveClass('kynthos-center', 'k:flex', 'k:items-center', 'k:justify-center');
    expect(center).toHaveAttribute('data-axis', 'both');
  });

  it('horizontal 只居中主轴，vertical 只居中交叉轴', () => {
    const { container: horizontal } = render(<Center axis="horizontal">Body</Center>);
    expect(horizontal.querySelector('[data-slot="center"]')).toHaveClass('k:justify-center');
    expect(horizontal.querySelector('[data-slot="center"]')).not.toHaveClass('k:items-center');

    const { container: vertical } = render(<Center axis="vertical">Body</Center>);
    expect(vertical.querySelector('[data-slot="center"]')).toHaveClass('k:items-center');
    expect(vertical.querySelector('[data-slot="center"]')).not.toHaveClass('k:justify-center');
  });

  it('isInline 使用 inline-flex', () => {
    const { container } = render(<Center isInline>Body</Center>);
    const center = container.querySelector('[data-slot="center"]');
    expect(center).toHaveClass('k:inline-flex');
    expect(center).not.toHaveClass('k:flex');
  });

  it('尺寸数字按像素、字符串原样输出，style 可覆盖', () => {
    const { container } = render(
      <Center height="50%" maxWidth={720} minHeight="12rem" style={{ width: '25rem' }} width={320}>
        Body
      </Center>,
    );
    const center = container.querySelector<HTMLElement>('[data-slot="center"]');
    expect(center?.style.width).toBe('25rem');
    expect(center?.style.height).toBe('50%');
    expect(center?.style.maxWidth).toBe('720px');
    expect(center?.style.minHeight).toBe('12rem');
  });

  it('padding 优先级：单边 > 轴向 > 总 padding，未给时不输出内边距类', () => {
    const { container } = render(
      <Center padding={4} paddingBlock={2} paddingBlockStart={1} paddingInline={6} paddingInlineEnd={0}>
        Body
      </Center>,
    );
    const center = container.querySelector('[data-slot="center"]');
    expect(center).toHaveClass('k:pt-1', 'k:pb-2', 'k:ps-6', 'k:pe-0');
    expect(center).not.toHaveClass('k:pt-4');

    const { container: plain } = render(<Center>Body</Center>);
    expect(plain.querySelector('[data-slot="center"]')?.className).not.toContain('k:p');
  });

  it('合并 className 并透传属性', () => {
    const { container } = render(
      <Center aria-label="Empty state" className="custom-center" role="region">
        Body
      </Center>,
    );
    const center = container.querySelector('[data-slot="center"]');
    expect(center).toHaveClass('kynthos-center', 'custom-center');
    expect(center).toHaveAttribute('role', 'region');
    expect(center).toHaveAttribute('aria-label', 'Empty state');
  });
});
