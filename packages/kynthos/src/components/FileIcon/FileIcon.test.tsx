import { render } from '@testing-library/react';
import type * as React from 'react';
import { describe, expect, it } from 'vitest';
import { FileIcon } from './FileIcon';

function renderIcon(
  path: string,
  props: Omit<React.ComponentProps<typeof FileIcon>, 'path'> = {},
) {
  // 同一个用例里可能连续渲染多个图标；查询限定在本次 render 的 container 内，
  // 避免 screen 在 document 里同时命中多个 data-testid。
  const { container } = render(<FileIcon path={path} data-testid="icon" {...props} />);
  const icon = container.querySelector('[data-testid="icon"]');
  if (!(icon instanceof SVGElement)) throw new Error('FileIcon did not render an svg');
  return icon;
}

describe('FileIcon', () => {
  it('默认渲染 14px 装饰图标，带稳定类名、data-slot 与 data-file-kind', () => {
    const icon = renderIcon('README.md');

    expect(icon.tagName.toLowerCase()).toBe('svg');
    expect(icon).toHaveClass('kynthos-file-icon', 'k:size-3.5', 'k:shrink-0', 'k:text-ink-3');
    expect(icon).toHaveAttribute('data-slot', 'file-icon');
    expect(icon).toHaveAttribute('data-file-kind', 'text');
    expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect(icon).toHaveClass('lucide-file-text');
    expect(icon).not.toHaveAttribute('tabindex');
  });

  it.each(['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'])(
    '图片扩展名 %s 选择 FileImage',
    (extension) => {
      const icon = renderIcon(`assets/preview.${extension}`);

      expect(icon).toHaveAttribute('data-file-kind', 'image');
      expect(icon).toHaveClass('lucide-file-image');
    },
  );

  it.each([
    'ts',
    'tsx',
    'js',
    'jsx',
    'mjs',
    'cjs',
    'py',
    'ipynb',
    'c',
    'h',
    'cpp',
    'java',
    'cs',
    'go',
    'rs',
    'rb',
    'php',
    'swift',
    'kt',
    'sh',
    'bat',
    'ps1',
    'sql',
    'html',
    'css',
    'scss',
    'vue',
    'svelte',
    'json',
    'jsonc',
    'yml',
    'yaml',
    'toml',
    'xml',
  ])('代码与配置扩展名 %s 选择 FileCode2', (extension) => {
    const icon = renderIcon(`src/module.${extension}`);

    expect(icon).toHaveAttribute('data-file-kind', 'code');
    expect(icon).toHaveClass('lucide-file-code-2');
  });

  it('扩展名大小写不敏感', () => {
    expect(renderIcon('screenshot.PNG')).toHaveAttribute('data-file-kind', 'image');
    expect(renderIcon('main.TS')).toHaveAttribute('data-file-kind', 'code');
    expect(renderIcon('settings.JSON')).toHaveAttribute('data-file-kind', 'code');
  });

  it('只看最后一段：Windows 反斜杠路径与带点目录都正确', () => {
    expect(renderIcon('C:\\Users\\changyo\\Desktop\\preview.png')).toHaveAttribute(
      'data-file-kind',
      'image',
    );
    expect(renderIcon('src\\ui\\button.ts')).toHaveAttribute('data-file-kind', 'code');
    expect(renderIcon('my.folder/README')).toHaveAttribute('data-file-kind', 'text');
    expect(renderIcon('folder.d/main.rs')).toHaveAttribute('data-file-kind', 'code');
  });

  it('dotfile 不算扩展名，但 dotfile 带扩展名时按扩展名判断', () => {
    const dotfile = renderIcon('.gitignore');
    expect(dotfile).toHaveAttribute('data-file-kind', 'text');
    expect(dotfile).toHaveClass('lucide-file-text');

    expect(renderIcon('config/.env')).toHaveAttribute('data-file-kind', 'text');
    expect(renderIcon('.eslintrc.json')).toHaveAttribute('data-file-kind', 'code');
  });

  it('无扩展名、未知扩展名、末尾点号、空路径与目录路径都退回 FileText', () => {
    for (const path of ['Makefile', 'src/LICENSE', 'report.pdf', 'notes.', '', 'src/ui/']) {
      const icon = renderIcon(path);
      expect(icon).toHaveAttribute('data-file-kind', 'text');
      expect(icon).toHaveClass('lucide-file-text');
    }
  });

  it('className 用 tailwind-merge 覆盖默认尺寸与颜色', () => {
    const icon = renderIcon('main.ts', { className: 'k:size-4 k:text-ink-2' });

    expect(icon).toHaveClass('kynthos-file-icon', 'k:size-4', 'k:text-ink-2');
    expect(icon).not.toHaveClass('k:size-3.5');
    expect(icon).not.toHaveClass('k:text-ink-3');
  });

  it('其余 svg 属性透传，aria-hidden 可被显式覆盖', () => {
    const icon = renderIcon('screenshot.png', {
      strokeWidth: 1.5,
      'aria-hidden': false,
      role: 'img',
      'aria-label': 'Screenshot',
    });

    expect(icon).toHaveAttribute('stroke-width', '1.5');
    expect(icon).toHaveAttribute('aria-hidden', 'false');
    expect(icon).toHaveAttribute('role', 'img');
    expect(icon).toHaveAttribute('aria-label', 'Screenshot');
    expect(icon).toHaveAttribute('data-testid', 'icon');
  });
});
