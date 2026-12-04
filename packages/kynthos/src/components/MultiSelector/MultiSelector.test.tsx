import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { MultiSelector } from './MultiSelector';

const fruits = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
  { value: 'cherry', label: 'Cherry' },
];

function Controlled({ hasSearch = false }: { hasSearch?: boolean }) {
  const [value, setValue] = useState<string[]>(['apple']);
  return (
    <MultiSelector label="Fruit" options={fruits} value={value} onChange={setValue} hasSearch={hasSearch} />
  );
}

describe('MultiSelector', () => {
  it('渲染 combobox 触发器，默认显示已选数量', () => {
    render(<Controlled />);
    const trigger = screen.getByRole('combobox', { name: 'Fruit' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveTextContent('Apple');
  });

  it('打开后勾选与取消勾选报告完整集合', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <MultiSelector label="Fruit" options={fruits} value={['apple']} onChange={onChange} />,
    );
    await user.click(screen.getByRole('combobox', { name: 'Fruit' }));
    const banana = screen.getByRole('option', { name: 'Banana' });
    expect(banana).toHaveAttribute('aria-selected', 'false');
    await user.click(banana);
    expect(onChange).toHaveBeenLastCalledWith(['apple', 'banana']);
    await user.click(screen.getByRole('option', { name: 'Apple' }));
    expect(onChange).toHaveBeenLastCalledWith([]);
  });

  it('方向键在选项行间移动，Escape 关闭并把焦点还给触发器', async () => {
    const user = userEvent.setup();
    render(<Controlled />);
    const trigger = screen.getByRole('combobox', { name: 'Fruit' });
    await user.click(trigger);
    const apple = screen.getByRole('option', { name: 'Apple' });
    await waitFor(() => expect(apple).toHaveFocus());
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('option', { name: 'Banana' })).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('全选行选择全部可用项，再点一次清空可选中的项', async () => {
    const user = userEvent.setup();
    function ControlledSelectAll() {
      const [value, setValue] = useState<string[]>(['apple']);
      return (
        <MultiSelector
          label="Fruit"
          options={fruits}
          value={value}
          onChange={setValue}
          hasSelectAll
        />
      );
    }
    render(<ControlledSelectAll />);
    await user.click(screen.getByRole('combobox', { name: 'Fruit' }));
    await user.click(screen.getByRole('option', { name: 'Select all' }));
    for (const option of fruits) {
      expect(screen.getByRole('option', { name: option.label })).toHaveAttribute(
        'aria-selected',
        'true',
      );
    }
    await user.click(screen.getByRole('option', { name: 'Select all' }));
    for (const option of fruits) {
      expect(screen.getByRole('option', { name: option.label })).toHaveAttribute(
        'aria-selected',
        'false',
      );
    }
  });

  it('keeps Select all in the option order so ArrowDown enters the first real option', async () => {
    const user = userEvent.setup();
    function ControlledSelectAll() {
      const [value, setValue] = useState<string[]>(['apple']);
      return (
        <MultiSelector
          label="Fruit"
          options={fruits}
          value={value}
          onChange={setValue}
          hasSelectAll
        />
      );
    }
    render(<ControlledSelectAll />);
    await user.click(screen.getByRole('combobox', { name: 'Fruit' }));

    const selectAll = screen.getByRole('option', { name: 'Select all' });
    await waitFor(() => expect(selectAll).toHaveFocus());
    expect(selectAll).toHaveAttribute('aria-selected', 'false');

    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('option', { name: 'Apple' })).toHaveFocus();

    await user.keyboard('{ArrowUp}');
    expect(selectAll).toHaveFocus();

    await user.keyboard('{Enter}');
    expect(selectAll).toHaveAttribute('aria-selected', 'true');
    for (const option of fruits) {
      expect(screen.getByRole('option', { name: option.label })).toHaveAttribute(
        'aria-selected',
        'true',
      );
    }
  });

  it('搜索过滤选项，无匹配时显示空态', async () => {
    const user = userEvent.setup();
    render(<Controlled hasSearch />);
    await user.click(screen.getByRole('combobox', { name: 'Fruit' }));
    const search = screen.getByRole('textbox', { name: 'Search options' });
    await user.type(search, 'ban');
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual(['Banana']);
    await user.clear(search);
    await user.type(search, 'zz');
    expect(screen.getByText('No results found')).toBeInTheDocument();
  });

  it('badges 模式展示徽章与 +N，清除按钮报告空数组', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <MultiSelector
        label="Fruit"
        options={fruits}
        value={['apple', 'banana', 'cherry']}
        onChange={onChange}
        triggerDisplay="badges"
        maxBadges={2}
        hasClear
      />,
    );
    expect(screen.getByText('+1')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Clear selection' }));
    expect(onChange).toHaveBeenCalledWith([]);
  });

  it('禁用时触发器不可用并暴露原因', async () => {
    const user = userEvent.setup();
    render(
      <MultiSelector
        label="Fruit"
        options={fruits}
        value={[]}
        onChange={() => {}}
        isDisabled
        disabledMessage="Filters are locked"
      />,
    );
    const trigger = screen.getByRole('combobox', { name: 'Fruit' });
    expect(trigger).toBeDisabled();
    expect(screen.getByTitle('Filters are locked')).toBeInTheDocument();
    await user.click(trigger);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('htmlName 为每个已选值渲染隐藏 input', () => {
    const { container } = render(
      <MultiSelector
        label="Fruit"
        options={fruits}
        value={['apple', 'cherry']}
        onChange={() => {}}
        htmlName="fruit"
      />,
    );
    const inputs = container.querySelectorAll('input[type="hidden"][name="fruit"]');
    expect(Array.from(inputs).map((input) => (input as HTMLInputElement).value)).toEqual([
      'apple',
      'cherry',
    ]);
  });

  it('只读时打开被阻止，值仍显示', async () => {
    const user = userEvent.setup();
    render(
      <MultiSelector
        label="Fruit"
        options={fruits}
        value={['apple']}
        onChange={() => {}}
        isReadOnly
      />,
    );
    const trigger = screen.getByRole('combobox', { name: 'Fruit' });
    expect(trigger).toHaveAttribute('aria-readonly', 'true');
    await user.click(trigger);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('清除与清除搜索按钮的命中区不小于 24px', async () => {
    const user = userEvent.setup();
    render(
      <MultiSelector
        label="Fruit"
        options={fruits}
        value={['apple']}
        onChange={() => {}}
        hasClear
        hasSearch
      />,
    );
    expect(screen.getByRole('button', { name: 'Clear selection' })).toHaveClass('k:size-6');
    await user.click(screen.getByRole('combobox', { name: 'Fruit' }));
    await user.type(screen.getByRole('textbox', { name: 'Search options' }), 'ban');
    expect(screen.getByRole('button', { name: 'Clear search' })).toHaveClass('k:size-6');
  });

  it('clearLabel / clearSearchLabel / searchLabel 覆盖默认的英文可访问名', async () => {
    const user = userEvent.setup();
    render(
      <MultiSelector
        label="Fruit"
        options={fruits}
        value={['apple']}
        onChange={() => {}}
        hasClear
        hasSearch
        clearLabel="Empty the basket"
        clearSearchLabel="Erase the query"
        searchLabel="Find a fruit"
      />,
    );
    expect(screen.getByRole('button', { name: 'Empty the basket' })).toBeInTheDocument();
    await user.click(screen.getByRole('combobox', { name: 'Fruit' }));
    await user.type(screen.getByRole('textbox', { name: 'Find a fruit' }), 'ban');
    expect(screen.getByRole('button', { name: 'Erase the query' })).toBeInTheDocument();
  });
});
