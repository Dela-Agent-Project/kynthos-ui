import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Layout, LayoutContent, LayoutFooter, LayoutHeader, LayoutPanel } from './Layout';

describe('Layout', () => {
  it('按 header/start/content/end/footer 顺序渲染五个槽', () => {
    const { container } = render(
      <Layout
        content={<span>Main</span>}
        end={<span>End</span>}
        footer={<span>Footer</span>}
        header={<span>Header</span>}
        start={<span>Start</span>}
      />,
    );
    const slots = Array.from(container.querySelectorAll('[data-slot^="layout-"]')).map((node) =>
      node.getAttribute('data-slot'),
    );
    expect(slots).toEqual([
      'layout-header',
      'layout-start',
      'layout-content',
      'layout-end',
      'layout-footer',
    ]);
    expect(screen.getByText('Main')).toBeInTheDocument();
  });

  it('content 是 children 的别名，content 优先', () => {
    render(
      <Layout content={<span>Content prop</span>}>
        <span>Children</span>
      </Layout>,
    );
    expect(screen.getByText('Content prop')).toBeInTheDocument();
    expect(screen.queryByText('Children')).toBeNull();
  });

  it('省略的槽不渲染空容器', () => {
    const { container } = render(<Layout content="Body" />);
    expect(container.querySelector('[data-slot="layout-header"]')).toBeNull();
    expect(container.querySelector('[data-slot="layout-start"]')).toBeNull();
    expect(container.querySelector('[data-slot="layout-end"]')).toBeNull();
    expect(container.querySelector('[data-slot="layout-footer"]')).toBeNull();
    expect(container.querySelector('[data-slot="layout-content"]')).not.toBeNull();
  });

  it('defaultHasDividers 在槽之间画线', () => {
    const { container } = render(
      <Layout defaultHasDividers end="End" footer="Footer" header="Header" start="Start">
        Body
      </Layout>,
    );
    expect(container.querySelector('[data-slot="layout-header"]')).toHaveClass('k:border-b');
    expect(container.querySelector('[data-slot="layout-start"]')).toHaveClass('k:border-e');
    expect(container.querySelector('[data-slot="layout-end"]')).toHaveClass('k:border-s');
    expect(container.querySelector('[data-slot="layout-footer"]')).toHaveClass('k:border-t');
  });

  it('height 与 padding 控制根布局和内容内边距', () => {
    const { container: fill } = render(<Layout height="fill">Body</Layout>);
    expect(fill.querySelector('[data-slot="layout"]')).toHaveClass('k:h-full', 'k:min-h-0');
    expect(fill.querySelector('[data-slot="layout"]')).toHaveAttribute('data-height', 'fill');

    const { container: auto } = render(
      <Layout height="auto" padding={6}>
        Body
      </Layout>,
    );
    expect(auto.querySelector('[data-slot="layout"]')).not.toHaveClass('k:h-full');
    expect(auto.querySelector('[data-slot="layout-content"]')).toHaveClass('k:p-6');
  });

  it('contentWidth 数字按像素并居中', () => {
    const { container } = render(<Layout contentWidth={960}>Body</Layout>);
    const inner = container.querySelector('[data-slot="layout-content"] > div') as HTMLElement;
    expect(inner.style.maxWidth).toBe('960px');
    expect(inner).toHaveClass('k:w-full', 'k:mx-auto');
  });

  it('子组件保留各自的 data-slot 与 className', () => {
    const { container } = render(
      <Layout height="auto">
        <LayoutHeader className="head">Header</LayoutHeader>
        <LayoutContent className="body">Content</LayoutContent>
        <LayoutFooter className="foot">Footer</LayoutFooter>
        <LayoutPanel className="panel">Panel</LayoutPanel>
      </Layout>,
    );
    expect(container.querySelector('[data-slot="layout-header"]')).toHaveClass('head');
    expect(container.querySelector('.body')).toHaveAttribute('data-slot', 'layout-content');
    expect(container.querySelector('.body')).toHaveClass('body');
    expect(container.querySelector('[data-slot="layout-footer"]')).toHaveClass('foot');
    expect(container.querySelector('[data-slot="layout-panel"]')).toHaveClass('panel');
  });
});
