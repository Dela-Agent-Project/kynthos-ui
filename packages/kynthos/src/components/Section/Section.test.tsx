import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Section } from './Section';

describe('Section', () => {
  it('默认 section 变体、四边 padding-4 与 section 语义', () => {
    const { container } = render(<Section>Body</Section>);
    const section = container.querySelector('section');
    expect(section).not.toBeNull();
    expect(section).toHaveAttribute('data-slot', 'section');
    expect(section).toHaveAttribute('data-variant', 'section');
    expect(section).toHaveClass('k:bg-surface', 'k:pt-4', 'k:pb-4', 'k:ps-4', 'k:pe-4');
  });

  it('transparent 无背景，muted 使用 inset', () => {
    const { container: transparent } = render(<Section variant="transparent">Body</Section>);
    expect(transparent.querySelector('section')).not.toHaveClass('k:bg-surface');
    expect(transparent.querySelector('section')).not.toHaveClass('k:bg-inset');

    const { container: muted } = render(<Section variant="muted">Body</Section>);
    expect(muted.querySelector('section')).toHaveClass('k:bg-inset');
  });

  it('dividers 支持多边组合', () => {
    const { container } = render(
      <Section dividers={['top', 'bottom', 'start', 'end']}>Body</Section>,
    );
    expect(container.querySelector('section')).toHaveClass(
      'k:border-t',
      'k:border-b',
      'k:border-s',
      'k:border-e',
    );
  });

  it('padding 优先级：单边 > 轴向 > 总 padding', () => {
    const { container } = render(
      <Section padding={4} paddingBlock={2} paddingBlockStart={1} paddingInline={6} paddingInlineEnd={0}>
        Body
      </Section>,
    );
    const section = container.querySelector('section');
    expect(section).toHaveClass('k:pt-1', 'k:pb-2', 'k:ps-6', 'k:pe-0');
    expect(section).not.toHaveClass('k:pt-4');
  });

  it('尺寸数字按像素、字符串原样输出，style 可覆盖', () => {
    const { container } = render(
      <Section maxWidth={720} minHeight="12rem" width="100%" style={{ width: '50%' }}>
        Body
      </Section>,
    );
    const section = container.querySelector('section') as HTMLElement;
    expect(section.style.maxWidth).toBe('720px');
    expect(section.style.minHeight).toBe('12rem');
    expect(section.style.width).toBe('50%');
  });

  it('合并 className 并透传属性', () => {
    const { container } = render(
      <Section aria-label="Profile" className="custom-section">
        Body
      </Section>,
    );
    const section = container.querySelector('section');
    expect(section).toHaveClass('kynthos-section', 'custom-section');
    expect(section).toHaveAttribute('aria-label', 'Profile');
  });
});
