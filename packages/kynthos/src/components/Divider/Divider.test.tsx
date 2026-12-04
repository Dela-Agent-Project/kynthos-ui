import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Divider } from './Divider';

describe('Divider', () => {
  it('renders a horizontal separator by default', () => {
    render(<Divider data-testid="divider" />);
    const divider = screen.getByRole('separator');
    expect(divider).toHaveAttribute('aria-orientation', 'horizontal');
    expect(divider).toHaveAttribute('data-orientation', 'horizontal');
    expect(divider).toHaveAttribute('data-variant', 'subtle');
    expect(divider).toHaveClass('kynthos-divider', 'k:h-px', 'k:w-full', 'k:bg-line');
  });

  it('supports vertical separators and the strong variant', () => {
    render(<Divider orientation="vertical" variant="strong" data-testid="divider" />);
    const divider = screen.getByRole('separator');
    expect(divider).toHaveAttribute('aria-orientation', 'vertical');
    expect(divider).toHaveClass('k:w-px', 'k:self-stretch', 'k:bg-line-strong');
  });

  it('renders a label between two decorative rules', () => {
    render(<Divider label="Section" data-testid="divider" />);
    const divider = screen.getByRole('separator');
    expect(divider).toHaveTextContent('Section');
    const rules = divider.querySelectorAll('span[aria-hidden="true"]');
    expect(rules).toHaveLength(2);
    expect(divider).toHaveClass('k:flex', 'k:items-center');
  });

  it('keeps the label readable in a vertical divider', () => {
    render(<Divider orientation="vertical" label="Or" data-testid="divider" />);
    const divider = screen.getByRole('separator');
    expect(divider).toHaveClass('k:flex-col');
    expect(divider).toHaveTextContent('Or');
  });

  it('标签默认继承根上的 ink-3，className 传语义色时整条跟随', () => {
    const { rerender } = render(<Divider label="Section" />);
    const divider = screen.getByRole('separator');
    expect(divider).toHaveClass('k:text-ink-3');

    rerender(<Divider className="k:text-warning-ink" label="Section" />);
    const toned = screen.getByRole('separator');
    expect(toned).toHaveClass('k:text-warning-ink');
    expect(toned).not.toHaveClass('k:text-ink-3');
    expect(toned.querySelector('span:not([aria-hidden])')).not.toHaveClass('k:text-ink-3');
  });
});
