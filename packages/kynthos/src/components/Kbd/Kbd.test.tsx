import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Kbd } from './Kbd';
import type { KbdProps, KbdSize } from './Kbd';

describe('Kbd', () => {
  it('渲染原生 kbd 元素，带 data-slot 与稳定类名', () => {
    render(<Kbd data-testid="kbd">Enter</Kbd>);
    const kbd = screen.getByTestId('kbd');

    expect(kbd.tagName).toBe('KBD');
    expect(kbd).toHaveAttribute('data-slot', 'kbd');
    const expected = [
      'kynthos-kbd',
      'k:inline-flex',
      'k:h-5',
      'k:min-w-5',
      'k:items-center',
      'k:justify-center',
      'k:rounded-chip',
      'k:border',
      'k:border-line-control',
      'k:bg-field',
      'k:px-1.5',
      'k:font-mono',
      'k:text-xs',
      'k:font-medium',
      'k:leading-none',
      'k:text-ink-2',
      'k:shadow-hairline',
    ];
    for (const className of expected) expect(kbd).toHaveClass(className);
  });

  it('children 原样渲染：单词键与符号键都行', () => {
    const { rerender } = render(<Kbd data-testid="kbd">Enter</Kbd>);
    expect(screen.getByTestId('kbd')).toHaveTextContent('Enter');

    rerender(<Kbd data-testid="kbd">⌘</Kbd>);
    expect(screen.getByTestId('kbd')).toHaveTextContent('⌘');
  });

  it('className 通过 cn 合并，同名工具类以后传入者为准', () => {
    render(
      <Kbd className="k:ml-2 k:text-ink" data-testid="kbd">
        K
      </Kbd>,
    );
    const kbd = screen.getByTestId('kbd');

    expect(kbd).toHaveClass('kynthos-kbd', 'k:ml-2', 'k:text-ink');
    // tailwind-merge 把默认的 text-ink-2 让位给调用方传入的 text-ink。
    expect(kbd).not.toHaveClass('k:text-ink-2');
    // 不同类别（宽度 vs 颜色）都保留。
    expect(kbd).toHaveClass('k:border', 'k:border-line-control', 'k:bg-field', 'k:shadow-hairline');
  });

  it('label 用 role="img" 提供可靠读法，符号本身从无障碍树移除', () => {
    render(
      <Kbd label="Command" title="Command key" id="shortcut-command" data-testid="kbd">
        ⌘
      </Kbd>,
    );
    const chip = screen.getByTestId('kbd');

    const named = screen.getByRole('img', { name: 'Command' });
    expect(named.tagName).toBe('SPAN');
    expect(named).toHaveClass('kynthos-kbd-label', 'k:inline-flex');
    expect(named).toHaveAttribute('data-slot', 'kbd-label');
    expect(named).toContainElement(chip);
    expect(chip.tagName).toBe('KBD');
    expect(chip).toHaveAttribute('aria-hidden', 'true');
    expect(chip).toHaveAttribute('title', 'Command key');
    expect(chip).toHaveAttribute('id', 'shortcut-command');
    expect(named).toHaveTextContent('⌘');
  });

  it('aria-hidden 在两个分支都生效：无 label 隐藏 chip，有 label 隐藏整个包装', () => {
    const { rerender } = render(
      <Kbd aria-hidden="true" data-testid="plain">
        Enter
      </Kbd>,
    );
    expect(screen.getByTestId('plain')).toHaveAttribute('aria-hidden', 'true');

    rerender(
      <Kbd label="Command" aria-hidden="true" data-testid="named">
        ⌘
      </Kbd>,
    );
    expect(screen.getByTestId('named')).toHaveAttribute('aria-hidden', 'true');
    const wrapper = screen.getByTestId('named').parentElement;
    expect(wrapper).toHaveClass('kynthos-kbd-label');
    expect(wrapper).toHaveAttribute('aria-hidden', 'true');
  });

  it('没有 label 时不包 wrapper，<kbd> 保持普通文本语义', () => {
    const { container } = render(<Kbd data-testid="kbd">Enter</Kbd>);
    const chip = screen.getByTestId('kbd');

    expect(chip).not.toHaveAttribute('aria-hidden');
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(chip.parentElement).toBe(container);
  });

  it('不是按钮：没有 role 与 tabindex，Tab 直接跳到下一个可交互元素', async () => {
    render(
      <>
        <Kbd data-testid="kbd">Enter</Kbd>
        <button type="button">Next</button>
      </>,
    );
    const kbd = screen.getByTestId('kbd');

    expect(kbd).not.toHaveAttribute('role');
    expect(kbd).not.toHaveAttribute('tabindex');
    expect(kbd).not.toHaveAttribute('type');

    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Next' })).toHaveFocus();
    expect(kbd).not.toHaveFocus();
  });

  it('多键组合是多个 Kbd 并排，+ 是普通文本而不是组件的一部分', () => {
    const { container } = render(
      <span>
        <Kbd label="Command">⌘</Kbd>+<Kbd>K</Kbd>
      </span>,
    );

    const chips = Array.from(container.querySelectorAll('kbd'));
    expect(chips).toHaveLength(2);
    expect(chips[0]).toHaveAttribute('aria-hidden', 'true');
    expect(chips[0]?.parentElement).toBe(screen.getByRole('img', { name: 'Command' }));
    expect(chips[1]).toHaveTextContent('K');
    expect(container).toHaveTextContent('⌘+K');
  });

  it('对外导出 KbdProps 与 KbdSize，调用方可以给包装组件复用', () => {
    const size: KbdSize = 'sm';
    const props: KbdProps = { label: 'Up arrow', size };
    // data-* 走 JSX 属性：React 的 props 类型不含任意 data-*，显式标注的对象字面量会被拒绝。
    render(<Kbd {...props} data-testid="kbd">↑</Kbd>);
    expect(screen.getByTestId('kbd')).toHaveClass('k:h-4', 'k:text-2xs');
    expect(screen.getByRole('img', { name: 'Up arrow' })).toBeInTheDocument();
  });
});
