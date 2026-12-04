import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { NumberInput } from './NumberInput';

describe('NumberInput', () => {
  it('renders label, description and a textbox wired together', () => {
    render(
      <NumberInput
        label="Quantity"
        description="Between 1 and 99"
        value={3}
        onChange={() => {}}
      />,
    );
    const input = screen.getByRole('textbox', { name: 'Quantity' });
    expect(input).toHaveValue('3');
    expect(input).toHaveAccessibleDescription('Between 1 and 99');
    expect(screen.getByText('Between 1 and 99')).toHaveAttribute('id', expect.any(String));
    expect(input.tagName).toBe('INPUT');
  });

  it('commits a typed number on Enter', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<NumberInput label="Quantity" value={3} onChange={onChange} />);
    const input = screen.getByRole('textbox', { name: 'Quantity' });
    await user.click(input);
    await user.clear(input);
    await user.type(input, '12');
    await user.keyboard('{Enter}');
    expect(onChange).toHaveBeenCalledWith(12);
  });

  it('commits on blur and clamps to min and max', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<NumberInput label="Count" value={5} min={0} max={10} onChange={onChange} />);
    const input = screen.getByRole('textbox', { name: 'Count' });
    await user.click(input);
    await user.clear(input);
    await user.type(input, '99');
    await user.tab();
    expect(onChange).toHaveBeenCalledWith(10);
  });

  it('keeps rejected text and shows an entry error', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<NumberInput label="Count" value={1} onChange={onChange} />);
    const input = screen.getByRole('textbox', { name: 'Count' });
    await user.click(input);
    await user.clear(input);
    await user.type(input, 'abc');
    await user.keyboard('{Enter}');
    expect(onChange).not.toHaveBeenCalled();
    expect(input).toHaveValue('abc');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a number.');
  });

  it('rejects fractions in integer-only mode', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<NumberInput label="Seats" value={1} isIntegerOnly onChange={onChange} />);
    const input = screen.getByRole('textbox', { name: 'Seats' });
    await user.click(input);
    await user.clear(input);
    await user.type(input, '1.5');
    await user.keyboard('{Enter}');
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a whole number.');
  });

  it('shows the formatted value at rest and the plain number while editing', async () => {
    const user = userEvent.setup();
    render(
      <NumberInput
        label="Progress"
        value={1234.5}
        formatValue={(value) => `${value}%`}
        onChange={() => {}}
      />,
    );
    const input = screen.getByRole('textbox', { name: 'Progress' });
    expect(input).toHaveValue('1234.5%');
    await user.click(input);
    expect(input).toHaveValue('1234.5');
  });

  it('steps with arrow keys, Page keys and the stepper buttons', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <NumberInput
        label="Quantity"
        value={2}
        step={2}
        hasNumberSteppers
        onChange={onChange}
      />,
    );
    const input = screen.getByRole('textbox', { name: 'Quantity' });
    await user.click(input);
    await user.keyboard('{ArrowUp}');
    expect(onChange).toHaveBeenLastCalledWith(4);
    await user.keyboard('{PageDown}');
    expect(onChange).toHaveBeenLastCalledWith(0);
    await user.click(screen.getByRole('button', { name: 'Increment' }));
    expect(onChange).toHaveBeenLastCalledWith(4);
    await user.click(screen.getByRole('button', { name: 'Decrement' }));
    expect(onChange).toHaveBeenLastCalledWith(0);
  });

  it('reports null from the clear button', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<NumberInput label="Age" value={5} hasClear onChange={onChange} />);
    await user.click(screen.getByRole('button', { name: 'Clear value' }));
    expect(onChange).toHaveBeenCalledWith(null);
  });

  it('keeps the input empty after clearing instead of restoring the old value on focus', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [value, setValue] = useState<number | null>(5);
      return <NumberInput label="Age" value={value} hasClear onChange={setValue} />;
    }
    render(<Controlled />);
    const input = screen.getByRole('textbox', { name: 'Age' });
    expect(input).toHaveValue('5');

    await user.click(screen.getByRole('button', { name: 'Clear value' }));

    expect(input).toHaveValue('');
    expect(input).toHaveFocus();
    expect(screen.queryByRole('button', { name: 'Clear value' })).not.toBeInTheDocument();

    await user.tab();
    expect(input).toHaveValue('');
  });

  it('draws the focus ring on the control box instead of inside the input', () => {
    const { container } = render(
      <NumberInput label="Quantity" value={1} onChange={() => {}} />,
    );
    const control = container.querySelector('.kynthos-number-input-control');
    expect(control).toHaveClass('k:focus-within:outline-2', 'k:focus-within:outline-offset-2');
    const input = screen.getByRole('textbox', { name: 'Quantity' });
    expect(input).not.toHaveClass('k:focus-visible:outline-2');
  });

  it('renders units and required state', () => {
    render(<NumberInput label="Weight" value={2} units="kg" isRequired onChange={() => {}} />);
    expect(screen.getByText('kg')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('textbox', { name: 'Weight' })).toHaveAttribute(
      'aria-required',
      'true',
    );
    expect(screen.getByText('*')).toHaveAttribute('aria-hidden', 'true');
  });

  it('reflects status and disabled state', () => {
    render(
      <NumberInput
        label="Discount"
        value={120}
        max={100}
        status={{ type: 'error', message: 'Must be 100 or less.' }}
        onChange={() => {}}
      />,
    );
    expect(screen.getByRole('textbox', { name: 'Discount' })).toHaveAttribute(
      'aria-invalid',
      'true',
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Must be 100 or less.');
    expect(screen.getByText('Must be 100 or less.')).toHaveAttribute('id', expect.any(String));
  });

  it('disables the input and exposes the reason as a title', () => {
    render(
      <NumberInput
        label="License seats"
        value={3}
        isDisabled
        disabledMessage="Seats are managed by an admin"
        onChange={() => {}}
      />,
    );
    expect(screen.getByRole('textbox', { name: 'License seats' })).toBeDisabled();
    expect(screen.getByTitle('Seats are managed by an admin')).toBeInTheDocument();
  });

  it('keeps a read-only value visible and blocks editing', () => {
    render(<NumberInput label="Frozen" value={7} isReadOnly onChange={() => {}} />);
    const input = screen.getByRole('textbox', { name: 'Frozen' });
    expect(input).toHaveAttribute('readonly');
    expect(input).not.toBeDisabled();
  });

  it('sizes the whole field from width', () => {
    const { container } = render(
      <NumberInput label="Wide" value={1} width={240} onChange={() => {}} />,
    );
    expect(container.firstElementChild).toHaveStyle({ width: '240px' });
  });
});
