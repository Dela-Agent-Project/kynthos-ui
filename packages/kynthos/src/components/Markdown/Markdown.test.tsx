import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Markdown } from './Markdown';

const documentSource = [
  '# Design notes',
  '',
  'A **bold** claim and *emphasized* words with `inline code` and a [link](https://example.com).',
  '',
  '## Lists',
  '',
  '- First item',
  '- Second item with snake_case',
  '',
  '1. One',
  '2. Two',
  '',
  '### Code',
  '',
  '```ts',
  'const value = 1;',
  '```',
  '',
  '> A quote',
  '> on two lines',
  '',
  '---',
  '',
  '| Name | Score |',
  '| :--- | ---: |',
  '| Ada | 10 |',
].join('\n');

describe('Markdown', () => {
  it('渲染标题、段落、行内标记、链接与列表', () => {
    const { container } = render(<Markdown>{documentSource}</Markdown>);

    const headings = screen.getAllByRole('heading');
    expect(headings).toHaveLength(3);
    expect(screen.getByRole('heading', { level: 1, name: 'Design notes' })).toHaveAttribute(
      'id',
      'md-design-notes',
    );
    expect(screen.getByRole('heading', { level: 2, name: 'Lists' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Code' })).toBeInTheDocument();

    expect(screen.getByText('bold').tagName).toBe('STRONG');
    expect(screen.getByText('emphasized').tagName).toBe('EM');
    expect(screen.getByText('inline code').tagName).toBe('CODE');

    const link = screen.getByRole('link', { name: 'link' });
    expect(link).toHaveAttribute('href', 'https://example.com');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');

    expect(screen.getByText('First item').closest('li')).not.toBeNull();
    expect(screen.getByText('Second item with snake_case')).toHaveTextContent(
      'Second item with snake_case',
    );
    expect(container.querySelector('ul')).not.toBeNull();
    expect(container.querySelector('ol')).not.toBeNull();
  });

  it('h4–h6 保留层级字号与字重，不退化为正文', () => {
    render(
      <Markdown>
        {['#### Four', '', '##### Five', '', '###### Six'].join('\n')}
      </Markdown>,
    );
    const h4 = screen.getByRole('heading', { level: 4, name: 'Four' });
    const h5 = screen.getByRole('heading', { level: 5, name: 'Five' });
    const h6 = screen.getByRole('heading', { level: 6, name: 'Six' });
    expect(h4).toHaveClass('k:text-base', 'k:font-semibold');
    expect(h5).toHaveClass('k:text-base', 'k:font-medium');
    expect(h6).toHaveClass('k:text-sm', 'k:font-semibold');
    expect(h4).toHaveAttribute('data-heading-level', '4');
    expect(h5).toHaveAttribute('data-heading-level', '5');
    expect(h6).toHaveAttribute('data-heading-level', '6');
  });

  it('渲染围栏代码块并保留语言标记', () => {
    const { container } = render(
      <Markdown>{['```ts', 'const value = 1;', '```'].join('\n')}</Markdown>,
    );
    const code = container.querySelector('pre code');
    expect(code).toHaveTextContent('const value = 1;');
    expect(code).toHaveAttribute('data-language', 'ts');
  });

  it('渲染引用、分隔线与表格', () => {
    const { container } = render(
      <Markdown>
        {['> A quote', '> on two lines', '', '---', '', '| Name | Score |', '| :--- | ---: |', '| Ada | 10 |'].join(
          '\n',
        )}
      </Markdown>,
    );
    expect(container.querySelector('blockquote')).toHaveTextContent('A quote on two lines');
    expect(container.querySelector('hr')).not.toBeNull();

    expect(screen.getByRole('table')).toBeInTheDocument();
    const headers = screen.getAllByRole('columnheader');
    expect(headers.map((header) => header.textContent)).toEqual(['Name', 'Score']);
    expect(headers[0]).toHaveClass('k:text-left');
    expect(headers[1]).toHaveClass('k:text-right');
    expect(screen.getByRole('cell', { name: 'Ada' })).toBeInTheDocument();
  });

  it('HTML 标签只作为文本输出，不生成元素', () => {
    const { container } = render(
      <Markdown>{['<script>alert("x")</script>', '', '<div onclick="x">hi</div>'].join('\n')}</Markdown>,
    );
    expect(container.querySelector('script')).toBeNull();
    expect(container.querySelector('[onclick]')).toBeNull();
    expect(container.textContent).toContain('<script>alert("x")</script>');
    expect(container.textContent).toContain('<div onclick="x">hi</div>');
  });

  it('拒绝 javascript/data/未知协议与协议相对地址', () => {
    const { container } = render(
      <Markdown>
        {[
          '[a](javascript:alert(1))',
          '[b](data:text/html,hi)',
          '[c](//evil.test)',
          '[d](ftp://example.test/a)',
        ].join(' ')}
      </Markdown>,
    );
    expect(container.querySelectorAll('a')).toHaveLength(0);
    expect(container.textContent).toContain('javascript:alert(1)');
    expect(container.textContent).toContain('data:text/html,hi');
  });

  it('安全链接保留 href，onLinkClick 返回 false 时阻止导航', () => {
    const onLinkClick = vi.fn(() => false);
    render(
      <Markdown onLinkClick={onLinkClick}>
        {[
          '[HTTPS](https://example.com/a)',
          '[Mail](mailto:a@b.test)',
          '[Hash](#section)',
          '[Path](/docs)',
        ].join(' ')}
      </Markdown>,
    );

    expect(screen.getByRole('link', { name: 'HTTPS' })).toHaveAttribute(
      'href',
      'https://example.com/a',
    );
    expect(screen.getByRole('link', { name: 'Mail' })).toHaveAttribute('href', 'mailto:a@b.test');
    expect(screen.getByRole('link', { name: 'Hash' })).toHaveAttribute('href', '#section');
    expect(screen.getByRole('link', { name: 'Path' })).toHaveAttribute('href', '/docs');

    const link = screen.getByRole('link', { name: 'HTTPS' });
    const event = new MouseEvent('click', { bubbles: true, cancelable: true });
    link.dispatchEvent(event);
    expect(onLinkClick).toHaveBeenCalledWith('https://example.com/a', expect.anything());
    expect(event.defaultPrevented).toBe(true);
  });

  it('headingLevelStart 平移标题级别并在 h6 处钳制', () => {
    const { container: shifted } = render(
      <Markdown headingLevelStart={3}>{['# Top', '## Second', '### Third'].join('\n')}</Markdown>,
    );
    expect(shifted.querySelector('h3')).toHaveTextContent('Top');
    expect(shifted.querySelector('h4')).toHaveTextContent('Second');
    expect(shifted.querySelector('h5')).toHaveTextContent('Third');

    const { container: clamped } = render(
      <Markdown headingLevelStart={6}>{['# Top', '### Third'].join('\n')}</Markdown>,
    );
    expect(clamped.querySelectorAll('h6')).toHaveLength(2);
  });

  it('重复标题生成唯一 id', () => {
    const { container } = render(
      <Markdown>{['# Same', '', '## Same'].join('\n')}</Markdown>,
    );
    const ids = Array.from(container.querySelectorAll('h1, h2')).map((node) => node.id);
    expect(ids).toEqual(['md-same', 'md-same-2']);
  });

  it('contentWidth/contentAlign/density/className 生效', () => {
    const { container } = render(
      <Markdown className="article" contentAlign="center" contentWidth={480} density="compact">
        Body
      </Markdown>,
    );
    const content = container.querySelector('[data-slot="markdown-content"]') as HTMLElement;
    expect(content.style.maxWidth).toBe('480px');
    expect(content).toHaveClass('k:mx-auto');
    expect(container.querySelector('[data-slot="markdown"]')).toHaveClass('kynthos-markdown', 'article');
    expect(screen.getByText('Body')).toHaveClass('k:my-2');
  });

  it('默认正文宽度 680px 且靠起始边对齐', () => {
    const { container } = render(<Markdown>Body</Markdown>);
    const content = container.querySelector('[data-slot="markdown-content"]') as HTMLElement;
    expect(content.style.maxWidth).toBe('680px');
    expect(content).not.toHaveClass('k:mx-auto');
    expect(screen.getByText('Body')).toHaveClass('k:my-3');
  });

  it('反斜杠转义与不支持的图片语法保持原文', () => {
    const { container } = render(
      <Markdown>
        {'\\*literal\\* and snake_case and ![alt](https://example.com/a.png)'}
      </Markdown>,
    );
    expect(container.querySelector('em')).toBeNull();
    expect(container.querySelector('img')).toBeNull();
    expect(container.textContent).toContain('*literal*');
    expect(container.textContent).toContain('snake_case');
    expect(container.textContent).toContain('![alt](https://example.com/a.png)');
  });

  it('有序列表起始值、嵌套列表与松散列表项合并到一个列表', () => {
    const { container } = render(
      <Markdown>
        {[
          '3. Third',
          '4. Fourth',
          '',
          '- Parent',
          '  - Child',
          '',
          '- Loose one',
          '',
          '- Loose two',
        ].join('\n')}
      </Markdown>,
    );

    const ordered = container.querySelector('ol');
    expect(ordered).toHaveAttribute('start', '3');
    expect(ordered?.querySelectorAll(':scope > li')).toHaveLength(2);

    const topLevelLists = container.querySelectorAll('[data-slot="markdown"] > div > ul');
    expect(topLevelLists).toHaveLength(1);
    expect(topLevelLists[0]?.querySelectorAll(':scope > li')).toHaveLength(3);
    expect(topLevelLists[0]?.querySelector('ul')).not.toBeNull();
  });

  it('根元素把排版与密度 prop 反射成 data-*', () => {
    const { container, rerender } = render(<Markdown># Title</Markdown>);
    const root = container.querySelector('[data-slot="markdown"]') as HTMLElement;
    expect(root).toHaveAttribute('data-density', 'default');
    expect(root).toHaveAttribute('data-content-align', 'start');
    expect(root).toHaveAttribute('data-content-width', '680');
    expect(root).toHaveAttribute('data-heading-level-start', '1');

    rerender(
      <Markdown contentAlign="center" contentWidth="42rem" density="compact" headingLevelStart={3}>
        # Title
      </Markdown>,
    );
    const updated = container.querySelector('[data-slot="markdown"]') as HTMLElement;
    expect(updated).toHaveAttribute('data-density', 'compact');
    expect(updated).toHaveAttribute('data-content-align', 'center');
    expect(updated).toHaveAttribute('data-content-width', '42rem');
    expect(updated).toHaveAttribute('data-heading-level-start', '3');
  });
});
