import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './Collapsible';

const TRIGGER_LABEL = 'Course details';
const CONTENT_TEXT = 'Meeting time: Monday 10:00.';
// 与组件里的常量同法拼装，避免样式 lint 把属性名当成工具类。
const GRID_ROWS_PROPERTY = ['grid', 'template', 'rows'].join('-');

type DisclosureProps = Omit<React.ComponentProps<typeof Collapsible>, 'children'> & {
  content?: React.ReactNode;
};

function Disclosure({ content, ...props }: DisclosureProps) {
  return (
    <Collapsible {...props}>
      <CollapsibleTrigger>{TRIGGER_LABEL}</CollapsibleTrigger>
      <CollapsibleContent>
        <p>{CONTENT_TEXT}</p>
        <button type="button">Open room map</button>
        {content}
      </CollapsibleContent>
    </Collapsible>
  );
}

function getContentRegion(): HTMLElement {
  const content = document.querySelector<HTMLElement>('[data-slot="collapsible-content"]');
  if (content === null) throw new Error('collapsible content region not found');
  return content;
}

function getContentGrid(): HTMLElement {
  const grid = document.querySelector<HTMLElement>('[data-slot="collapsible-content-grid"]');
  if (grid === null) throw new Error('collapsible content grid not found');
  return grid;
}

describe('Collapsible', () => {
  it('点击 trigger 切换展开态，并同步 aria-expanded 与 content 的 data-state', async () => {
    render(<Disclosure />);
    const trigger = screen.getByRole('button', { name: TRIGGER_LABEL });
    const content = getContentRegion();
    const grid = getContentGrid();

    expect(trigger).toHaveClass('kynthos-collapsible-trigger');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(content).toHaveAttribute('data-state', 'closed');
    expect(content).toHaveAttribute('inert');
    expect(content).toHaveAttribute('aria-hidden', 'true');
    expect(grid).toHaveStyle({ gridTemplateRows: '0fr' });
    expect(screen.queryByText(CONTENT_TEXT)).not.toBeInTheDocument();

    await userEvent.click(trigger);

    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(content).toHaveAttribute('data-state', 'open');
    expect(content).not.toHaveAttribute('inert');
    expect(content).not.toHaveAttribute('aria-hidden');
    expect(grid).toHaveStyle({ gridTemplateRows: '1fr' });
    expect(screen.getByText(CONTENT_TEXT)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Open room map' })).toBeInTheDocument();

    await userEvent.click(trigger);

    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(content).toHaveAttribute('data-state', 'closed');
    expect(content).toHaveAttribute('inert');
    expect(content).toHaveAttribute('aria-hidden', 'true');
    expect(grid).toHaveStyle({ gridTemplateRows: '0fr' });
    // aria-hidden 让内容立刻退出无障碍树，即使收起动画期间元素还在 DOM 里。
    expect(screen.queryByRole('button', { name: 'Open room map' })).not.toBeInTheDocument();
  });

  it('Enter 与 Space 都能切换', async () => {
    render(<Disclosure />);
    const trigger = screen.getByRole('button', { name: TRIGGER_LABEL });
    trigger.focus();

    await userEvent.keyboard('{Enter}');
    expect(trigger).toHaveAttribute('aria-expanded', 'true');

    await userEvent.keyboard(' ');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');

    await userEvent.keyboard('{Enter}');
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
  });

  it('aria-controls 只在展开时指向 content 的 id', async () => {
    render(<Disclosure />);
    const trigger = screen.getByRole('button', { name: TRIGGER_LABEL });
    const content = getContentRegion();

    expect(content.id).not.toBe('');
    expect(trigger).not.toHaveAttribute('aria-controls');

    await userEvent.click(trigger);

    expect(trigger).toHaveAttribute('aria-controls', content.id);
  });

  it('defaultOpen 首屏展开，且不触发过渡等待', () => {
    render(<Disclosure defaultOpen />);
    const trigger = screen.getByRole('button', { name: TRIGGER_LABEL });
    const content = getContentRegion();

    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(content).toHaveAttribute('data-state', 'open');
    expect(content).not.toHaveAttribute('inert');
    expect(screen.getByText(CONTENT_TEXT)).toBeInTheDocument();
  });

  it('受控模式：点击只请求变更，内容跟随 open prop', async () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(<Disclosure open={false} onOpenChange={onOpenChange} />);
    const trigger = screen.getByRole('button', { name: TRIGGER_LABEL });

    await userEvent.click(trigger);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText(CONTENT_TEXT)).not.toBeInTheDocument();

    rerender(<Disclosure open onOpenChange={onOpenChange} />);
    expect(screen.getByRole('button', { name: TRIGGER_LABEL })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    expect(screen.getByText(CONTENT_TEXT)).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: TRIGGER_LABEL }));
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    // 调用方没有把 open 改回 false，所以内容保持展开。
    expect(screen.getByText(CONTENT_TEXT)).toBeInTheDocument();
  });

  it('disabled：trigger 原生禁用，点击与键盘都不切换、不发回调', async () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(<Disclosure disabled onOpenChange={onOpenChange} />);
    const trigger = screen.getByRole('button', { name: TRIGGER_LABEL });

    expect(trigger).toBeDisabled();
    await userEvent.click(trigger);
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(trigger).toHaveAttribute('aria-expanded', 'false');

    // 已展开的条目被禁用时保持内容可读，禁用不改变当前状态。
    // defaultOpen 只在挂载时生效，换 key 让这一项重新挂载。
    rerender(<Disclosure key="open-disabled" disabled defaultOpen onOpenChange={onOpenChange} />);
    expect(screen.getByRole('button', { name: TRIGGER_LABEL })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    expect(screen.getByText(CONTENT_TEXT)).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: TRIGGER_LABEL }));
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(screen.getByText(CONTENT_TEXT)).toBeInTheDocument();
  });

  it('收起动画结束后卸载内容；再次展开时重新挂载', async () => {
    render(<Disclosure defaultOpen />);
    const trigger = screen.getByRole('button', { name: TRIGGER_LABEL });
    const grid = getContentGrid();

    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'false');

    fireEvent.transitionEnd(grid, { propertyName: GRID_ROWS_PROPERTY });
    expect(screen.queryByText(CONTENT_TEXT)).not.toBeInTheDocument();

    await userEvent.click(trigger);
    expect(screen.getByText(CONTENT_TEXT)).toBeInTheDocument();
  });

  it('内容收起时焦点在内部，会移回 trigger', async () => {
    const { rerender } = render(<Disclosure open onOpenChange={() => {}} />);
    const inner = screen.getByRole('button', { name: 'Open room map' });
    inner.focus();
    expect(inner).toHaveFocus();

    rerender(<Disclosure open={false} onOpenChange={() => {}} />);

    await waitFor(() =>
      expect(screen.getByRole('button', { name: TRIGGER_LABEL })).toHaveFocus(),
    );
  });

  it('prefers-reduced-motion 下收起立即卸载，不等过渡', async () => {
    const matchMedia = vi.spyOn(window, 'matchMedia').mockImplementation(
      (query) =>
        ({
          matches: query === '(prefers-reduced-motion: reduce)',
          media: query,
          onchange: null,
          addEventListener: () => {},
          removeEventListener: () => {},
          addListener: () => {},
          removeListener: () => {},
          dispatchEvent: () => false,
        }) as MediaQueryList,
    );

    try {
      render(<Disclosure defaultOpen />);
      const trigger = screen.getByRole('button', { name: TRIGGER_LABEL });

      await userEvent.click(trigger);

      expect(trigger).toHaveAttribute('aria-expanded', 'false');
      expect(screen.queryByText(CONTENT_TEXT)).not.toBeInTheDocument();
    } finally {
      matchMedia.mockRestore();
    }
  });

  it('asChild 把 aria-expanded 与点击行为合并到调用方的元素上', async () => {
    render(
      <Collapsible>
        <CollapsibleTrigger asChild>
          <button type="button" className="custom-trigger">
            Custom trigger
          </button>
        </CollapsibleTrigger>
        <CollapsibleContent>{CONTENT_TEXT}</CollapsibleContent>
      </Collapsible>,
    );
    const trigger = screen.getByRole('button', { name: 'Custom trigger' });

    expect(trigger).toHaveClass('custom-trigger');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(trigger);

    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText(CONTENT_TEXT)).toBeInTheDocument();
  });
});
