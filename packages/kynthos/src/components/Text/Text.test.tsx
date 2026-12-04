import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Text } from './Text';

afterEach(() => {
  // 恢复被特定用例改写的布局度量。
  Reflect.deleteProperty(HTMLElement.prototype, 'scrollHeight');
  Reflect.deleteProperty(HTMLElement.prototype, 'clientHeight');
});

describe('Text', () => {
  it('renders a span with body type and primary color by default', () => {
    render(<Text>Body copy</Text>);
    const text = screen.getByText('Body copy');
    expect(text.tagName).toBe('SPAN');
    expect(text).toHaveClass('kynthos-text', 'k:text-base', 'k:leading-6', 'k:text-ink', 'k:inline');
    expect(text).toHaveAttribute('data-slot', 'text');
    expect(text).toHaveAttribute('data-type', 'body');
    expect(text).toHaveAttribute('data-color', 'primary');
  });

  it('supporting type defaults to secondary text', () => {
    render(<Text type="supporting">Helper</Text>);
    expect(screen.getByText('Helper')).toHaveClass('k:text-ink-2', 'k:text-sm');
  });

  it('size, weight and color override the type preset', () => {
    render(
      <Text type="body" size="2xl" weight="bold" color="accent">
        Title
      </Text>,
    );
    const text = screen.getByText('Title');
    expect(text).toHaveClass('k:text-2xl', 'k:font-bold', 'k:text-accent-ink');
  });

  it('supports polymorphic elements and block display', () => {
    render(
      <Text as="p" display="block" id="intro">
        Paragraph
      </Text>,
    );
    const text = screen.getByText('Paragraph');
    expect(text.tagName).toBe('P');
    expect(text).toHaveClass('k:block');
    expect(text).toHaveAttribute('id', 'intro');
  });

  it('truncates one line with the truncate recipe', () => {
    render(<Text maxLines={1}>A very long line that must clip</Text>);
    const text = screen.getByText('A very long line that must clip');
    expect(text).toHaveClass('k:truncate');
    expect(text).toHaveAttribute('data-max-lines', '1');
  });

  it('clamps multiple lines with an explicit line clamp', () => {
    render(<Text maxLines={3}>Three lines</Text>);
    const text = screen.getByText('Three lines');
    expect(text.style.display).toBe('-webkit-box');
    expect(text.style.webkitLineClamp).toBe('3');
    expect(text.style.overflow).toBe('hidden');
    expect(text).toHaveClass('k:overflow-hidden');
  });

  it('adds a native title only when content is actually truncated', () => {
    Object.defineProperty(HTMLElement.prototype, 'scrollHeight', {
      configurable: true,
      get: () => 120,
    });
    Object.defineProperty(HTMLElement.prototype, 'clientHeight', {
      configurable: true,
      get: () => 20,
    });
    render(<Text maxLines={1}>Truncated sentence</Text>);
    expect(screen.getByText('Truncated sentence')).toHaveAttribute('title', 'Truncated sentence');
  });

  it('does not add a title when the tooltip is disabled', () => {
    Object.defineProperty(HTMLElement.prototype, 'scrollHeight', {
      configurable: true,
      get: () => 120,
    });
    Object.defineProperty(HTMLElement.prototype, 'clientHeight', {
      configurable: true,
      get: () => 20,
    });
    render(
      <Text maxLines={1} hasTruncateTooltip={false}>
        Silent truncation
      </Text>,
    );
    expect(screen.getByText('Silent truncation')).not.toHaveAttribute('title');
  });

  it('maps wrap, word break and justification', () => {
    render(
      <Text wordBreak="break-all" textWrap="balance" justify="center">
        Wrapped
      </Text>,
    );
    const text = screen.getByText('Wrapped');
    expect(text).toHaveClass('k:break-all', 'k:text-balance', 'k:text-center');
  });

  it('disabled 颜色只用 ink-3，不再叠加 opacity 拉低对比度', () => {
    render(<Text color="disabled">Dimmed</Text>);
    const text = screen.getByText('Dimmed');
    expect(text).toHaveClass('k:text-ink-3');
    expect(text).not.toHaveClass('k:opacity-60');
    expect(text).not.toHaveClass('k:opacity-50');
  });

  it('data-slot 可被组合组件覆盖，默认仍是 text', () => {
    const { rerender } = render(<Text>Plain</Text>);
    expect(screen.getByText('Plain')).toHaveAttribute('data-slot', 'text');

    rerender(<Text data-slot="heading">Overridden</Text>);
    expect(screen.getByText('Overridden')).toHaveAttribute('data-slot', 'heading');
  });
});
