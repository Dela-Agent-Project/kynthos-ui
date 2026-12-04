import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { CheckboxList, CheckboxListItem } from './CheckboxList';

function Controlled({ isRequired = false }: { isRequired?: boolean }) {
  const [value, setValue] = useState<string[]>(['apple']);
  return (
    <CheckboxList
      label="Fruit"
      description="Pick any that apply."
      value={value}
      onChange={setValue}
      isRequired={isRequired}
    >
      <CheckboxListItem label="Apple" value="apple" />
      <CheckboxListItem label="Banana" value="banana" description="Yellow fruit." />
      <CheckboxListItem label="Cherry" value="cherry" />
    </CheckboxList>
  );
}

describe('CheckboxList', () => {
  it('把 label、description 与 role=group 关联起来', () => {
    render(<Controlled />);
    const group = screen.getByRole('group', { name: 'Fruit' });
    expect(group).toHaveAccessibleDescription('Pick any that apply.');
    expect(screen.getByRole('checkbox', { name: 'Apple' })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'Banana' })).not.toBeChecked();
  });

  it('勾选与取消勾选报告新的完整集合', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <CheckboxList label="Fruit" value={['apple']} onChange={onChange}>
        <CheckboxListItem label="Apple" value="apple" />
        <CheckboxListItem label="Banana" value="banana" />
      </CheckboxList>,
    );
    await user.click(screen.getByRole('checkbox', { name: 'Banana' }));
    expect(onChange).toHaveBeenLastCalledWith(['apple', 'banana']);
    await user.click(screen.getByRole('checkbox', { name: 'Apple' }));
    expect(onChange).toHaveBeenLastCalledWith([]);
  });

  it('组被禁用时所有选项禁用，并暴露原因', () => {
    render(
      <CheckboxList
        label="Fruit"
        value={[]}
        onChange={() => {}}
        isDisabled
        disabledMessage="Locked by policy"
      >
        <CheckboxListItem label="Apple" value="apple" />
        <CheckboxListItem label="Banana" value="banana" />
      </CheckboxList>,
    );
    expect(screen.getByRole('checkbox', { name: 'Apple' })).toBeDisabled();
    expect(screen.getByRole('checkbox', { name: 'Banana' })).toBeDisabled();
    expect(screen.getByRole('group', { name: 'Fruit' })).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByTitle('Locked by policy')).toBeInTheDocument();
  });

  it('只读时阻止切换但不禁用控件', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <CheckboxList label="Fruit" value={['apple']} onChange={onChange} isReadOnly>
        <CheckboxListItem label="Apple" value="apple" />
        <CheckboxListItem label="Banana" value="banana" />
      </CheckboxList>,
    );
    const group = screen.getByRole('group', { name: 'Fruit' });
    // role=group 不支持 aria-readonly（axe aria-allowed-attr），改用描述。
    expect(group).not.toHaveAttribute('aria-readonly');
    expect(group).toHaveAccessibleDescription('Read only');
    await user.click(screen.getByRole('checkbox', { name: 'Banana' }));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('必填显示星号，并通过描述文字传达 required', () => {
    render(<Controlled isRequired />);
    const group = screen.getByRole('group', { name: 'Fruit' });
    // role=group 不支持 aria-required（axe aria-allowed-attr），改用描述。
    expect(group).not.toHaveAttribute('aria-required');
    expect(group).toHaveAccessibleDescription('Pick any that apply. Required');
    expect(screen.getByText('*')).toHaveAttribute('aria-hidden', 'true');
  });

  it('错误状态渲染为 alert 并给字段标记 data-invalid', () => {
    const { container } = render(
      <CheckboxList
        label="Fruit"
        value={[]}
        onChange={() => {}}
        status={{ type: 'error', message: 'Choose at least one.' }}
      >
        <CheckboxListItem label="Apple" value="apple" />
      </CheckboxList>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Choose at least one.');
    expect(container.firstElementChild).toHaveAttribute('data-invalid', 'true');
  });

  it('独立 CheckboxListItem 使用自己的受控属性与行尾内容', async () => {
    const user = userEvent.setup();
    const onCheck = vi.fn();
    render(
      <CheckboxListItem
        label="Apple"
        value="apple"
        isChecked={false}
        onCheck={onCheck}
        endContent="12 items"
      />,
    );
    expect(screen.getByText('12 items')).toBeInTheDocument();
    await user.click(screen.getByRole('checkbox', { name: 'Apple' }));
    expect(onCheck).toHaveBeenCalledWith(true);
  });

  it('wires the row description to the checkbox and renders rich content instead of dropping it', () => {
    render(
      <CheckboxList label="Fruit" value={[]} onChange={() => {}}>
        <CheckboxListItem label="Banana" value="banana" description="Yellow fruit." />
        <CheckboxListItem
          label="Cherry"
          value="cherry"
          description={<em>Fresh from the farm</em> as unknown as string}
        />
      </CheckboxList>,
    );
    expect(screen.getByRole('checkbox', { name: 'Banana' })).toHaveAccessibleDescription(
      'Yellow fruit.',
    );
    // 非字符串描述以前被 typeof 检查静默丢弃；现在原样渲染，类型也收窄为
    // string，调用方不会误以为 ReactNode 受支持。
    expect(screen.getByText('Fresh from the farm')).toBeInTheDocument();
  });
});
