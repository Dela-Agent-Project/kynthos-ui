import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { VisuallyHidden } from './VisuallyHidden';

describe('VisuallyHidden', () => {
  it('renders sr-only content in the accessibility tree', () => {
    render(<VisuallyHidden>Loading results</VisuallyHidden>);
    const node = screen.getByText('Loading results');
    expect(node).toHaveClass('kynthos-visually-hidden', 'k:sr-only');
    expect(node).toHaveAttribute('data-slot', 'visually-hidden');
    expect(node.tagName).toBe('SPAN');
  });

  it('can render as a block element for live regions', () => {
    render(
      <VisuallyHidden as="div" aria-live="polite" data-testid="live">
        Saved
      </VisuallyHidden>,
    );
    const node = screen.getByTestId('live');
    expect(node.tagName).toBe('DIV');
    expect(node).toHaveAttribute('aria-live', 'polite');
  });

  it('forwards native attributes and className', () => {
    render(
      <VisuallyHidden id="hint" className="k:mt-1">
        Extra context
      </VisuallyHidden>,
    );
    const node = screen.getByText('Extra context');
    expect(node).toHaveAttribute('id', 'hint');
    expect(node).toHaveClass('k:mt-1');
  });
});
