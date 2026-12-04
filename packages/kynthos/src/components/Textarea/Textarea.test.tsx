import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { Field } from '../Field/Field';
import { Textarea } from './Textarea';

describe('Textarea', () => {
  it('默认渲染 outline/md，并带稳定类名与 data 反射', () => {
    render(<Textarea aria-label="备注" />);
    const textarea = screen.getByRole('textbox', { name: '备注' });
    expect(textarea.tagName).toBe('TEXTAREA');
    expect(textarea).toHaveClass('kynthos-textarea');
    expect(textarea).toHaveAttribute('data-slot', 'textarea');
    expect(textarea).toHaveAttribute('data-variant', 'outline');
    expect(textarea).toHaveAttribute('data-size', 'md');
  });

  it('非受控：多行输入追加到 defaultValue，Enter 产生换行', async () => {
    render(<Textarea aria-label="备注" defaultValue="第一行" />);
    const textarea = screen.getByRole('textbox', { name: '备注' });
    await userEvent.type(textarea, ' 补充{enter}第二行');
    expect(textarea).toHaveValue('第一行 补充\n第二行');
    expect(textarea).toHaveFocus();
  });

  it('受控：value 与 onChange 协同更新', async () => {
    function Controlled() {
      const [value, setValue] = useState('');
      return (
        <Textarea
          aria-label="项目简介"
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
      );
    }
    render(<Controlled />);
    const textarea = screen.getByRole('textbox', { name: '项目简介' });
    await userEvent.type(textarea, 'Dela{enter}Kynthos');
    expect(textarea).toHaveValue('Dela\nKynthos');
  });

  it('Field 注入 id、aria-describedby、aria-invalid 与 aria-required', () => {
    render(
      <Field
        label="项目简介"
        hint="一两段话即可。"
        error="项目简介不能为空。"
        required
      >
        <Textarea rows={4} />
      </Field>,
    );
    const textarea = screen.getByRole('textbox', { name: '项目简介' });
    const label = screen.getByText('项目简介');
    const hint = screen.getByText('一两段话即可。');
    const error = screen.getByText('项目简介不能为空。');

    expect(textarea.id).not.toBe('');
    expect(label).toHaveAttribute('for', textarea.id);
    expect(error).toHaveAttribute('role', 'alert');
    expect(textarea).toHaveAttribute('aria-invalid', 'true');
    expect(textarea).toHaveAttribute('aria-required', 'true');
    // Field 只用 aria-required 表达必填，不写原生 required。
    expect(textarea).not.toHaveAttribute('required');

    const describedBy = (textarea.getAttribute('aria-describedby') ?? '').split(' ');
    expect(describedBy).toContain(hint.id);
    expect(describedBy).toContain(error.id);
  });

  it('禁用：不接受输入并退出可编辑状态', async () => {
    render(<Textarea aria-label="来源" disabled defaultValue="锁定内容" />);
    const textarea = screen.getByRole('textbox', { name: '来源' });
    expect(textarea).toBeDisabled();
    await userEvent.type(textarea, 'abc', { skipClick: true });
    expect(textarea).toHaveValue('锁定内容');
  });

  it('只读：值不变，但仍可获得焦点与选中', async () => {
    render(<Textarea aria-label="只读备注" readOnly defaultValue="固定内容" />);
    const textarea = screen.getByRole('textbox', { name: '只读备注' });
    expect(textarea).toHaveAttribute('readonly');
    await userEvent.click(textarea);
    expect(textarea).toHaveFocus();
    await userEvent.keyboard('abc');
    expect(textarea).toHaveValue('固定内容');
  });

  it('错误态：aria-invalid 透传并挂上危险边框类', () => {
    const { rerender } = render(<Textarea aria-label="邮箱" />);
    const textarea = screen.getByRole('textbox', { name: '邮箱' });
    expect(textarea).not.toHaveAttribute('aria-invalid');
    expect(textarea).toHaveClass('k:aria-invalid:border-danger-ink');
    expect(textarea).toHaveClass('k:aria-invalid:shadow-invalid');

    rerender(<Textarea aria-label="邮箱" aria-invalid />);
    expect(textarea).toHaveAttribute('aria-invalid', 'true');
  });

  it('原生 textarea 属性透传：rows、name、maxLength、placeholder、spellCheck', () => {
    render(
      <Textarea
        aria-label="长备注"
        rows={6}
        name="brief"
        maxLength={120}
        placeholder="写下你的想法"
        spellCheck={false}
      />,
    );
    const textarea = screen.getByRole('textbox', { name: '长备注' });
    expect(textarea).toHaveAttribute('rows', '6');
    expect(textarea).toHaveAttribute('name', 'brief');
    expect(textarea).toHaveAttribute('maxlength', '120');
    expect(textarea).toHaveAttribute('placeholder', '写下你的想法');
    expect(textarea).toHaveAttribute('spellcheck', 'false');
  });

  it('原生 required 透传，供浏览器阻止空值提交', () => {
    render(<Textarea aria-label="必填备注" required />);
    expect(screen.getByRole('textbox', { name: '必填备注' })).toBeRequired();
  });

  it('尺寸与变体反射到 data 属性', () => {
    render(<Textarea aria-label="大号幽灵" size="lg" variant="ghost" />);
    const textarea = screen.getByRole('textbox', { name: '大号幽灵' });
    expect(textarea).toHaveAttribute('data-size', 'lg');
    expect(textarea).toHaveAttribute('data-variant', 'ghost');
  });

  it('className 经 cn 合并，resize 方向可由调用方覆盖', () => {
    render(<Textarea aria-label="禁止缩放" className="k:resize-none" />);
    const textarea = screen.getByRole('textbox', { name: '禁止缩放' });
    expect(textarea).toHaveClass('kynthos-textarea');
    expect(textarea).toHaveClass('k:resize-none');
    expect(textarea).not.toHaveClass('k:resize-y');
  });

  it('ref 指向原生 textarea', () => {
    let element: HTMLTextAreaElement | null = null;
    render(
      <Textarea
        aria-label="引用"
        ref={(node) => {
          element = node;
        }}
      />,
    );
    expect(element).toBe(screen.getByRole('textbox', { name: '引用' }));
  });
});
