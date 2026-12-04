import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Typeahead, type TypeaheadItem } from './Typeahead';

const fruits: TypeaheadItem[] = [
  { id: 'apple', label: 'Apple' },
  { id: 'apricot', label: 'Apricot' },
  { id: 'banana', label: 'Banana' },
];

// 同步数据源：search 按标签前缀过滤，bootstrap 返回全部。
const source = {
  search: (query: string) =>
    fruits.filter((item) => item.label.toLowerCase().startsWith(query.toLowerCase())),
  bootstrap: () => fruits,
};

function Controlled({ hasClear = false }: { hasClear?: boolean }) {
  const [value, setValue] = useState<TypeaheadItem | null>(null);
  return (
    <>
      <Typeahead
        label="Fruit"
        searchSource={source}
        value={value}
        onChange={setValue}
        debounceMs={0}
        hasClear={hasClear}
      />
      <p data-testid="selected">{value?.label ?? '(none)'}</p>
    </>
  );
}

async function typeQuery(user: ReturnType<typeof userEvent.setup>, text: string) {
  await user.click(screen.getByRole('combobox', { name: 'Fruit' }));
  await user.type(screen.getByRole('combobox', { name: 'Fruit' }), text);
  await waitFor(() => expect(screen.getByRole('listbox')).toBeInTheDocument());
}

describe('Typeahead', () => {
  it('渲染带标签的 combobox，未打开时没有 listbox', () => {
    render(<Typeahead label="Fruit" searchSource={source} value={null} onChange={() => {}} debounceMs={0} />);
    const input = screen.getByRole('combobox', { name: 'Fruit' });
    expect(input).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('输入查询后展示匹配项，Enter 选择第一个', async () => {
    const user = userEvent.setup();
    render(<Controlled />);
    await typeQuery(user, 'ap');
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
      'Apple',
      'Apricot',
    ]);
    await user.keyboard('{ArrowDown}{Enter}');
    expect(screen.getByTestId('selected')).toHaveTextContent('Apricot');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('Escape 关闭菜单，并把已选标签恢复到输入框', async () => {
    const user = userEvent.setup();
    render(<Controlled />);
    await typeQuery(user, 'ban');
    await user.keyboard('{Enter}');
    const input = screen.getByRole('combobox', { name: 'Fruit' });
    expect(input).toHaveValue('Banana');
    await user.click(input);
    await user.keyboard('{Escape}');
    expect(input).toHaveValue('Banana');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('无匹配时展示空态文案', async () => {
    const user = userEvent.setup();
    render(<Controlled />);
    await typeQuery(user, 'zz');
    expect(screen.getByText('No results found')).toBeInTheDocument();
    expect(screen.queryByRole('option')).not.toBeInTheDocument();
  });

  it('starts a fresh query when typing after a selection instead of appending to the label', async () => {
    const user = userEvent.setup();
    render(<Controlled />);
    await typeQuery(user, 'ban');
    await user.keyboard('{Enter}');
    const input = screen.getByRole('combobox', { name: 'Fruit' });
    expect(input).toHaveValue('Banana');

    await user.type(input, 'ap');

    expect(input).toHaveValue('ap');
    await waitFor(() => expect(screen.getByRole('listbox')).toBeInTheDocument());
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
      'Apple',
      'Apricot',
    ]);

    await user.keyboard('{Escape}');
    expect(input).toHaveValue('Banana');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('清除按钮报告 null 并把焦点交回输入框', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Typeahead
        label="Fruit"
        searchSource={source}
        value={fruits[0] ?? null}
        onChange={onChange}
        debounceMs={0}
        hasClear
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Clear selection' }));
    expect(onChange).toHaveBeenCalledWith(null);
    expect(screen.getByRole('combobox', { name: 'Fruit' })).toHaveFocus();
  });

  it('禁用时不打开菜单并暴露原因', async () => {
    const user = userEvent.setup();
    render(
      <Typeahead
        label="Fruit"
        searchSource={source}
        value={null}
        onChange={() => {}}
        debounceMs={0}
        isDisabled
        disabledMessage="Pick a delivery date first"
      />,
    );
    const input = screen.getByRole('combobox', { name: 'Fruit' });
    expect(input).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByTitle('Pick a delivery date first')).toBeInTheDocument();
    await user.click(input);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('渲染 status 消息与 aria-invalid', () => {
    render(
      <Typeahead
        label="Fruit"
        searchSource={source}
        value={null}
        onChange={() => {}}
        debounceMs={0}
        status={{ type: 'error', message: 'Not available in your region.' }}
      />,
    );
    expect(screen.getByRole('combobox', { name: 'Fruit' })).toHaveAttribute(
      'aria-invalid',
      'true',
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Not available in your region.');
  });

  it('清除按钮的命中区不小于 24px，clearLabel 覆盖默认的英文可访问名', () => {
    render(
      <Typeahead
        label="Fruit"
        searchSource={source}
        value={fruits[0]!}
        onChange={() => {}}
        debounceMs={0}
      />,
    );
    expect(screen.getByRole('button', { name: 'Clear selection' })).toHaveClass('k:size-6');

    render(
      <Typeahead
        label="Fruit"
        searchSource={source}
        value={fruits[0]!}
        onChange={() => {}}
        debounceMs={0}
        clearLabel="Forget the fruit"
      />,
    );
    expect(screen.getByRole('button', { name: 'Forget the fruit' })).toBeInTheDocument();
  });
});
