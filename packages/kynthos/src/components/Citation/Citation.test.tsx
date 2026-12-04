import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Citation } from './Citation';

describe('Citation', () => {
  it('label 变体渲染来源标题芯片与外链属性', () => {
    const { container } = render(
      <Citation number={1} source={{ title: 'Astryx Design', url: 'https://example.com' }} />,
    );
    const root = container.querySelector('[data-slot="citation"]');
    expect(root).toHaveAttribute('data-variant', 'label');
    // 稳定类名在根元素上，而不是被内层链接占用。
    expect(root).toHaveClass('kynthos-citation');
    const link = screen.getByRole('link', { name: 'Astryx Design' });
    expect(link).toHaveAttribute('href', 'https://example.com');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noreferrer noopener');
    expect(link).not.toHaveClass('kynthos-citation');
    // chip 的行高必须压在正文行盒内，不能把 24px 行高撑成 30px。
    expect(link).toHaveClass('k:align-middle', 'k:text-xs/none');
  });

  it('className 落在根元素上', () => {
    const { container } = render(
      <Citation className="k:ms-1" number={1} source={{ title: 'Note', url: '/n' }} />,
    );
    const root = container.querySelector('[data-slot="citation"]');
    expect(root).toHaveClass('kynthos-citation', 'k:ms-1');
    expect(screen.getByRole('link', { name: 'Note' })).not.toHaveClass('k:ms-1');
  });

  it('number 变体用上标序号并用标题作为可访问名', () => {
    const { container } = render(
      <Citation number={3} source={{ title: 'Course notes', url: '/notes' }} variant="number" />,
    );
    const link = screen.getByRole('link', { name: 'Course notes, citation 3' });
    expect(link).toHaveTextContent('3');
    expect(link).not.toHaveAttribute('target');
    expect(container.querySelector('[data-slot="citation"] sup')).not.toBeNull();
  });

  it('不安全的协议退化为不可点击的文本', async () => {
    const user = userEvent.setup();
    render(<Citation number={2} source={{ title: 'Bad source', url: 'javascript:alert(1)' }} />);
    expect(screen.queryByRole('link')).toBeNull();
    const text = screen.getByTitle('Bad source');
    expect(text).toHaveTextContent('Bad source');
    await user.click(text);
  });

  it('接受相对地址，拒绝 data/file 协议', () => {
    const { container: relative } = render(
      <Citation number={1} source={{ title: 'Relative', url: './chapter-2' }} />,
    );
    expect(relative.querySelector('a')).toHaveAttribute('href', './chapter-2');

    const { container: data } = render(
      <Citation number={1} source={{ title: 'Data', url: 'data:text/html,hello' }} />,
    );
    expect(data.querySelector('a')).toBeNull();
  });

  it('favicon 与自定义图标都是装饰，标题仍可访问', () => {
    const { container } = render(
      <Citation
        number={1}
        source={{ icon: <svg data-testid="icon" />, src: 'https://example.com/favicon.ico', title: 'Icon source', url: 'https://example.com' }}
      />,
    );
    expect(container.querySelector('[data-testid="icon"]')).not.toBeNull();
    expect(container.querySelector('img')).toBeNull();
    expect(screen.getByRole('link', { name: 'Icon source' })).toBeInTheDocument();
  });

  it('缺少 url 时仍是可见文本', () => {
    const { container } = render(<Citation number={4} source={{ title: 'Untitled note' }} />);
    expect(container.querySelector('a')).toBeNull();
    expect(container.querySelector('[data-slot="citation"]')).toHaveTextContent('Untitled note');
  });
});
