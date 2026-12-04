import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Code } from './Code';

describe('Code', () => {
  it('渲染 ltr 的 code 元素与默认样式', () => {
    const { container } = render(<Code>const count = 0</Code>);
    const code = container.querySelector('[data-slot="code"]');
    expect(code?.tagName).toBe('CODE');
    expect(code).toHaveAttribute('dir', 'ltr');
    expect(code).toHaveAttribute('data-color', 'primary');
    expect(code).toHaveClass('kynthos-code', 'k:font-mono', 'k:bg-inset', 'k:text-ink');
  });

  it('secondary 与 inherit 使用对应文字色', () => {
    const { container: secondary } = render(<Code color="secondary">npm run build</Code>);
    expect(secondary.querySelector('[data-slot="code"]')).toHaveClass('k:text-ink-2');

    const { container: inherit } = render(<Code color="inherit">value</Code>);
    expect(inherit.querySelector('[data-slot="code"]')).not.toHaveClass('k:text-ink');
  });

  it('size=inherit 跟随周围字号并写 data-size', () => {
    const { container } = render(<Code size="inherit">value</Code>);
    const code = container.querySelector<HTMLElement>('[data-slot="code"]');
    expect(code).toHaveAttribute('data-size', 'inherit');
    expect(code?.style.fontSize).toBe('inherit');
  });

  it('合并 className 并透传属性', () => {
    const { container } = render(
      <Code className="k:whitespace-nowrap" data-testid="snippet" title="Variable">
        pattern
      </Code>,
    );
    const code = container.querySelector('[data-testid="snippet"]');
    expect(code).toHaveClass('kynthos-code', 'k:whitespace-nowrap');
    expect(code).toHaveAttribute('title', 'Variable');
  });
});
