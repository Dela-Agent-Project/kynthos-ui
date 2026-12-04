import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SectionErrorBoundary } from './ui';

function Boom(): never {
  throw new Error('chunk failed');
}

describe('SectionErrorBoundary', () => {
  it('子内容正常时原样渲染', () => {
    render(
      <SectionErrorBoundary label="this page">
        <p>content</p>
      </SectionErrorBoundary>,
    );
    expect(screen.getByText('content')).toBeInTheDocument();
  });

  it('按需加载失败时给出重载入口，而不是整页变白', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(
      <SectionErrorBoundary label="this page">
        <Boom />
      </SectionErrorBoundary>,
    );
    expect(screen.getByText(/Couldn’t load this page\./)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reload page' })).toBeInTheDocument();
    error.mockRestore();
  });
});
