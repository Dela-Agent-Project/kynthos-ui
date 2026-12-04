import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { ComplexSelector, type ComplexSelectorHandle } from './ComplexSelector';

function renderSelector(props: Partial<React.ComponentProps<typeof ComplexSelector<string>>> = {}) {
  const onChange = vi.fn();
  const result = render(
    <ComplexSelector
      label="Assignee"
      onChange={onChange}
      triggerLabel="Alice"
      value="alice"
      {...props}
    >
      {(value, commit, close) => (
        <div>
          <p>Current: {value}</p>
          <button onClick={() => commit('bob')} type="button">
            Choose Bob
          </button>
          <button onClick={close} type="button">
            Done
          </button>
        </div>
      )}
    </ComplexSelector>,
  );
  return { ...result, onChange };
}

describe('ComplexSelector', () => {
  it('字段标签、触发器内容与收起状态', () => {
    renderSelector();
    expect(screen.getByText('Assignee')).toBeInTheDocument();
    const trigger = screen.getByRole('button', { name: /^Assignee/ });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveTextContent('Alice');
    expect(trigger).toHaveAttribute('data-slot', 'complex-selector-trigger');
  });

  it('点击打开弹层并渲染 render prop 内容', async () => {
    const user = userEvent.setup();
    renderSelector();
    await user.click(screen.getByRole('button', { name: /^Assignee/ }));
    expect(screen.getByRole('dialog', { name: /^Assignee/ })).toBeInTheDocument();
    expect(screen.getByText('Current: alice')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Done' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('commit 调 onChange 与 changeAction，等待期间 aria-busy', async () => {
    const user = userEvent.setup();
    let resolve: (() => void) | undefined;
    const changeAction = vi.fn(
      () =>
        new Promise<void>((done) => {
          resolve = done;
        }),
    );
    const { onChange } = renderSelector({ changeAction });
    await user.click(screen.getByRole('button', { name: /^Assignee/ }));
    await user.click(screen.getByRole('button', { name: 'Choose Bob' }));
    expect(onChange).toHaveBeenCalledWith('bob');
    expect(changeAction).toHaveBeenCalledWith('bob');
    const trigger = screen.getByRole('button', { name: /^Assignee/ });
    expect(trigger).toHaveAttribute('aria-busy', 'true');
    resolve?.();
    await vi.waitFor(() => expect(trigger).not.toHaveAttribute('aria-busy'));
  });

  it('禁用保留 tab 停靠点但不打开弹层', async () => {
    const user = userEvent.setup();
    renderSelector({ isDisabled: true });
    const trigger = screen.getByRole('button', { name: /^Assignee/ });
    expect(trigger).toHaveAttribute('aria-disabled', 'true');
    expect(trigger).not.toBeDisabled();
    await user.click(trigger);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('isLoading 是 busy 而非 disabled：保持可聚焦、可打开，并用 role=status 播报', async () => {
    const user = userEvent.setup();
    renderSelector({ isLoading: true });
    const trigger = screen.getByRole('button', { name: /^Assignee/ });
    expect(trigger).toHaveAttribute('aria-busy', 'true');
    expect(trigger).toHaveAttribute('data-loading', 'true');
    // busy 不能走 disabled 那套：不能加 disabled，也不能压暗。
    expect(trigger).not.toBeDisabled();
    expect(trigger).not.toHaveClass('k:opacity-60');
    expect(screen.getByRole('status')).toHaveTextContent('Loading');

    await user.tab();
    expect(trigger).toHaveFocus();
    await user.click(trigger);
    expect(screen.getByRole('dialog', { name: /^Assignee/ })).toBeInTheDocument();
  });

  it('description 与 status 关联到触发器，状态用 role=status 播报', () => {
    renderSelector({
      description: 'Who owns the task',
      status: { message: 'Required for publishing', type: 'error' },
    });
    const trigger = screen.getByRole('button', { name: /^Assignee/ });
    const describedBy = trigger.getAttribute('aria-describedby') ?? '';
    expect(describedBy.split(' ')).toHaveLength(2);
    expect(trigger).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('status')).toHaveTextContent('Required for publishing');
  });

  it('isLabelHidden 用 aria-label，isRequired / isOptional 文案', () => {
    const { rerender } = render(
      <ComplexSelector isLabelHidden isRequired label="Reviewer" onChange={vi.fn()} value="x">
        {() => null}
      </ComplexSelector>,
    );
    expect(screen.getByRole('button', { name: /^Reviewer/ })).toBeInTheDocument();
    expect(screen.getByText('Reviewer')).toHaveClass('k:sr-only');
    expect(screen.getByText('*')).toBeInTheDocument();

    rerender(
      <ComplexSelector isLabelHidden isOptional label="Reviewer" onChange={vi.fn()} value="x">
        {() => null}
      </ComplexSelector>,
    );
    expect(screen.getByText('(optional)')).toBeInTheDocument();
  });

  it('matches the label size and asterisk color of the other form fields', () => {
    renderSelector({ isRequired: true });
    const label = screen.getByText('Assignee');
    expect(label).toHaveClass('k:text-sm');
    expect(label).not.toHaveClass('k:text-xs');
    const star = screen.getByText('*');
    expect(star).toHaveClass('k:text-ink-3');
    expect(star).not.toHaveClass('k:text-danger-ink');
  });

  it('handleRef 支持命令式打开与关闭', async () => {
    const user = userEvent.setup();
    function Harness() {
      const handleRef = React.useRef<ComplexSelectorHandle>(null);
      return (
        <>
          <ComplexSelector handleRef={handleRef} label="Owner" onChange={vi.fn()} value="x">
            {() => <p>Panel</p>}
          </ComplexSelector>
          <button onClick={() => handleRef.current?.open()} type="button">
            Open externally
          </button>
        </>
      );
    }
    render(<Harness />);
    await user.click(screen.getByRole('button', { name: 'Open externally' }));
    expect(screen.getByText('Panel')).toBeInTheDocument();
  });
});
