import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { PowerSearch, type PowerSearchConfig, type PowerSearchFilter } from './PowerSearch';

const config: PowerSearchConfig = {
  name: 'Issues',
  contentSearchFieldKey: 'text',
  fields: [
    {
      key: 'status',
      label: 'Status',
      defaultOperator: 'is',
      operators: [
        {
          key: 'is',
          label: 'is',
          value: {
            type: 'enum',
            values: [
              { label: 'Open', value: 'open' },
              { label: 'Closed', value: 'closed' },
            ],
          },
        },
      ],
    },
    {
      key: 'title',
      label: 'Title',
      typeaheadAliases: ['name', 'subject'],
      operators: [{ key: 'contains', label: 'contains', value: { type: 'string' } }],
    },
    {
      key: 'points',
      label: 'Points',
      operators: [{ key: 'at_least', label: 'is at least', value: { type: 'integer', minValue: 0, units: 'pts' } }],
    },
    {
      key: 'text',
      label: 'Text',
      operators: [{ key: 'contains', label: 'contains', value: { type: 'string' } }],
    },
  ],
};

const openFilter: PowerSearchFilter = { field: 'status', operator: 'is', value: { type: 'enum', value: 'open' } };
const titleFilter: PowerSearchFilter = {
  field: 'title',
  operator: 'contains',
  value: { type: 'string', value: 'syllabus' },
};

function renderSearch(props: Partial<React.ComponentProps<typeof PowerSearch>> = {}) {
  const onChange = vi.fn();
  const result = render(
    <PowerSearch config={config} filters={[]} onChange={onChange} {...props} />,
  );
  return { ...result, onChange };
}

describe('PowerSearch', () => {
  it('渲染组合输入、隐藏标签与占位文案', () => {
    renderSearch();
    expect(screen.getByText('Search')).toHaveClass('k:sr-only');
    const input = screen.getByRole('combobox', { name: 'Search' });
    expect(input).toHaveAttribute('placeholder', 'Search...');
    expect(input).toHaveAttribute('aria-expanded', 'false');
  });

  it('过滤 token 显示字段、算子与值，移除时报告 remove', async () => {
    const user = userEvent.setup();
    const { onChange } = renderSearch({ filters: [openFilter, titleFilter] });
    expect(screen.getByText('Status is Open')).toBeInTheDocument();
    expect(screen.getByText('Title contains syllabus')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Remove filter Status is Open' }));
    expect(onChange).toHaveBeenCalledWith([titleFilter], 'remove', 0);
  });

  it('Clear 清空全部并报告 remove/-1，焦点回到输入框', async () => {
    const user = userEvent.setup();
    const { onChange } = renderSearch({ filters: [openFilter, titleFilter] });
    await user.click(screen.getByRole('button', { name: 'Clear all filters' }));
    expect(onChange).toHaveBeenCalledWith([], 'remove', -1);
    expect(screen.getByRole('combobox', { name: 'Search' })).toHaveFocus();
  });

  it('输入过滤字段建议，方向键与回车进入草稿并保存枚举过滤', async () => {
    const user = userEvent.setup();
    const { onChange } = renderSearch();
    const input = screen.getByRole('combobox', { name: 'Search' });
    await user.click(input);
    const listbox = screen.getByRole('listbox', { name: 'Filter fields' });
    expect(listbox).toBeInTheDocument();
    await user.type(input, 'stat');
    const options = screen.getAllByRole('option');
    // 一个字段匹配 + 一条自由文本建议，字段在前。
    expect(options).toHaveLength(2);
    expect(options[0]).toHaveTextContent('Status');
    await user.keyboard('{ArrowDown}{Enter}');
    expect(screen.getByText('Status', { selector: 'p' })).toBeInTheDocument();
    // 草稿里的枚举值现在用库内 Select（Radix），触发器是 combobox 按钮。
    const select = screen.getByLabelText('Value');
    expect(select).toHaveTextContent('Open');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(onChange).toHaveBeenCalledWith(
      [{ field: 'status', operator: 'is', value: { type: 'enum', value: 'open' } }],
      'add',
      0,
    );
    expect(screen.queryByText('Save')).toBeNull();
  });

  it('字符串算子输入值后保存；Enter 直接保存', async () => {
    const user = userEvent.setup();
    const { onChange } = renderSearch();
    const input = screen.getByRole('combobox', { name: 'Search' });
    await user.type(input, 'title{Enter}');
    const valueInput = screen.getByLabelText('Value');
    await user.type(valueInput, 'lecture notes{Enter}');
    expect(onChange).toHaveBeenCalledWith(
      [{ field: 'title', operator: 'contains', value: { type: 'string', value: 'lecture notes' } }],
      'add',
      0,
    );
  });

  it('整数算子产出 integer 值', async () => {
    const user = userEvent.setup();
    const { onChange } = renderSearch();
    const input = screen.getByRole('combobox', { name: 'Search' });
    await user.type(input, 'points{Enter}');
    const valueInput = screen.getByLabelText('Value (pts)');
    await user.type(valueInput, '12');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(onChange).toHaveBeenCalledWith(
      [{ field: 'points', operator: 'at_least', value: { type: 'integer', value: 12 } }],
      'add',
      0,
    );
  });

  it('自由文本回车生成内容检索过滤', async () => {
    const user = userEvent.setup();
    const { onChange } = renderSearch();
    const input = screen.getByRole('combobox', { name: 'Search' });
    await user.type(input, 'linear algebra{Enter}');
    expect(onChange).toHaveBeenCalledWith(
      [{ field: 'text', operator: 'contains', value: { type: 'string', value: 'linear algebra' } }],
      'add',
      0,
    );
  });

  it('Escape 关闭建议、Backspace 删除最后一个 token', async () => {
    const user = userEvent.setup();
    const { onChange } = renderSearch({ filters: [openFilter] });
    const input = screen.getByRole('combobox', { name: 'Search' });
    await user.click(input);
    expect(screen.getByRole('listbox', { name: 'Filter fields' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('listbox')).toBeNull();
    await user.keyboard('{Backspace}');
    expect(onChange).toHaveBeenCalledWith([], 'remove', 0);
  });

  it('draws the focus ring on the control bar instead of inside the input', () => {
    const { container } = renderSearch();
    const control = container.querySelector('[data-slot="power-search-control"]');
    expect(control).toHaveClass('k:focus-within:outline-2', 'k:focus-within:outline-offset-2');
    const input = screen.getByRole('combobox', { name: 'Search' });
    expect(input).not.toHaveClass('k:focus-visible:outline-2');
  });

  it('禁用与只读状态、结果计数和校验消息', () => {
    const { rerender } = render(
      <PowerSearch config={config} filters={[]} isDisabled onChange={vi.fn()} resultCount={3} />,
    );
    const input = screen.getByRole('combobox', { name: 'Search' });
    expect(input).toBeDisabled();
    expect(screen.getByText('3 results')).toBeInTheDocument();
    expect(document.querySelector('[data-slot="power-search"]')).toHaveAttribute('data-disabled', 'true');

    rerender(
      <PowerSearch
        config={config}
        filters={[]}
        isReadOnly
        onChange={vi.fn()}
        status={{ message: 'Query is too broad', type: 'warning' }}
      />,
    );
    // 只读不是 disabled：值仍可聚焦、被读屏读出，只是不能改。
    const readOnlyInput = screen.getByRole('combobox', { name: 'Search' });
    expect(readOnlyInput).not.toBeDisabled();
    expect(readOnlyInput).toHaveAttribute('aria-readonly', 'true');
    expect(readOnlyInput).toHaveAttribute('readonly');
    expect(screen.getByRole('status')).toHaveTextContent('Query is too broad');
  });

  it('只读时不能打开建议、不能进入草稿、不能删 token', async () => {
    const user = userEvent.setup();
    const { onChange } = renderSearch({ filters: [openFilter], isReadOnly: true });
    const input = screen.getByRole('combobox', { name: 'Search' });
    await user.click(input);
    await user.keyboard('{ArrowDown}{Enter}{Backspace}');
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(screen.queryByText('Save')).toBeNull();
    expect(onChange).not.toHaveBeenCalled();
    // 过滤 token 仍在，且移除按钮保持禁用。
    expect(screen.getByText('Status is Open')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Remove filter Status is Open' })).toBeDisabled();
  });

  it('clearLabel / removeLabel 覆盖默认的英文可访问名', () => {
    renderSearch({
      clearLabel: 'Reset the query',
      filters: [openFilter],
      removeLabel: 'Drop filter',
    });
    expect(screen.getByRole('button', { name: 'Reset the query' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Drop filter Status is Open' })).toBeInTheDocument();
  });

  it('清空与 token 移除按钮的命中区不小于 24px', () => {
    renderSearch({ filters: [openFilter] });
    const clear = screen.getByRole('button', { name: 'Clear all filters' });
    expect(clear.querySelector('[data-slot="power-search-clear-hit-area"]')).toHaveClass('k:-inset-1');
    const remove = screen.getByRole('button', { name: 'Remove filter Status is Open' });
    expect(remove.querySelector('[data-slot="power-search-token-remove-hit-area"]')).toHaveClass(
      'k:-inset-1',
    );
  });

  it('根元素反映 data-size', () => {
    renderSearch({ size: 'lg' });
    expect(document.querySelector('[data-slot="power-search"]')).toHaveAttribute('data-size', 'lg');
  });
});
