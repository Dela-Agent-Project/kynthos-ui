import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Grid, GridSpan, gridTemplateColumns } from './Grid';

describe('gridTemplateColumns', () => {
  it('uses fixed tracks for a number and one track by default', () => {
    expect(gridTemplateColumns(3, undefined, undefined)).toBe('repeat(3, 1fr)');
    expect(gridTemplateColumns(undefined, undefined, undefined)).toBe('1fr');
  });

  it('uses minWidth as a floor and lets a lone column shrink', () => {
    expect(gridTemplateColumns({ minWidth: 240 }, undefined, undefined)).toBe(
      'repeat(auto-fill, minmax(min(100%, 240px), 1fr))',
    );
    expect(gridTemplateColumns({ minWidth: 240, repeat: 'fit' }, undefined, undefined)).toBe(
      'repeat(auto-fit, minmax(min(100%, 240px), 1fr))',
    );
  });

  it('caps the column count with a gap-aware minimum', () => {
    expect(gridTemplateColumns({ minWidth: 240, max: 4 }, 4, undefined)).toBe(
      'repeat(auto-fill, minmax(min(100%, max(240px, calc((100% - 3 * 1rem) / 4))), 1fr))',
    );
    expect(gridTemplateColumns({ minWidth: 240, max: 3 }, undefined, 2)).toBe(
      'repeat(auto-fill, minmax(min(100%, max(240px, calc((100% - 2 * 0.5rem) / 3))), 1fr))',
    );
  });
});

describe('Grid', () => {
  it('renders a grid with the generated template and stable hooks', () => {
    render(
      <Grid data-testid="grid" columns={3} gap={4}>
        <div>a</div>
      </Grid>,
    );
    const grid = screen.getByTestId('grid');
    expect(grid).toHaveClass('kynthos-grid', 'k:grid', 'k:gap-4');
    // 根节点撑满父级；否则作为 flex item 时会缩成单列最小宽度。
    expect(grid).toHaveClass('k:w-full');
    expect(grid).toHaveAttribute('data-slot', 'grid');
    expect(grid).toHaveAttribute('data-columns', '3');
    expect(grid).toHaveStyle({ gridTemplateColumns: 'repeat(3, 1fr)' });
  });

  it('lets row and column gaps override the shared gap', () => {
    render(
      <Grid data-testid="grid" gap={2} rowGap={4} columnGap={6}>
        <div>a</div>
      </Grid>,
    );
    const grid = screen.getByTestId('grid');
    expect(grid).toHaveClass('k:gap-2', 'k:gap-y-4', 'k:gap-x-6');
  });

  it('maps align/justify and rowHeight', () => {
    render(
      <Grid data-testid="grid" align="center" justify="end" rowHeight={80}>
        <div>a</div>
      </Grid>,
    );
    const grid = screen.getByTestId('grid');
    expect(grid).toHaveClass('k:items-center', 'k:justify-items-end');
    expect(grid).toHaveStyle({ gridAutoRows: '80px' });
  });

  it('GridSpan spans columns, full rows and explicit row counts', () => {
    const { rerender } = render(
      <GridSpan data-testid="span" columns={2} rows={2}>
        a
      </GridSpan>,
    );
    expect(screen.getByTestId('span')).toHaveStyle({ gridColumn: 'span 2', gridRow: 'span 2' });
    rerender(
      <GridSpan data-testid="span" columns="full">
        a
      </GridSpan>,
    );
    expect(screen.getByTestId('span')).toHaveStyle({ gridColumn: '1 / -1' });
  });
});
