import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { FileInput } from './FileInput';

function makeFile(name: string, type: string, size = 1024): File {
  const file = new File(['x'], name, { type });
  Object.defineProperty(file, 'size', { value: size });
  return file;
}

function nativeInput(container: HTMLElement): HTMLInputElement {
  const input = container.querySelector<HTMLInputElement>('input[type="file"]');
  if (input == null) throw new Error('native file input not found');
  return input;
}

describe('FileInput', () => {
  it('renders a labelled trigger and a hidden native input', () => {
    const { container } = render(
      <FileInput label="Resume" description="PDF up to 2 MB" value={null} onChange={() => {}} />,
    );
    const trigger = screen.getByRole('button', { name: /^Resume/ });
    expect(trigger).toHaveAccessibleDescription('PDF up to 2 MB');
    expect(trigger).toHaveTextContent('Choose file');
    const input = nativeInput(container);
    expect(input).toHaveAttribute('tabindex', '-1');
    expect(input).toHaveClass('k:hidden');
    expect(input).toHaveAttribute('aria-hidden', 'true');
  });

  it('reports a selected file', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(<FileInput label="Resume" value={null} onChange={onChange} />);
    const file = makeFile('resume.pdf', 'application/pdf');
    await user.upload(nativeInput(container), file);
    expect(onChange).toHaveBeenCalledWith(file);
  });

  it('reports an array in multiple mode and shows the selected names', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container, rerender } = render(
      <FileInput label="Attachments" isMultiple value={null} onChange={onChange} />,
    );
    const files = [makeFile('a.pdf', 'application/pdf'), makeFile('b.pdf', 'application/pdf')];
    await user.upload(nativeInput(container), files);
    expect(onChange).toHaveBeenCalledWith(files);
    rerender(<FileInput label="Attachments" isMultiple value={files} onChange={onChange} />);
    expect(screen.getByRole('button', { name: /^Attachments/ })).toHaveTextContent('a.pdf, b.pdf');
  });

  it('rejects a file outside the accept list', () => {
    const onChange = vi.fn();
    const { container } = render(
      <FileInput label="Contract" accept=".pdf" value={null} onChange={onChange} />,
    );
    fireEvent.change(nativeInput(container), {
      target: { files: [makeFile('notes.txt', 'text/plain')] },
    });
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent(
      '"notes.txt" is not an accepted file type.',
    );
  });

  it('rejects a file over maxSize', () => {
    const onChange = vi.fn();
    const { container } = render(
      <FileInput label="Photo" maxSize={1024} value={null} onChange={onChange} />,
    );
    fireEvent.change(nativeInput(container), {
      target: { files: [makeFile('big.png', 'image/png', 4096)] },
    });
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent('"big.png" is larger than 1 KB.');
  });

  it('caps the selection at maxFiles and reports the limit', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(
      <FileInput label="Docs" isMultiple maxFiles={2} value={null} onChange={onChange} />,
    );
    const files = [
      makeFile('a.pdf', 'application/pdf'),
      makeFile('b.pdf', 'application/pdf'),
      makeFile('c.pdf', 'application/pdf'),
    ];
    await user.upload(nativeInput(container), files);
    expect(onChange).toHaveBeenCalledWith(files.slice(0, 2));
    expect(screen.getByRole('alert')).toHaveTextContent('You can select up to 2 files.');
  });

  it('clears the selection and returns focus to the trigger', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <FileInput
        label="Resume"
        value={makeFile('resume.pdf', 'application/pdf')}
        onChange={onChange}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Remove selected files' }));
    expect(onChange).toHaveBeenCalledWith(null);
    expect(screen.getByRole('button', { name: /^Resume/ })).toHaveFocus();
  });

  it('accepts a dropped file in dropzone mode', () => {
    const onChange = vi.fn();
    const { container } = render(
      <FileInput label="Upload" mode="dropzone" value={null} onChange={onChange} />,
    );
    const control = container.querySelector('[data-slot="file-input-control"]');
    expect(control).not.toBeNull();
    const file = makeFile('report.pdf', 'application/pdf');
    fireEvent.drop(control as Element, { dataTransfer: { files: [file] } });
    expect(onChange).toHaveBeenCalledWith(file);
    expect(screen.getByText('Drag and drop, or click to browse')).toBeInTheDocument();
  });

  it('marks loading with aria-busy and keeps the trigger focusable', () => {
    render(<FileInput label="Upload" value={null} isLoading onChange={() => {}} />);
    const trigger = screen.getByRole('button', { name: /^Upload/ });
    expect(trigger).toHaveAttribute('aria-busy', 'true');
    expect(trigger).not.toBeDisabled();
  });

  it('disables the trigger and exposes the reason', () => {
    render(
      <FileInput
        label="Upload"
        value={null}
        isDisabled
        disabledMessage="Uploads are locked"
        onChange={() => {}}
      />,
    );
    expect(screen.getByRole('button', { name: /^Upload/ })).toBeDisabled();
    expect(screen.getByTitle('Uploads are locked')).toBeInTheDocument();
  });

  it('reflects required and status props', () => {
    render(
      <FileInput
        label="ID"
        value={null}
        isRequired
        status={{ type: 'error', message: 'A file is required.' }}
        onChange={() => {}}
      />,
    );
    const trigger = screen.getByRole('button', { name: /^ID/ });
    // 触发元素是 button，aria-required 不合法（axe aria-allowed-attr）；
    // 必填语义改由 aria-describedby 的隐藏文字传达。
    expect(trigger).not.toHaveAttribute('aria-required');
    expect(trigger).toHaveAccessibleDescription(/Required/);
    expect(trigger).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('A file is required.');
  });

  it('isLoading 是 busy 而非 disabled：aria-busy 配 role=status，控件仍可聚焦', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <FileInput label="Resume" value={null} onChange={() => {}} isLoading />,
    );
    const trigger = screen.getByRole('button', { name: /^Resume/ });
    expect(trigger).toHaveAttribute('aria-busy', 'true');
    expect(trigger).not.toBeDisabled();
    expect(screen.getByRole('status')).toHaveTextContent('Loading');
    expect(document.querySelector('[data-slot="file-input"]')).toHaveAttribute(
      'data-loading',
      'true',
    );
    await user.tab();
    expect(trigger).toHaveFocus();
    // 隐藏的原生 input 不再挂 aria-describedby：它对辅助技术是 aria-hidden。
    expect(nativeInput(container)).not.toHaveAttribute('aria-describedby');
  });

  it('removeLabel 覆盖默认的英文可访问名', () => {
    render(
      <FileInput
        label="Resume"
        value={makeFile('cv.pdf', 'application/pdf')}
        onChange={() => {}}
        removeLabel="Discard the file"
      />,
    );
    expect(screen.getByRole('button', { name: 'Discard the file' })).toBeInTheDocument();
  });
});
