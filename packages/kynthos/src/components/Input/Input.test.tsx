import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { Input } from './Input';

describe('Input', () => {
  it('默认渲染 outline/md，并带稳定类名与 data 反射', () => {
    render(<Input aria-label="姓名" />);
    const input = screen.getByRole('textbox', { name: '姓名' });
    expect(input).toHaveClass('kynthos-input');
    expect(input).toHaveAttribute('data-slot', 'input');
    expect(input).toHaveAttribute('data-variant', 'outline');
    expect(input).toHaveAttribute('data-size', 'md');
  });

  it('非受控：输入基于 defaultValue 继续追加', async () => {
    render(<Input aria-label="备注" defaultValue="初始" />);
    const input = screen.getByRole('textbox', { name: '备注' });
    await userEvent.type(input, '!');
    expect(input).toHaveValue('初始!');
  });

  it('受控：value 与 onChange 协同更新', async () => {
    function Controlled() {
      const [value, setValue] = useState('');
      return (
        <Input
          aria-label="邮箱"
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
      );
    }
    render(<Controlled />);
    const input = screen.getByRole('textbox', { name: '邮箱' });
    await userEvent.type(input, 'dela@sjtu.edu.cn');
    expect(input).toHaveValue('dela@sjtu.edu.cn');
  });

  it('原生 label 通过 htmlFor 关联到输入框', () => {
    render(
      <>
        <label htmlFor="student-id">学号</label>
        <Input id="student-id" />
      </>,
    );
    expect(screen.getByLabelText('学号')).toHaveAttribute('id', 'student-id');
  });

  it('错误态：aria-invalid 透传到原生 input', () => {
    render(<Input aria-label="邮箱" aria-invalid />);
    const input = screen.getByRole('textbox', { name: '邮箱' });
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveClass('kynthos-input');
  });

  it('键盘输入逐字进入并保持焦点', async () => {
    render(<Input aria-label="搜索" />);
    const input = screen.getByRole('textbox', { name: '搜索' });
    await userEvent.type(input, 'Dela');
    expect(input).toHaveValue('Dela');
    expect(input).toHaveFocus();
  });

  it('禁用时不接受输入', async () => {
    render(<Input aria-label="来源" disabled />);
    const input = screen.getByRole('textbox', { name: '来源' });
    expect(input).toBeDisabled();
    await userEvent.type(input, 'abc', { skipClick: true });
    expect(input).toHaveValue('');
  });

  it('尺寸与变体反射到 data 属性', () => {
    render(<Input aria-label="大号" size="lg" variant="ghost" />);
    const input = screen.getByRole('textbox', { name: '大号' });
    expect(input).toHaveAttribute('data-size', 'lg');
    expect(input).toHaveAttribute('data-variant', 'ghost');
  });

  it('className 经 cn 合并，同类工具类以调用方为准', () => {
    render(<Input aria-label="自定义圆角" className="k:rounded-card" />);
    const input = screen.getByRole('textbox', { name: '自定义圆角' });
    expect(input).toHaveClass('kynthos-input');
    expect(input).toHaveClass('k:rounded-card');
    expect(input).not.toHaveClass('k:rounded-control');
  });

  it('ref 指向原生 input', () => {
    let element: HTMLInputElement | null = null;
    render(
      <Input
        aria-label="引用"
        ref={(node) => {
          element = node;
        }}
      />,
    );
    expect(element).toBe(screen.getByRole('textbox', { name: '引用' }));
  });
});
