import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CodeBlock } from './CodeBlock';

const clipboard = { writeText: vi.fn() };

afterEach(() => {
  vi.restoreAllMocks();
  clipboard.writeText.mockReset();
  // @ts-expect-error 清理测试注入的 clipboard
  delete navigator.clipboard;
});

function stubClipboard(impl: (text: string) => Promise<void>) {
  clipboard.writeText.mockImplementation(impl);
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: clipboard,
  });
}

describe('CodeBlock', () => {
  it('默认卡片外观、plaintext 不显示语言标签', () => {
    const { container } = render(<CodeBlock code={'const a = 1;\nconst b = 2;'} />);
    const root = container.querySelector('[data-slot="code-block"]');
    expect(root).toHaveAttribute('data-language', 'plaintext');
    expect(root).toHaveAttribute('data-container', 'card');
    expect(root).toHaveClass('kynthos-code-block', 'k:rounded-card', 'k:border');
    expect(container.querySelector('[data-slot="code-block-language"]')).toBeNull();
    expect(container.querySelectorAll('[data-slot="code-block-line"]')).toHaveLength(2);
  });

  it('标题与语言标签出现在头部', () => {
    const { container } = render(
      <CodeBlock code="export const x = 1" language="ts" title="math.ts" />,
    );
    expect(container.querySelector('[data-slot="code-block-header"]')).not.toBeNull();
    expect(container.querySelector('[data-slot="code-block-title"]')).toHaveTextContent('math.ts');
    expect(container.querySelector('[data-slot="code-block-language"]')).toHaveTextContent('ts');
  });

  it('行号从 startLineNumber 起，highlightLines 按同一坐标生效', () => {
    const { container } = render(
      <CodeBlock
        code={'one\ntwo\nthree'}
        hasLineNumbers
        highlightLines={[12]}
        startLineNumber={10}
      />,
    );
    const numbers = Array.from(
      container.querySelectorAll('[data-slot="code-block-linenumber"]'),
    ).map((node) => node.textContent);
    expect(numbers).toEqual(['10', '11', '12']);
    const highlighted = container.querySelector('[data-line="12"]');
    expect(highlighted).toHaveClass('k:bg-accent-tint');
    expect(container.querySelector('[data-line="10"]')).not.toHaveClass('k:bg-accent-tint');
  });

  it('isDiff 按首字符着色并修改语言标签', () => {
    const { container } = render(
      <CodeBlock code={'--- a/f\n+++ b/f\n@@ -1 +1 @@\n-old\n+new'} isDiff language="ts" />,
    );
    const root = container.querySelector('[data-slot="code-block"]');
    expect(root).toHaveAttribute('data-diff', 'true');
    expect(container.querySelector('[data-slot="code-block-language"]')).toHaveTextContent('ts diff');
    const lines = Array.from(container.querySelectorAll('[data-slot="code-block-line"]'));
    expect(lines[3]).toHaveClass('k:bg-danger-tint');
    expect(lines[4]).toHaveClass('k:bg-success-tint');
    expect(lines[2]).toHaveClass('k:bg-accent-tint');
  });

  it('复制按钮写入原文并播报成功', async () => {
    const user = userEvent.setup();
    stubClipboard(() => Promise.resolve());
    const onCopy = vi.fn();
    render(<CodeBlock code={'npm run build\nnpm test'} onCopy={onCopy} />);
    await user.click(screen.getByRole('button', { name: 'Copy code' }));
    expect(clipboard.writeText).toHaveBeenCalledWith('npm run build\nnpm test');
    expect(onCopy).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('status')).toHaveTextContent('Copied value to clipboard.');
    expect(screen.getByRole('button', { name: 'Copied' })).toBeInTheDocument();
  });

  it('复制失败回调并播报失败', async () => {
    const user = userEvent.setup();
    const error = new Error('denied');
    stubClipboard(() => Promise.reject(error));
    const onCopyError = vi.fn();
    render(<CodeBlock code="x" onCopyError={onCopyError} />);
    await user.click(screen.getByRole('button', { name: 'Copy code' }));
    expect(onCopyError).toHaveBeenCalledWith(error);
    expect(screen.getByRole('status')).toHaveTextContent('Failed to copy value to clipboard.');
    expect(screen.getByRole('button', { name: 'Failed to copy value to clipboard' })).toBeInTheDocument();
  });

  it('关闭复制且无标题/语言时不渲染头部', () => {
    const { container } = render(<CodeBlock code="plain" hasCopyButton={false} />);
    expect(container.querySelector('[data-slot="code-block-header"]')).toBeNull();
  });

  it('isWrapped、maxHeight 与 section 外观生效', () => {
    const { container } = render(
      <CodeBlock
        code={'a very long line'}
        container="section"
        isWrapped
        maxHeight={120}
        size="sm"
      />,
    );
    const pre = container.querySelector<HTMLElement>('[data-slot="code-block-pre"]');
    expect(pre).toHaveClass('k:whitespace-pre-wrap', 'k:break-words', 'k:bg-transparent');
    expect(pre?.style.maxHeight).toBe('120px');
    expect(container.querySelector('[data-slot="code-block"]')).toHaveAttribute(
      'data-container',
      'section',
    );
    expect(pre?.className).toContain('k:text-xs');
  });
});
