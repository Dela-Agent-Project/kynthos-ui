import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Alert } from './Alert';

describe('Alert', () => {
  it('默认 role=status、tone=neutral，根节点带稳定类名与 data 反射', () => {
    render(<Alert data-testid="alert">Draft saved</Alert>);
    const alert = screen.getByTestId('alert');

    expect(alert.tagName).toBe('DIV');
    expect(alert).toHaveAttribute('role', 'status');
    expect(alert).toHaveClass('kynthos-alert');
    expect(alert).toHaveAttribute('data-slot', 'alert');
    expect(alert).toHaveAttribute('data-tone', 'neutral');
    expect(alert).toHaveClass(
      'k:bg-inset',
      'k:text-ink-2',
      'k:rounded-card',
      'k:border-line',
      'k:px-3',
      'k:py-2.5',
      'k:text-sm',
    );
  });

  it('tone 反射到 data-tone，并换用对应的弱底与文字角色', () => {
    render(
      <Alert tone="danger" data-testid="alert">
        Upload failed
      </Alert>,
    );
    const alert = screen.getByTestId('alert');

    expect(alert).toHaveAttribute('data-tone', 'danger');
    expect(alert).toHaveClass('k:bg-danger-tint', 'k:text-danger-ink');
    expect(alert).not.toHaveClass('k:bg-inset');
  });

  it('title 与 children 都渲染在正文区，title 用 font-medium 与 text-ink', () => {
    render(
      <Alert title="Upload failed" data-testid="alert">
        Check your connection.
      </Alert>,
    );

    const title = screen.getByText('Upload failed');
    expect(title).toHaveAttribute('data-slot', 'alert-title');
    expect(title).toHaveClass('k:font-medium', 'k:text-ink');

    const body = screen.getByText('Check your connection.');
    expect(body).toHaveAttribute('data-slot', 'alert-body');
    expect(screen.getByTestId('alert')).toContainElement(body);
  });

  it('icon 包在 aria-hidden 的装饰性 span 里', () => {
    render(
      <Alert icon={<svg data-testid="icon" />} data-testid="alert">
        Heads up
      </Alert>,
    );

    const wrapper = screen.getByTestId('icon').parentElement;
    expect(wrapper).not.toBeNull();
    expect(wrapper).toHaveAttribute('data-slot', 'alert-icon');
    expect(wrapper).toHaveAttribute('aria-hidden', 'true');
    expect(wrapper).toHaveClass('k:shrink-0');
  });

  it('action 渲染在末尾且保持自身宽度，不占用正文宽度', () => {
    render(
      <Alert action={<button type="button">Retry</button>} data-testid="alert">
        Retry the upload.
      </Alert>,
    );

    const action = screen.getByRole('button', { name: 'Retry' });
    const wrapper = action.parentElement;
    expect(wrapper).not.toBeNull();
    expect(wrapper).toHaveAttribute('data-slot', 'alert-action');
    expect(wrapper).toHaveClass('k:shrink-0');
    expect(screen.getByTestId('alert').lastElementChild).toBe(wrapper);
  });

  it('传入 role="alert" 覆盖默认 status', () => {
    render(
      <Alert role="alert" tone="danger" data-testid="alert">
        Session expired
      </Alert>,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Session expired');
    expect(screen.getByTestId('alert')).toHaveAttribute('role', 'alert');
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('danger 语气默认升级为 role="alert"，显式 role 仍可覆盖', () => {
    const { rerender } = render(
      <Alert tone="danger" data-testid="alert">
        Upload failed
      </Alert>,
    );
    expect(screen.getByTestId('alert')).toHaveAttribute('role', 'alert');
    expect(screen.queryByRole('status')).toBeNull();

    rerender(
      <Alert tone="danger" role="status" data-testid="alert">
        Upload failed
      </Alert>,
    );
    expect(screen.getByTestId('alert')).toHaveAttribute('role', 'status');

    // 非 danger 语气仍是礼貌播报。
    rerender(
      <Alert tone="warning" data-testid="alert">
        Slow network
      </Alert>,
    );
    expect(screen.getByTestId('alert')).toHaveAttribute('role', 'status');
  });

  it('className 合并、div 属性透传，根节点不进入 Tab 顺序', () => {
    render(
      <Alert className="k:mt-4" id="notice" aria-live="polite" data-testid="alert">
        Heads up
      </Alert>,
    );

    const alert = screen.getByTestId('alert');
    expect(alert).toHaveClass('kynthos-alert', 'k:mt-4');
    expect(alert).toHaveAttribute('id', 'notice');
    expect(alert).toHaveAttribute('aria-live', 'polite');
    expect(alert).not.toHaveAttribute('tabindex');
  });

  it('action 内的按钮保持可聚焦，Tab 先落到操作上', async () => {
    render(<Alert action={<button type="button">Retry</button>}>Retry the upload.</Alert>);

    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Retry' })).toHaveFocus();
  });

  it('children 省略时只显示 title；两者都省略时仍是空的状态容器', () => {
    const { rerender } = render(<Alert title="Only a title" data-testid="alert" />);
    const alert = screen.getByTestId('alert');

    expect(alert.querySelector('[data-slot="alert-title"]')).toHaveTextContent('Only a title');
    expect(alert.querySelector('[data-slot="alert-body"]')).toBeNull();

    rerender(<Alert data-testid="alert" />);
    expect(screen.getByTestId('alert')).toHaveAttribute('role', 'status');
    expect(screen.getByTestId('alert').querySelector('[data-slot="alert-title"]')).toBeNull();
    expect(screen.getByTestId('alert').querySelector('[data-slot="alert-body"]')).toBeNull();
  });
});
