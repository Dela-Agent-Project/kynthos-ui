import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';
import { DOCS_VERSION } from '@/docs/version';

describe('站点外壳', () => {
  it('渲染导航与首屏标题', async () => {
    render(<App />);
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument();
    // 路由现在是 lazy + Suspense，首屏页面要等 chunk 加载完才出现。
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Kynthos');
    expect(await screen.findByText('A design system for React.')).toBeInTheDocument();
    expect(
      await screen.findByRole('button', { name: 'Copy install command' }),
    ).toBeInTheDocument();
  });

  it('页脚显示文档版本与导航链接', async () => {
    render(<App />);
    const footer = screen.getByRole('contentinfo');
    expect(within(footer).getByText(`Docs v${DOCS_VERSION}`)).toBeInTheDocument();
    expect(within(footer).getByRole('link', { name: 'Changelog' })).toBeInTheDocument();
    expect(within(footer).getByRole('link', { name: 'Repository' })).toBeInTheDocument();
    expect(within(footer).getByRole('link', { name: 'MIT license' })).toBeInTheDocument();
    expect(within(footer).getByRole('link', { name: 'npm' })).toBeInTheDocument();
    expect(within(footer).queryByRole('combobox')).not.toBeInTheDocument();
    // 等首屏 chunk 落地，避免未处理的 Suspense 更新泄漏到下一个用例。
    await screen.findByRole('heading', { level: 1 });
  });
});
