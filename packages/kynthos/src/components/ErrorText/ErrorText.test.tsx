import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ErrorText } from './ErrorText';

describe('ErrorText', () => {
  it('默认渲染 p 元素，role=alert、稳定类名与 data 反射齐全', () => {
    render(<ErrorText data-testid="error">Enter a valid email address.</ErrorText>);
    const error = screen.getByTestId('error');

    expect(error.tagName).toBe('P');
    expect(error).toHaveAttribute('role', 'alert');
    expect(error).toHaveAttribute('data-slot', 'error-text');
    expect(error).toHaveAttribute('data-size', 'xs');
    expect(error).toHaveClass(
      'kynthos-error-text',
      'k:wrap-anywhere',
      'k:text-danger-ink',
      'k:text-xs',
    );
    expect(error).not.toHaveClass('k:text-sm');
  });

  it('size="sm" 换成 text-sm 并反射到 data-size', () => {
    render(
      <ErrorText size="sm" data-testid="error">
        The abstract is too long; trim it to 300 characters before saving.
      </ErrorText>,
    );
    const error = screen.getByTestId('error');

    expect(error).toHaveAttribute('data-size', 'sm');
    expect(error).toHaveClass('k:text-sm');
    expect(error).not.toHaveClass('k:text-xs');
  });

  it('className 合并，原生属性（含 id）透传到根元素', () => {
    render(
      <ErrorText id="email-error" className="k:mt-1" data-testid="error">
        Enter a valid email address.
      </ErrorText>,
    );
    const error = screen.getByTestId('error');

    expect(error).toHaveClass('kynthos-error-text', 'k:mt-1');
    expect(error).toHaveAttribute('id', 'email-error');
  });

  it('id 可作为 aria-describedby 的目标，从控件反向指回错误节点', () => {
    render(
      <>
        <input aria-invalid aria-describedby="email-error" defaultValue="dela" />
        <ErrorText id="email-error">Enter a valid email address.</ErrorText>
      </>,
    );
    const control = screen.getByRole('textbox');
    const error = screen.getByRole('alert');

    expect(error.id).toBe('email-error');
    expect(control).toHaveAttribute('aria-describedby', error.id);
  });

  it('展示文本内容；aria-label 可提供显式可访问名', () => {
    const { rerender } = render(
      <ErrorText>
        Enter a <strong>valid</strong> email address.
      </ErrorText>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Enter a valid email address.',
    );

    rerender(
      <ErrorText aria-label="Email error">Enter a valid email address.</ErrorText>,
    );
    expect(screen.getByRole('alert', { name: 'Email error' })).toBeInTheDocument();
  });

  it('换行类存在，长文案不会撑破布局', () => {
    render(
      <ErrorText data-testid="error">
        Upload failed: report-final-v2-compressed-without-extension-still-too-large-for-the-20-MB-limit.zip
        could not be attached.
      </ErrorText>,
    );
    expect(screen.getByTestId('error')).toHaveClass('k:wrap-anywhere');
  });

  it('role 固定为 alert，调用方传入其他 role 覆盖不了', () => {
    render(<ErrorText role="status">Enter a valid email address.</ErrorText>);

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('不擅自给旁边的控件加 aria-invalid 或 aria-describedby', () => {
    render(
      <>
        <input defaultValue="dela" />
        <ErrorText>Enter a valid email address.</ErrorText>
      </>,
    );
    const control = screen.getByRole('textbox');

    expect(control).not.toHaveAttribute('aria-invalid');
    expect(control).not.toHaveAttribute('aria-describedby');
  });
});
