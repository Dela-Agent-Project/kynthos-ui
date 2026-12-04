import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { InlineButton } from './InlineButton';

describe('InlineButton', () => {
  it('渲染为原生 button，默认 type=button，并带稳定类名与 data-slot', () => {
    render(<InlineButton>重试</InlineButton>);
    const button = screen.getByRole('button', { name: '重试' });

    expect(button.tagName).toBe('BUTTON');
    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveAttribute('data-slot', 'inline-button');
    expect(button).toHaveClass(
      'kynthos-inline-button',
      'k:underline',
      'k:underline-offset-2',
      'k:duration-base',
    );
  });

  it('点击触发 onClick', async () => {
    const onClick = vi.fn();
    render(<InlineButton onClick={onClick}>重试</InlineButton>);

    await userEvent.click(screen.getByRole('button', { name: '重试' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('键盘 Enter 触发', async () => {
    const onClick = vi.fn();
    render(<InlineButton onClick={onClick}>重试</InlineButton>);
    const button = screen.getByRole('button', { name: '重试' });
    button.focus();

    await userEvent.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('键盘 Space 触发', async () => {
    const onClick = vi.fn();
    render(<InlineButton onClick={onClick}>重试</InlineButton>);
    const button = screen.getByRole('button', { name: '重试' });
    button.focus();

    await userEvent.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('禁用时不触发点击，也跳过 Tab', async () => {
    const onClick = vi.fn();
    render(<InlineButton disabled onClick={onClick}>重试</InlineButton>);
    const button = screen.getByRole('button', { name: '重试' });

    expect(button).toBeDisabled();
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();

    await userEvent.tab();
    expect(button).not.toHaveFocus();
  });

  it('children 透传并作为可访问名', () => {
    render(<InlineButton>查看服务条款</InlineButton>);
    expect(screen.getByRole('button', { name: '查看服务条款' })).toHaveTextContent('查看服务条款');
  });

  it('className 合并，原生 button 属性透传，type 可覆盖', () => {
    render(
      <InlineButton type="submit" className="k:mx-1" data-testid="inline" aria-describedby="hint">
        提交
      </InlineButton>,
    );
    const button = screen.getByTestId('inline');

    expect(button).toHaveClass('kynthos-inline-button', 'k:mx-1');
    expect(button).toHaveAttribute('type', 'submit');
    expect(button).toHaveAttribute('aria-describedby', 'hint');
  });
});
