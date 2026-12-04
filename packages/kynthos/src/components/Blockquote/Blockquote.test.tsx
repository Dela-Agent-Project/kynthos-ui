import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Blockquote } from './Blockquote';

describe('Blockquote', () => {
  it('使用原生 blockquote 语义并标记 data-slot', () => {
    const { container } = render(
      <Blockquote>
        <p>Design is how it works.</p>
      </Blockquote>,
    );
    const quote = container.querySelector('blockquote');
    expect(quote).not.toBeNull();
    expect(quote).toHaveAttribute('data-slot', 'blockquote');
    expect(screen.getByText('Design is how it works.')).toBeInTheDocument();
  });

  it('cite 渲染为裸 cite，不产生嵌套 footer 地标', () => {
    const { container } = render(
      <Blockquote cite="Steve Jobs">
        <p>Design is how it works.</p>
      </Blockquote>,
    );
    const cite = container.querySelector('cite');
    expect(cite).toHaveTextContent('Steve Jobs');
    expect(cite).toHaveAttribute('data-slot', 'blockquote-cite');
    expect(container.querySelector('footer')).toBeNull();
  });

  it('合并 className 并透传其余属性', () => {
    const { container } = render(
      <Blockquote className="custom-quote" id="quote-1">
        Text
      </Blockquote>,
    );
    const quote = container.querySelector('blockquote');
    expect(quote).toHaveClass('kynthos-blockquote', 'custom-quote');
    expect(quote).toHaveAttribute('id', 'quote-1');
  });
});
