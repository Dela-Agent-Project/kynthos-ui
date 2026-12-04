import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Tokenizer, type TokenizerItem } from './Tokenizer';

const fruits: TokenizerItem[] = [
  { id: 'apple', label: 'Apple' },
  { id: 'apricot', label: 'Apricot' },
  { id: 'banana', label: 'Banana' },
];

const source = {
  search: (query: string) =>
    fruits.filter((fruit) => fruit.label.toLowerCase().includes(query.toLowerCase())),
  bootstrap: () => fruits,
};

describe('Tokenizer', () => {
  it('renders the label, selected tokens and a combobox', () => {
    render(
      <Tokenizer
        label="Tags"
        searchSource={source}
        value={[fruits[0]!]}
        onChange={() => {}}
      />,
    );
    expect(screen.getByRole('combobox', { name: 'Tags' })).toBeInTheDocument();
    expect(screen.getByText('Apple')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Remove Apple' })).toBeInTheDocument();
  });

  it('searches and adds a clicked option', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Tokenizer label="Tags" searchSource={source} value={[]} onChange={onChange} />);
    const input = screen.getByRole('combobox', { name: 'Tags' });
    await user.click(input);
    await user.type(input, 'ap');
    const option = await screen.findByRole('option', { name: 'Apple' });
    await user.click(option);
    expect(onChange).toHaveBeenCalledWith([fruits[0]], { item: fruits[0], type: 'add' });
  });

  it('selects with the keyboard and exposes the active option', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Tokenizer label="Tags" searchSource={source} value={[]} onChange={onChange} />);
    const input = screen.getByRole('combobox', { name: 'Tags' });
    await user.click(input);
    await user.type(input, 'ban');
    await screen.findByRole('option', { name: 'Banana' });
    await user.keyboard('{ArrowDown}{Enter}');
    expect(onChange).toHaveBeenCalledWith([fruits[2]], { item: fruits[2], type: 'add' });
  });

  it('removes the last token with Backspace on an empty query', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Tokenizer label="Tags" searchSource={source} value={[fruits[0]!]} onChange={onChange} />,
    );
    const input = screen.getByRole('combobox', { name: 'Tags' });
    await user.click(input);
    await user.keyboard('{Backspace}');
    expect(onChange).toHaveBeenCalledWith([], { item: fruits[0], type: 'remove' });
  });

  it('removes a token from its chip button', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Tokenizer label="Tags" searchSource={source} value={[fruits[1]!]} onChange={onChange} />,
    );
    await user.click(screen.getByRole('button', { name: 'Remove Apricot' }));
    expect(onChange).toHaveBeenCalledWith([], { item: fruits[1], type: 'remove' });
  });

  it('offers a create row when hasCreate is set', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Tokenizer
        label="Tags"
        searchSource={source}
        value={[]}
        hasCreate
        onChange={onChange}
      />,
    );
    const input = screen.getByRole('combobox', { name: 'Tags' });
    await user.click(input);
    await user.type(input, 'Cherry');
    const option = await screen.findByRole('option', { name: 'Create “Cherry”' });
    await user.click(option);
    expect(onChange).toHaveBeenCalledWith(
      [{ id: 'create:Cherry', label: 'Cherry' }],
      { item: { id: 'create:Cherry', label: 'Cherry' }, type: 'create' },
    );
  });

  it('keeps a focused read-only input at maxEntries and closes the menu', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [value, setValue] = useState<TokenizerItem[]>([]);
      return (
        <Tokenizer
          label="Tags"
          searchSource={source}
          value={value}
          maxEntries={1}
          hasEntriesOnFocus
          onChange={setValue}
        />
      );
    }
    render(<Controlled />);
    const input = screen.getByRole('combobox', { name: 'Tags' });
    await user.click(input);
    await user.click(await screen.findByRole('option', { name: 'Apple' }));

    // 输入框保留在 DOM 中并继续持有焦点，菜单关闭，不留下无焦点的浮层。
    expect(input).toBeInTheDocument();
    expect(input).toHaveFocus();
    expect(input).toHaveAttribute('readonly');
    expect(input).toHaveAttribute('aria-disabled', 'true');
    expect(input).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Remove Apple' })).toBeInTheDocument();

    // 删除最后一枚 chip 后恢复可输入。
    await user.keyboard('{Backspace}');
    expect(input).not.toHaveAttribute('readonly');
    expect(input).not.toHaveAttribute('aria-disabled');
  });

  it('clears every token with the clear-all button', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Tokenizer
        label="Tags"
        searchSource={source}
        value={[fruits[0]!, fruits[1]!]}
        hasClear
        onChange={onChange}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Clear all' }));
    expect(onChange).toHaveBeenCalledWith([], { item: fruits[1], type: 'remove' });
  });

  it('shows bootstrap entries on focus', async () => {
    const user = userEvent.setup();
    render(
      <Tokenizer
        label="Tags"
        searchSource={source}
        value={[]}
        hasEntriesOnFocus
        onChange={() => {}}
      />,
    );
    await user.click(screen.getByRole('combobox', { name: 'Tags' }));
    expect(await screen.findByRole('option', { name: 'Apple' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Banana' })).toBeInTheDocument();
  });

  it('shows the empty result text', async () => {
    const user = userEvent.setup();
    render(
      <Tokenizer
        label="Tags"
        searchSource={source}
        value={[]}
        emptySearchText="Nothing here"
        onChange={() => {}}
      />,
    );
    const input = screen.getByRole('combobox', { name: 'Tags' });
    await user.click(input);
    await user.type(input, 'zzz');
    expect(await screen.findByText('Nothing here')).toBeInTheDocument();
  });

  it('draws the focus ring on the control box instead of inside the input', () => {
    const { container } = render(
      <Tokenizer label="Tags" searchSource={source} value={[]} onChange={() => {}} />,
    );
    const control = container.querySelector('.kynthos-tokenizer-control');
    expect(control).toHaveClass('k:focus-within:outline-2', 'k:focus-within:outline-offset-2');
    expect(screen.getByRole('combobox', { name: 'Tags' })).not.toHaveClass(
      'k:focus-visible:outline-2',
    );
  });

  it('renders hidden inputs for form submission', () => {
    const { container } = render(
      <Tokenizer
        label="Tags"
        searchSource={source}
        value={[fruits[0]!, fruits[2]!]}
        htmlName="tags"
        onChange={() => {}}
      />,
    );
    const hidden = container.querySelectorAll<HTMLInputElement>('input[type="hidden"]');
    expect(Array.from(hidden).map((input) => input.value)).toEqual(['apple', 'banana']);
    expect(Array.from(hidden).every((input) => input.name === 'tags')).toBe(true);
  });

  it('reflects disabled and error status', () => {
    render(
      <Tokenizer
        label="Tags"
        searchSource={source}
        value={[fruits[0]!]}
        isDisabled
        disabledMessage="Selections are locked"
        status={{ type: 'error', message: 'Choose at least one more.' }}
        onChange={() => {}}
      />,
    );
    expect(screen.getByRole('combobox', { name: 'Tags' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Remove Apple' })).toBeDisabled();
    expect(screen.getByRole('alert')).toHaveTextContent('Choose at least one more.');
    expect(screen.getByTitle('Selections are locked')).toBeInTheDocument();
  });

  it('announces additions and removals', async () => {
    const user = userEvent.setup();
    render(<Tokenizer label="Tags" searchSource={source} value={[]} onChange={() => {}} />);
    const input = screen.getByRole('combobox', { name: 'Tags' });
    await user.click(input);
    await user.type(input, 'ban');
    await screen.findByRole('option', { name: 'Banana' });
    await user.keyboard('{ArrowDown}{Enter}');
    expect(screen.getByRole('status')).toHaveTextContent('Banana added.');
  });

  it('chip 移除按钮的命中区对所有指针类型都扩到 24px', () => {
    render(<Tokenizer label="Tags" searchSource={source} value={[fruits[0]!]} onChange={() => {}} />);
    const remove = screen.getByRole('button', { name: 'Remove Apple' });
    const hitArea = remove.querySelector('[data-slot="tokenizer-token-remove-hit-area"]');
    expect(hitArea).toHaveClass('k:absolute', 'k:-inset-1');
    expect(hitArea).not.toHaveClass('k:hidden');
  });

  it('clearLabel / removeLabel 覆盖默认的英文可访问名', () => {
    render(
      <Tokenizer
        label="Tags"
        searchSource={source}
        value={[fruits[0]!]}
        hasClear
        clearLabel="Remove every tag"
        removeLabel="Drop"
        onChange={() => {}}
      />,
    );
    expect(screen.getByRole('button', { name: 'Remove every tag' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Drop Apple' })).toBeInTheDocument();
  });
});
