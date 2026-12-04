import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { HStack, Stack, StackItem, VStack } from './Stack';

describe('Stack', () => {
  it('renders a vertical flex root with stable hooks by default', () => {
    render(<Stack data-testid="stack">content</Stack>);
    const stack = screen.getByTestId('stack');
    expect(stack).toHaveClass('kynthos-stack', 'k:flex', 'k:flex-col');
    expect(stack).toHaveAttribute('data-slot', 'stack');
    expect(stack).toHaveAttribute('data-direction', 'vertical');
    expect(stack).toHaveAttribute('data-wrap', 'nowrap');
  });

  it('maps direction, gap, wrap and alignment to real utilities', () => {
    render(
      <Stack
        data-testid="stack"
        direction="horizontal"
        gap={4}
        wrap="wrap"
        hAlign="between"
        vAlign="center"
      >
        a
      </Stack>,
    );
    const stack = screen.getByTestId('stack');
    expect(stack).toHaveClass('k:flex-row', 'k:gap-4', 'k:flex-wrap', 'k:justify-between', 'k:items-center');
    expect(stack).toHaveAttribute('data-gap', '4');
  });

  it('resolves padding per edge: edge > axis > all', () => {
    render(
      <Stack
        data-testid="stack"
        padding={2}
        paddingInline={4}
        paddingInlineStart={6}
        paddingBlock={8}
        paddingBlockEnd={10}
      >
        a
      </Stack>,
    );
    const stack = screen.getByTestId('stack');
    expect(stack).toHaveClass('k:p-2', 'k:px-4', 'k:ps-6', 'k:py-8', 'k:pb-10');
  });

  it('treats numbers as px and strings as-is for sizing', () => {
    render(
      <Stack data-testid="stack" width={320} height="50%" maxWidth={640} minHeight="12rem">
        a
      </Stack>,
    );
    const stack = screen.getByTestId('stack');
    expect(stack.style.width).toBe('320px');
    expect(stack.style.height).toBe('50%');
    expect(stack.style.maxWidth).toBe('640px');
    expect(stack.style.minHeight).toBe('12rem');
  });

  it('supports polymorphic as and forwards refs', () => {
    const ref = { current: null as HTMLElement | null };
    render(
      <Stack as="section" ref={ref} data-testid="stack" aria-label="Layout">
        a
      </Stack>,
    );
    const stack = screen.getByTestId('stack');
    expect(stack.tagName).toBe('SECTION');
    expect(stack).toHaveAttribute('aria-label', 'Layout');
    expect(ref.current).toBe(stack);
  });

  it('HStack and VStack are direction presets', () => {
    const { rerender } = render(<HStack data-testid="stack">a</HStack>);
    expect(screen.getByTestId('stack')).toHaveClass('k:flex-row');
    rerender(<VStack data-testid="stack">a</VStack>);
    expect(screen.getByTestId('stack')).toHaveClass('k:flex-col');
  });

  it('StackItem controls flex growth, self alignment and scrolling', () => {
    render(
      <StackItem data-testid="item" size="fill" crossAlignSelf="end" isScrollable>
        a
      </StackItem>,
    );
    const item = screen.getByTestId('item');
    expect(item).toHaveClass('kynthos-stack-item', 'k:flex-1', 'k:self-end', 'k:overflow-auto');
    expect(item).toHaveAttribute('data-size', 'fill');
  });
});
