import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button } from './Button';

describe('Button', () => {
  it('默认渲染 primary/md，并带稳定类名与 data 反射', () => {
    render(<Button>保存</Button>);
    const button = screen.getByRole('button', { name: '保存' });
    expect(button).toHaveClass('kynthos-button');
    expect(button).toHaveAttribute('data-variant', 'primary');
    expect(button).toHaveAttribute('data-size', 'md');
    expect(button).toHaveAttribute('type', 'button');
  });

  it('点击触发 onClick', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>保存</Button>);
    await userEvent.click(screen.getByRole('button', { name: '保存' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('加载中：aria-busy、role=status、拦截点击', async () => {
    const onClick = vi.fn();
    render(
      <Button isLoading onClick={onClick}>
        保存
      </Button>,
    );
    const button = screen.getByRole('button', { name: /保存/ });
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByRole('status')).toHaveTextContent('Loading');
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('加载中 spinner 绝对定位、文字层保持占位，宽度不随 loading 变化', () => {
    const { rerender } = render(<Button>保存</Button>);
    expect(screen.queryByRole('status')).toBeNull();
    rerender(<Button isLoading>保存</Button>);
    const button = screen.getByRole('button', { name: /保存/ });
    const spinner = button.querySelector('.k\\:animate-spin');
    expect(spinner).toHaveClass('k:absolute', 'k:inset-0', 'k:m-auto', 'k:size-3.5');
    const content = button.querySelector('[data-slot="button-content"]');
    expect(content).toHaveClass('k:opacity-0');
    expect(content).toHaveTextContent('保存');
  });

  it('禁用时不触发点击', async () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        保存
      </Button>,
    );
    await userEvent.click(screen.getByRole('button', { name: '保存' }));
    expect(onClick).not.toHaveBeenCalled();
  });

  it('纯图标按钮由 aria-label 提供可访问名', () => {
    render(
      <Button size="icon-sm" aria-label="新建">
        +
      </Button>,
    );
    expect(screen.getByRole('button', { name: '新建' })).toHaveAttribute('data-size', 'icon-sm');
  });

  it('asChild 渲染为链接', () => {
    render(
      <Button asChild>
        <a href="/docs">文档</a>
      </Button>,
    );
    const link = screen.getByRole('link', { name: '文档' });
    expect(link).toHaveClass('kynthos-button');
    expect(link.tagName).toBe('A');
  });

  it('asChild + disabled 真正阻断链接激活，且不输出无效的 disabled 属性', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button asChild disabled onClick={onClick}>
        <a href="#docs">文档</a>
      </Button>,
    );
    const link = screen.getByRole('link', { name: '文档' });
    expect(link).not.toHaveAttribute('disabled');
    expect(link).toHaveAttribute('aria-disabled', 'true');
    expect(link).toHaveAttribute('tabindex', '-1');
    expect(link).toHaveAttribute('inert');

    // jsdom 不实现 inert，所以这里验证捕获阶段的拦截仍然生效。
    await user.click(link);
    expect(onClick).not.toHaveBeenCalled();

    link.focus();
    await user.keyboard('{Enter}');
    expect(onClick).not.toHaveBeenCalled();
  });

  it('保留调用方传入的 aria-disabled', () => {
    render(<Button aria-disabled="true">保存</Button>);
    expect(screen.getByRole('button', { name: '保存' })).toHaveAttribute('aria-disabled', 'true');
  });

  it('禁用原因同时进入 title 与可访问描述', () => {    render(
      <Button disabled disabledMessage="没有可保存的更改">
        保存
      </Button>,
    );
    const button = screen.getByRole('button', { name: '保存' });
    expect(button).toHaveAttribute('title', '没有可保存的更改');
    expect(button).toHaveAccessibleDescription('没有可保存的更改');
    expect(screen.getByText('没有可保存的更改')).toHaveAttribute('id');
    expect(button.getAttribute('aria-describedby')).toBe(screen.getByText('没有可保存的更改').id);
  });

  it('合并调用方传入的 aria-describedby', () => {
    render(
      <>
        <span id="caller-hint">Publishes immediately.</span>
        <Button disabled disabledMessage="没有可保存的更改" aria-describedby="caller-hint">
          保存
        </Button>
      </>,
    );
    const button = screen.getByRole('button', { name: '保存' });
    const ids = button.getAttribute('aria-describedby')?.split(' ') ?? [];
    expect(ids).toContain('caller-hint');
    expect(ids).toHaveLength(2);
  });

  it('加载中保持焦点', () => {
    const { rerender } = render(<Button>保存</Button>);
    const button = screen.getByRole('button', { name: '保存' });
    button.focus();
    rerender(<Button isLoading>保存</Button>);
    expect(screen.getByRole('button', { name: /保存/ })).toHaveFocus();
  });
});
