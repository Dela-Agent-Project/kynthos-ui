import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Heading } from './Heading';

describe('Heading', () => {
  it.each([
    [1, 'H1'],
    [2, 'H2'],
    [3, 'H3'],
    [4, 'H4'],
    [5, 'H5'],
    [6, 'H6'],
  ] as const)('level %i renders %s', (level, tag) => {
    render(<Heading level={level}>Section</Heading>);
    expect(screen.getByText('Section').tagName).toBe(tag);
  });

  it('maps levels to a descending visual scale', () => {
    const { rerender } = render(<Heading level={1}>Title</Heading>);
    expect(screen.getByText('Title')).toHaveClass('k:text-4xl', 'k:font-semibold');
    rerender(<Heading level={6}>Title</Heading>);
    expect(screen.getByText('Title')).toHaveClass('k:text-base', 'k:font-semibold');
  });

  it('lets a display type override the visual scale but keep the tag', () => {
    render(
      <Heading level={3} type="display-1">
        Hero
      </Heading>,
    );
    const heading = screen.getByText('Hero');
    expect(heading.tagName).toBe('H3');
    expect(heading).toHaveClass('k:text-5xl', 'k:tracking-tight');
    expect(heading).toHaveAttribute('data-type', 'display-1');
  });

  it('display 1/2/3 各比同号 level 大一档，语义标签不变', () => {
    const { rerender } = render(
      <Heading level={1} type="display-1">
        Hero one
      </Heading>,
    );
    expect(screen.getByText('Hero one').tagName).toBe('H1');
    expect(screen.getByText('Hero one')).toHaveClass('k:text-5xl');

    rerender(
      <Heading level={2} type="display-2">
        Hero two
      </Heading>,
    );
    expect(screen.getByText('Hero two').tagName).toBe('H2');
    expect(screen.getByText('Hero two')).toHaveClass('k:text-4xl');

    rerender(
      <Heading level={3} type="display-3">
        Hero three
      </Heading>,
    );
    expect(screen.getByText('Hero three').tagName).toBe('H3');
    expect(screen.getByText('Hero three')).toHaveClass('k:text-3xl', 'k:tracking-tight');
  });

  it('writes aria-level when the accessibility level differs', () => {
    render(
      <Heading level={2} accessibilityLevel={3}>
        Sidebar
      </Heading>,
    );
    expect(screen.getByText('Sidebar')).toHaveAttribute('aria-level', '3');
  });

  it('defaults to block display and allows color/weight overrides', () => {
    render(
      <Heading level={2} color="secondary" weight="bold">
        Muted
      </Heading>,
    );
    const heading = screen.getByText('Muted');
    expect(heading).toHaveClass('k:block', 'k:text-ink-2', 'k:font-bold');
  });

  it('passes truncation props to Text', () => {
    render(
      <Heading level={2} maxLines={1}>
        A heading that clips
      </Heading>,
    );
    const heading = screen.getByText('A heading that clips');
    expect(heading).toHaveClass('k:truncate');
    expect(heading).toHaveAttribute('data-max-lines', '1');
  });

  it('根元素报自己的 data-slot、稳定 class 与语义层级', () => {
    render(<Heading level={4}>Root contract</Heading>);
    const heading = screen.getByText('Root contract');
    expect(heading).toHaveAttribute('data-slot', 'heading');
    expect(heading).toHaveClass('kynthos-heading');
    expect(heading).toHaveAttribute('data-level', '4');
  });
});
