import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Field } from '../Field/Field';
import {
  Select,
  SelectContent,
  SelectEmpty,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSearch,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from './Select';

interface FixtureProps {
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  invalid?: boolean;
  describedBy?: string;
}

// 固定三行选项：中间一行禁用，用来验证方向键跳过与不可选。
// 标签与分隔线同时在场，覆盖组合式结构。
function CourseSelect({ defaultValue, onValueChange, invalid, describedBy }: FixtureProps) {
  return (
    <Select defaultValue={defaultValue} onValueChange={onValueChange}>
      <SelectTrigger
        aria-label="Course"
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
      >
        <SelectValue placeholder="Choose a course" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Computer science</SelectLabel>
          <SelectItem value="algorithms">Algorithms</SelectItem>
          <SelectItem value="databases" disabled>
            Databases
          </SelectItem>
        </SelectGroup>
        <SelectSeparator />
        <SelectItem value="linear-algebra">Linear algebra</SelectItem>
      </SelectContent>
    </Select>
  );
}

// jsdom 在文档尚未获得焦点时，第一次 focus 会在 window 上冒发 blur；
// Radix 的 Select 监听 window blur 并关闭列表。先把焦点放到触发器上，
// 让后续列表内的 focus 不再触发这个环境噪音。
function setup(props: FixtureProps = {}) {
  render(<CourseSelect {...props} />);
  const trigger = screen.getByRole('combobox', { name: 'Course' });
  trigger.focus();
  return trigger;
}

describe('Select', () => {
  it('点击触发器打开列表：listbox、option 数量、稳定类名与组合结构', async () => {
    const user = userEvent.setup();
    const trigger = setup();

    expect(trigger).toHaveClass('kynthos-select-trigger');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');

    await user.click(trigger);

    const listbox = await screen.findByRole('listbox');
    expect(listbox).toHaveClass('kynthos-select-content');
    expect(listbox).toHaveAttribute('data-slot', 'select-content');
    expect(screen.getAllByRole('option')).toHaveLength(3);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Computer science')).toHaveAttribute('data-slot', 'select-label');
    expect(document.querySelector('[data-slot="select-separator"]')).toBeInTheDocument();
  });

  it('键盘 Enter 打开列表，并把焦点放到当前选中项', async () => {
    const user = userEvent.setup();
    setup({ defaultValue: 'algorithms' });

    await user.keyboard('{Enter}');

    await screen.findByRole('listbox');
    await waitFor(() =>
      expect(screen.getByRole('option', { name: 'Algorithms' })).toHaveFocus(),
    );
  });

  it('点击选项更新值、关闭列表，并把选中文字写回触发器', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const trigger = setup({ defaultValue: 'algorithms', onValueChange });

    await user.click(trigger);
    await screen.findByRole('listbox');
    await user.click(screen.getByRole('option', { name: 'Linear algebra' }));

    expect(onValueChange).toHaveBeenCalledWith('linear-algebra');
    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument());
    expect(trigger).toHaveTextContent('Linear algebra');
  });

  it('没有值时显示 placeholder；选中后 placeholder 标记消失', async () => {
    const user = userEvent.setup();
    const trigger = setup();

    expect(trigger).toHaveAttribute('data-placeholder');
    expect(trigger).toHaveTextContent('Choose a course');

    await user.click(trigger);
    await screen.findByRole('listbox');
    await user.click(screen.getByRole('option', { name: 'Algorithms' }));

    await waitFor(() => expect(trigger).not.toHaveAttribute('data-placeholder'));
    expect(trigger).toHaveTextContent('Algorithms');
  });

  it('禁用的选项不可选：aria-disabled、data-disabled，点击后列表保持打开', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const trigger = setup({ defaultValue: 'algorithms', onValueChange });

    await user.click(trigger);
    const disabledItem = await screen.findByRole('option', { name: 'Databases' });
    expect(disabledItem).toHaveAttribute('aria-disabled', 'true');
    expect(disabledItem).toHaveAttribute('data-disabled');

    await user.click(disabledItem);

    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole('listbox')).toBeInTheDocument();
  });

  it('方向键在可用选项之间移动、跳过禁用项，并在两端停住', async () => {
    const user = userEvent.setup();
    const trigger = setup({ defaultValue: 'algorithms' });
    await user.click(trigger);
    await screen.findByRole('listbox');

    const algorithms = screen.getByRole('option', { name: 'Algorithms' });
    const linearAlgebra = screen.getByRole('option', { name: 'Linear algebra' });
    await waitFor(() => expect(algorithms).toHaveFocus());

    // Radix 把方向键的移动放在 setTimeout 里，断言要等一拍。
    // 跳过禁用的 Databases，落到最后一项。
    await user.keyboard('{ArrowDown}');
    await waitFor(() => expect(linearAlgebra).toHaveFocus());

    // 已经是最后一项，再按不循环。
    await user.keyboard('{ArrowDown}');
    await waitFor(() => expect(linearAlgebra).toHaveFocus());

    await user.keyboard('{ArrowUp}');
    await waitFor(() => expect(algorithms).toHaveFocus());
  });

  it('Esc 关闭列表并把焦点还给触发器', async () => {
    const user = userEvent.setup();
    const trigger = setup();
    await user.click(trigger);
    await screen.findByRole('listbox');
    await waitFor(() =>
      expect(screen.getByRole('option', { name: 'Algorithms' })).toHaveFocus(),
    );

    await user.keyboard('{Escape}');

    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it('aria-invalid 与可访问名、描述都落在 combobox 上', () => {
    render(
      <>
        <CourseSelect invalid describedBy="course-error" />
        <span id="course-error">Choose a course to continue</span>
      </>,
    );

    const trigger = screen.getByRole('combobox', { name: 'Course' });
    expect(trigger).toHaveAttribute('aria-invalid', 'true');
    expect(trigger).toHaveAccessibleDescription('Choose a course to continue');
  });

  it('选中项失焦后仍暴露 aria-selected="true"，未选中项为 false', async () => {
    const user = userEvent.setup();
    const trigger = setup({ defaultValue: 'algorithms' });
    await user.click(trigger);
    await screen.findByRole('listbox');

    const algorithms = screen.getByRole('option', { name: 'Algorithms' });
    const linearAlgebra = screen.getByRole('option', { name: 'Linear algebra' });
    await waitFor(() => expect(algorithms).toHaveFocus());
    expect(algorithms).toHaveAttribute('aria-selected', 'true');

    await user.keyboard('{ArrowDown}');
    await waitFor(() => expect(linearAlgebra).toHaveFocus());
    // 焦点离开选中项后，Radix 默认会写 aria-selected="false"；这里必须保持 true。
    expect(algorithms).toHaveAttribute('aria-selected', 'true');
    expect(linearAlgebra).toHaveAttribute('aria-selected', 'false');
  });

  it('Field 注入的 id 与 aria-* 转发到 combobox 触发器', () => {
    render(
      <Field label="Course" hint="Pick one course" error="Choose a course to continue">
        <Select defaultValue="algorithms">
          <SelectTrigger>
            <SelectValue placeholder="Choose a course" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="algorithms">Algorithms</SelectItem>
          </SelectContent>
        </Select>
      </Field>,
    );

    const trigger = screen.getByRole('combobox', { name: 'Course' });
    const label = document.querySelector<HTMLLabelElement>(`label[for="${trigger.id}"]`);
    expect(trigger.id).toBeTruthy();
    expect(label).not.toBeNull();
    expect(trigger).toHaveAttribute('aria-invalid', 'true');
    expect(trigger).toHaveAccessibleDescription('Pick one course Choose a course to continue');
  });

  it('关闭状态下 typeahead 直接选中按前缀匹配的可用项', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    setup({ onValueChange });

    await user.keyboard('l');

    expect(onValueChange).toHaveBeenCalledWith('linear-algebra');
  });

  it('clears the value from the trigger and returns focus to it', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Select defaultValue="algorithms" onValueChange={onValueChange}>
        <SelectTrigger aria-label="Course" hasClear>
          <SelectValue placeholder="Choose a course" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="algorithms">Algorithms</SelectItem>
        </SelectContent>
      </Select>,
    );
    const trigger = screen.getByRole('combobox', { name: 'Course' });
    expect(screen.getByRole('button', { name: 'Clear selection' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Clear selection' }));
    expect(onValueChange).toHaveBeenCalledWith('');
    expect(trigger).toHaveFocus();
  });

  it('clears an uncontrolled defaultValue: placeholder returns and no option stays selected', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Select defaultValue="algorithms" onValueChange={onValueChange}>
        <SelectTrigger aria-label="Course" hasClear>
          <SelectValue placeholder="Choose a course" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="algorithms">Algorithms</SelectItem>
          <SelectItem value="linear-algebra">Linear algebra</SelectItem>
        </SelectContent>
      </Select>,
    );
    const trigger = screen.getByRole('combobox', { name: 'Course' });
    trigger.focus();
    expect(trigger).toHaveTextContent('Algorithms');

    await user.click(screen.getByRole('button', { name: 'Clear selection' }));

    expect(onValueChange).toHaveBeenCalledWith('');
    expect(trigger).toHaveTextContent('Choose a course');
    expect(trigger).toHaveAttribute('data-placeholder');
    expect(screen.queryByRole('button', { name: 'Clear selection' })).not.toBeInTheDocument();

    await user.click(trigger);
    await screen.findByRole('listbox');
    expect(screen.getByRole('option', { name: 'Algorithms' })).toHaveAttribute(
      'aria-selected',
      'false',
    );
    expect(screen.getByRole('option', { name: 'Linear algebra' })).toHaveAttribute(
      'aria-selected',
      'false',
    );
  });

  it('places the clear button before the chevron so the arrow stays clickable', () => {
    render(
      <Select defaultValue="algorithms">
        <SelectTrigger aria-label="Course" hasClear>
          <SelectValue placeholder="Choose a course" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="algorithms">Algorithms</SelectItem>
        </SelectContent>
      </Select>,
    );
    const trigger = screen.getByRole('combobox', { name: 'Course' });
    const icon = trigger.querySelector('[data-slot="select-icon"]');
    // 触发器为清除按钮留出 56px（chevron 14px + 间隙 + clear 24px + 右侧内边距），
    // chevron 固定在 end-3 的绝对位置，不再被 padding 推入 clear 的命中区。
    expect(trigger).toHaveClass('k:pe-14');
    expect(icon).toHaveClass('k:absolute', 'k:end-3');
  });

  it('hides the clear button when no value is selected', () => {
    render(
      <Select>
        <SelectTrigger aria-label="Course" hasClear>
          <SelectValue placeholder="Choose a course" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="algorithms">Algorithms</SelectItem>
        </SelectContent>
      </Select>,
    );
    expect(screen.queryByRole('button', { name: 'Clear selection' })).not.toBeInTheDocument();
  });

  it('filters options through SelectSearch and shows SelectEmpty', async () => {
    const user = userEvent.setup();
    render(<SearchableSelect />);
    const trigger = screen.getByRole('combobox', { name: 'Fruit' });
    // jsdom 的 window blur 噪音会关掉刚打开的列表，先让触发器拿到焦点。
    trigger.focus();
    await user.click(trigger);
    const search = await screen.findByRole('textbox', { name: 'Search options' });
    await user.type(search, 'ban');
    expect(await screen.findByRole('option', { name: 'Banana' })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: 'Apple' })).not.toBeInTheDocument();
    await user.clear(search);
    await user.type(search, 'zzz');
    expect(await screen.findByText('Nothing found')).toBeInTheDocument();
  });
});

// 搜索演示：过滤由调用方完成，SelectSearch 只提供输入与按键边界。
function SearchableSelect() {
  const [query, setQuery] = useState('');
  const [value, setValue] = useState('');
  const fruits = [
    { value: 'apple', label: 'Apple' },
    { value: 'banana', label: 'Banana' },
  ].filter((fruit) => fruit.label.toLowerCase().includes(query.toLowerCase()));
  return (
    <Select value={value} onValueChange={setValue}>
      <SelectTrigger aria-label="Fruit">
        <SelectValue placeholder="Pick a fruit" />
      </SelectTrigger>
      <SelectContent>
        <SelectSearch value={query} onValueChange={setQuery} />
        {fruits.map((fruit) => (
          <SelectItem key={fruit.value} value={fruit.value}>
            {fruit.label}
          </SelectItem>
        ))}
        {fruits.length === 0 ? <SelectEmpty>Nothing found</SelectEmpty> : null}
      </SelectContent>
    </Select>
  );
}
