import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Thumbnail } from './Thumbnail';

const imageSrc = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';

describe('Thumbnail', () => {
  it('有 alt 时图片使用替代文本，label 作为 title', () => {
    render(<Thumbnail alt="A red bicycle" label="bicycle.jpg" src={imageSrc} />);
    const image = screen.getByRole('img', { name: 'A red bicycle' });
    expect(image).toHaveAttribute('alt', 'A red bicycle');
    expect(image).not.toHaveAttribute('aria-hidden');
    expect(screen.getByTitle('bicycle.jpg')).toBeInTheDocument();
  });

  it('省略 alt 时图片显式装饰：alt=""、presentation、aria-hidden', () => {
    render(<Thumbnail src={imageSrc} />);
    const image = document.querySelector('[data-slot="thumbnail-image"]');
    expect(image).toHaveAttribute('alt', '');
    expect(image).toHaveAttribute('role', 'presentation');
    expect(image).toHaveAttribute('aria-hidden', 'true');
  });

  it('无 src 时显示装饰性占位图标', () => {
    render(<Thumbnail label="draft.png" />);
    const placeholder = document.querySelector('[data-slot="thumbnail-placeholder"]');
    expect(placeholder).not.toBeNull();
    expect(placeholder).toHaveAttribute('aria-hidden', 'true');
  });

  it('onClick 渲染命名按钮覆盖层并报告点击', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Thumbnail alt="A red bicycle" label="bicycle.jpg" onClick={onClick} src={imageSrc} />);
    const button = screen.getByRole('button', { name: 'bicycle.jpg' });
    expect(button).toHaveAttribute('data-slot', 'thumbnail-interactive');
    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('isDisabled 阻止点击与移除，并写 aria-disabled', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const onRemove = vi.fn();
    render(
      <Thumbnail
        alt="A red bicycle"
        isDisabled
        label="bicycle.jpg"
        onClick={onClick}
        onRemove={onRemove}
        src={imageSrc}
      />,
    );
    const button = screen.getByRole('button', { name: 'bicycle.jpg' });
    expect(button).toHaveAttribute('aria-disabled', 'true');
    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Remove bicycle.jpg' })).toBeDisabled();

    const root = document.querySelector('[data-slot="thumbnail"]') as HTMLElement;
    expect(root).toHaveAttribute('data-disabled', 'true');
    expect(root).toHaveClass('k:opacity-50', 'k:cursor-not-allowed');
  });

  it('根元素 isolate 自成层叠上下文，覆盖层不逃到页面之上', () => {
    render(<Thumbnail label="bicycle.jpg" onRemove={() => {}} src={imageSrc} />);
    const root = document.querySelector('[data-slot="thumbnail"]') as HTMLElement;
    expect(root).toHaveClass('k:isolate');

    const remove = screen.getByRole('button', { name: 'Remove bicycle.jpg' });
    expect(remove).toHaveClass('k:z-overlay');
  });

  it('移除按钮名字来自 label，hover 模式默认隐藏', async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    render(<Thumbnail label="bicycle.jpg" onRemove={onRemove} src={imageSrc} />);
    const remove = screen.getByRole('button', { name: 'Remove bicycle.jpg' });
    expect(remove).toHaveClass('k:opacity-0', 'k:group-hover:opacity-100');
    await user.click(remove);
    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it('showRemoveOn=always 不移除时始终可见', () => {
    render(<Thumbnail label="bicycle.jpg" onRemove={() => {}} showRemoveOn="always" src={imageSrc} />);
    expect(screen.getByRole('button', { name: 'Remove bicycle.jpg' })).not.toHaveClass('k:opacity-0');
  });

  it('isLoading 无 src 显示骨架，有 src 显示状态层文案', () => {
    const { rerender } = render(<Thumbnail isLoading label="draft.png" />);
    expect(document.querySelector('[data-slot="skeleton"]')).not.toBeNull();
    expect(screen.getByText('Loading draft.png')).toBeInTheDocument();

    rerender(<Thumbnail isLoading label="photo.jpg" src={imageSrc} />);
    expect(document.querySelector('[data-slot="skeleton"]')).toBeNull();
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('size 数字按像素、字符串原样写进 style', () => {
    const { rerender } = render(<Thumbnail data-testid="thumb" size={96} />);
    expect(screen.getByTestId('thumb')).toHaveStyle({ height: '96px', width: '96px' });

    rerender(<Thumbnail data-testid="thumb" size="5rem" />);
    expect(screen.getByTestId('thumb')).toHaveStyle({ height: '80px', width: '80px' });
  });
});
