import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Field } from './Field';

describe('Field', () => {
  it('渲染稳定类名与结构槽位，label 的 htmlFor 指向子控件', () => {
    render(
      <Field label="邮箱">
        <input />
      </Field>,
    );
    const control = screen.getByLabelText('邮箱');
    const root = control.closest('[data-slot="field"]');
    expect(root).toHaveClass('kynthos-field');
    expect(root).not.toHaveAttribute('data-invalid');
    expect(root).not.toHaveAttribute('data-required');
    expect(control).toHaveAttribute('id');
    expect(control.id).toBeTruthy();
    expect(control.tagName).toBe('INPUT');
  });

  it('label 有 id，并给子控件注入指向它的 aria-labelledby', () => {
    render(
      <Field label="邮箱">
        <input />
      </Field>,
    );
    const control = screen.getByLabelText('邮箱');
    const label = document.querySelector<HTMLLabelElement>('label[for="' + control.id + '"]');
    expect(label).not.toBeNull();
    expect(label?.id).toBeTruthy();
    expect(control).toHaveAttribute('aria-labelledby', label?.id);
  });

  it('子控件已有 id 时沿用，不改写', () => {
    render(
      <Field label="邮箱">
        <input id="email" />
      </Field>,
    );
    expect(screen.getByLabelText('邮箱')).toHaveAttribute('id', 'email');
  });

  it('hint 与 error 一起进入 aria-describedby，错误用 role=alert', () => {
    render(
      <Field label="邮箱" hint="用于接收通知" error="邮箱格式不正确">
        <input type="email" />
      </Field>,
    );
    const control = screen.getByLabelText('邮箱');
    const describedBy = control.getAttribute('aria-describedby') ?? '';
    const ids = describedBy.split(' ');
    expect(ids).toHaveLength(2);

    const hint = screen.getByText('用于接收通知');
    const error = screen.getByRole('alert');
    expect(ids).toContain(hint.id);
    expect(ids).toContain(error.id);
    expect(error).toHaveTextContent('邮箱格式不正确');
    expect(error).toHaveClass('k:text-danger-ink');
    expect(hint).toHaveClass('k:text-ink-3');
    expect(control).toHaveAttribute('aria-invalid', 'true');

    const root = control.closest('[data-slot="field"]');
    expect(root).toHaveAttribute('data-invalid', 'true');
  });

  it('没有错误时不设置 aria-invalid，也不渲染 alert', () => {
    render(
      <Field label="邮箱" hint="用于接收通知">
        <input />
      </Field>,
    );
    const control = screen.getByLabelText('邮箱');
    expect(control).not.toHaveAttribute('aria-invalid');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(control.getAttribute('aria-describedby')).toBe(
      screen.getByText('用于接收通知').id,
    );
  });

  it('required 用 aria-required 表达，不设置原生 required', () => {
    render(
      <Field label="姓名" required>
        <input />
      </Field>,
    );
    const control = screen.getByLabelText('姓名');
    expect(control).toHaveAttribute('aria-required', 'true');
    expect(control).not.toHaveAttribute('required');
    expect(screen.getByText('*')).toHaveAttribute('aria-hidden', 'true');
    expect(control.closest('[data-slot="field"]')).toHaveAttribute(
      'data-required',
      'true',
    );
  });

  it('optional 文字可见，且不设置 aria-required', () => {
    render(
      <Field label="昵称" optional="可选">
        <input />
      </Field>,
    );
    expect(screen.getByText('可选')).toBeInTheDocument();
    const control = screen.getByLabelText('昵称');
    expect(control).not.toHaveAttribute('aria-required');
  });

  it('required 与 optional 同时出现时 required 优先', () => {
    render(
      <Field label="姓名" required optional="可选">
        <input />
      </Field>,
    );
    expect(screen.queryByText('可选')).not.toBeInTheDocument();
    expect(screen.getByLabelText('姓名')).toHaveAttribute(
      'aria-required',
      'true',
    );
  });

  it('合并子控件已有的 aria-describedby', () => {
    render(
      <Field label="邮箱" hint="用于接收通知">
        <input aria-describedby="external-note" />
      </Field>,
    );
    const ids = (
      screen.getByLabelText('邮箱').getAttribute('aria-describedby') ?? ''
    ).split(' ');
    expect(ids).toContain('external-note');
    expect(ids).toHaveLength(2);
  });

  it('键盘输入进入子控件', async () => {
    render(
      <Field label="搜索" hint="支持中文关键词">
        <input />
      </Field>,
    );
    const control = screen.getByLabelText('搜索');
    await userEvent.type(control, '德勒');
    expect(control).toHaveValue('德勒');
  });
});
