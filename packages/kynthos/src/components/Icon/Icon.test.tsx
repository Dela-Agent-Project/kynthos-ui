import { render, screen } from '@testing-library/react';
import { Search } from 'lucide-react';
import { describe, expect, it } from 'vitest';
import { Icon } from './Icon';

describe('Icon', () => {
  it('is decorative by default: hidden from assistive technology', () => {
    render(<Icon icon={Search} data-testid="icon" />);
    const icon = screen.getByTestId('icon');
    expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect(icon).not.toHaveAttribute('aria-label');
    expect(icon).not.toHaveAttribute('role');
  });

  it('exposes an accessible name when label is provided', () => {
    render(<Icon icon={Search} label="Search documents" data-testid="icon" />);
    const icon = screen.getByTestId('icon');
    expect(icon).toHaveAttribute('role', 'img');
    expect(icon).toHaveAttribute('aria-label', 'Search documents');
    expect(icon).not.toHaveAttribute('aria-hidden');
  });

  it('maps size steps to 12/16/20/24px utilities', () => {
    const { rerender } = render(<Icon icon={Search} size="xsm" data-testid="icon" />);
    expect(screen.getByTestId('icon')).toHaveClass('k:size-3');
    rerender(<Icon icon={Search} size="sm" data-testid="icon" />);
    expect(screen.getByTestId('icon')).toHaveClass('k:size-4');
    rerender(<Icon icon={Search} size="md" data-testid="icon" />);
    expect(screen.getByTestId('icon')).toHaveClass('k:size-5');
    rerender(<Icon icon={Search} size="lg" data-testid="icon" />);
    expect(screen.getByTestId('icon')).toHaveClass('k:size-6');
  });

  it('maps semantic colors to token utilities and reflects visual props', () => {
    render(<Icon icon={Search} color="error" data-testid="icon" />);
    const icon = screen.getByTestId('icon');
    expect(icon).toHaveClass('k:text-danger-ink');
    expect(icon).toHaveAttribute('data-color', 'error');
  });

  it('keeps stable class and data hooks', () => {
    render(<Icon icon={Search} className="k:ml-1" data-testid="icon" />);
    const icon = screen.getByTestId('icon');
    expect(icon).toHaveClass('kynthos-icon', 'k:shrink-0', 'k:ml-1');
    expect(icon).toHaveAttribute('data-slot', 'icon');
    expect(icon).toHaveAttribute('data-size', 'md');
  });
});
