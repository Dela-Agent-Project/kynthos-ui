import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Field } from '../Field/Field';
import { SearchInput } from './SearchInput';

describe('SearchInput', () => {
  it('默认 type=search，根与输入框带稳定类名与 data 反射', () => {
    const { container } = render(<SearchInput aria-label="Search courses" />);
    const input = screen.getByRole('searchbox', { name: 'Search courses' });
    const root = input.closest('[data-slot="search-input"]');

    expect(input).toHaveAttribute('type', 'search');
    expect(input).toHaveClass('kynthos-input');
    expect(input).toHaveClass('k:min-w-0');
    expect(input).toHaveClass('k:pl-8');
    expect(input).toHaveAttribute('data-variant', 'outline');
    expect(input).toHaveAttribute('data-size', 'md');

    expect(root).toHaveClass('kynthos-search-input');
    expect(root).toHaveClass('k:min-w-0');
    expect(root).toHaveAttribute('data-variant', 'outline');
    expect(root).toHaveAttribute('data-size', 'md');

    const icon = container.querySelector('svg');
    expect(icon).not.toBeNull();
    expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect(icon).toHaveClass('k:pointer-events-none');
    expect(icon).toHaveClass('k:text-ink-3');
    expect(icon).toHaveClass('k:left-2.5');
    expect(icon).toHaveClass('k:size-3.5');
  });

  it('aria-label 落在真正的 input 上，根不承载命名', () => {
    render(<SearchInput aria-label="Search students" />);
    const input = screen.getByRole('searchbox', { name: 'Search students' });
    const root = input.closest('[data-slot="search-input"]');

    expect(input.tagName).toBe('INPUT');
    expect(root).not.toHaveAttribute('aria-label');
  });

  it('显式 type 优先于默认 search', () => {
    render(<SearchInput type="text" aria-label="Filename" />);
    const input = screen.getByRole('textbox', { name: 'Filename' });

    expect(input).toHaveAttribute('type', 'text');
  });

  it('className 作用于根，inputClassName 作用于输入框', () => {
    render(
      <SearchInput
        aria-label="Search"
        className="k:max-w-sm"
        inputClassName="k:rounded-card"
      />,
    );
    const input = screen.getByRole('searchbox', { name: 'Search' });
    const root = input.closest('[data-slot="search-input"]');

    expect(root).toHaveClass('k:max-w-sm');
    expect(root).not.toHaveClass('k:rounded-card');
    expect(input).toHaveClass('k:rounded-card');
    expect(input).not.toHaveClass('k:rounded-control');
    expect(input).not.toHaveClass('k:max-w-sm');
  });

  it('Field 包裹时可见 label 通过 htmlFor 命名 input，hint 进入描述', () => {
    render(
      <Field label="Search students" hint="Matches name or student ID.">
        <SearchInput placeholder="Name or student ID" />
      </Field>,
    );
    const input = screen.getByRole('searchbox', { name: 'Search students' });
    const hint = screen.getByText('Matches name or student ID.');

    expect(input).toHaveAttribute('id');
    expect(input).toHaveAttribute('aria-labelledby');
    expect(input.getAttribute('aria-describedby')).toContain(hint.id);
  });

  it('Field 的错误注入到 input：aria-invalid 与 error 描述', () => {
    render(
      <Field label="Search courses" error="Enter at least two characters.">
        <SearchInput />
      </Field>,
    );
    const input = screen.getByRole('searchbox', { name: 'Search courses' });
    const alert = screen.getByRole('alert');

    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input.getAttribute('aria-describedby')).toContain(alert.id);
  });

  it('disabled / readOnly / aria-invalid 透传到原生 input', () => {
    render(
      <>
        <SearchInput aria-label="Disabled search" disabled />
        <SearchInput aria-label="Read-only search" readOnly defaultValue="dela" />
        <SearchInput aria-label="Invalid search" aria-invalid />
      </>,
    );

    const disabledInput = screen.getByRole('searchbox', { name: 'Disabled search' });
    expect(disabledInput).toBeDisabled();
    const disabledRoot = disabledInput.closest('[data-slot="search-input"]');
    expect(disabledRoot).toHaveAttribute('data-disabled', 'true');
    expect(disabledRoot?.querySelector('svg')).toHaveClass('k:opacity-50');

    expect(screen.getByRole('searchbox', { name: 'Read-only search' })).toHaveAttribute(
      'readonly',
    );
    expect(screen.getByRole('searchbox', { name: 'Invalid search' })).toHaveAttribute(
      'aria-invalid',
      'true',
    );
  });

  it('value / onChange / name / placeholder / id 等原生 props 原样落到 input', async () => {
    const onChange = vi.fn();
    render(
      <SearchInput
        aria-label="Query"
        id="query"
        name="q"
        placeholder="Search the catalogue"
        defaultValue="dela"
        onChange={onChange}
      />,
    );
    const input = screen.getByRole('searchbox', { name: 'Query' });

    expect(input).toHaveAttribute('id', 'query');
    expect(input).toHaveAttribute('name', 'q');
    expect(input).toHaveAttribute('placeholder', 'Search the catalogue');
    expect(input).toHaveValue('dela');

    await userEvent.type(input, '!');
    expect(onChange).toHaveBeenCalled();
  });

  it('调用方传入的 aria-describedby 原样保留', () => {
    render(
      <>
        <span id="search-hint">Press Enter to run the search.</span>
        <SearchInput aria-label="Search" aria-describedby="search-hint" />
      </>,
    );
    const input = screen.getByRole('searchbox', { name: 'Search' });

    expect(input.getAttribute('aria-describedby')).toContain('search-hint');
  });

  it('size 与 variant 同时反射到根和输入框，图标位置不随尺寸压字', () => {
    for (const size of ['sm', 'md', 'lg'] as const) {
      const view = render(<SearchInput aria-label="Large search" size={size} variant="ghost" />);
      const input = screen.getByRole('searchbox', { name: 'Large search' });
      const root = input.closest('[data-slot="search-input"]');

      expect(root).toHaveAttribute('data-size', size);
      expect(root).toHaveAttribute('data-variant', 'ghost');
      expect(input).toHaveAttribute('data-size', size);
      expect(input).toHaveAttribute('data-variant', 'ghost');
      expect(input).toHaveClass('k:pl-8');
      view.unmount();
    }
  });

  it('不做清除按钮：v1 里根内只有输入框', () => {
    render(<SearchInput aria-label="Search" defaultValue="dela" />);
    const input = screen.getByRole('searchbox', { name: 'Search' });
    const root = input.closest('[data-slot="search-input"]');

    expect(root).not.toBeNull();
    expect(within(root as HTMLElement).queryByRole('button')).not.toBeInTheDocument();
  });

  it('ref 指向真正的 input', () => {
    let element: HTMLInputElement | null = null;
    render(
      <SearchInput
        aria-label="Search"
        ref={(node) => {
          element = node;
        }}
      />,
    );

    expect(element).toBe(screen.getByRole('searchbox', { name: 'Search' }));
  });
});
