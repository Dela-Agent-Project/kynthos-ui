import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { List, ListItem } from './List';

describe('List', () => {
  it('渲染 ul，header 通过 aria-labelledby 命名列表', () => {
    render(
      <List header="Files">
        <ListItem label="A.txt" />
        <ListItem label="B.txt" />
      </List>,
    );

    const list = screen.getByRole('list');
    expect(list.tagName).toBe('UL');
    expect(list).toHaveAttribute('aria-labelledby');
    expect(document.getElementById(list.getAttribute('aria-labelledby') ?? '')).toHaveTextContent(
      'Files',
    );
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });

  it('listStyle="decimal" 渲染 ol 并支持 start，序号由 aria-hidden marker 提供', () => {
    render(
      <List listStyle="decimal" start={4}>
        <ListItem label="Step four" />
        <ListItem label="Step five" />
      </List>,
    );
    const list = screen.getByRole('list');
    expect(list.tagName).toBe('OL');
    expect(list).toHaveAttribute('start', '4');
    expect(list).toHaveAttribute('data-list-style', 'decimal');
    expect(list).toHaveClass('k:list-none');

    const markers = list.querySelectorAll('[data-slot="item-marker"]');
    expect(markers).toHaveLength(2);
    expect(markers[0]).toHaveTextContent('4.');
    expect(markers[1]).toHaveTextContent('5.');
    expect(markers[0]).toHaveAttribute('aria-hidden', 'true');
    expect(markers[0]).toHaveClass('k:text-ink-3');
  });

  it('circle 与 disc 渲染对应的自定义符号', () => {
    const { rerender } = render(
      <List listStyle="circle">
        <ListItem label="One" />
      </List>,
    );
    expect(screen.getByRole('list')).toHaveAttribute('data-list-style', 'circle');
    expect(document.querySelector('[data-slot="item-marker"]')).toHaveTextContent('◦');

    rerender(
      <List listStyle="disc">
        <ListItem label="One" />
      </List>,
    );
    expect(screen.getByRole('list')).toHaveAttribute('data-list-style', 'disc');
    expect(document.querySelector('[data-slot="item-marker"]')).toHaveTextContent('•');
  });

  it('listStyle="none" 不生成 marker，显式 marker 优先于自动符号', () => {
    const { rerender } = render(
      <List>
        <ListItem label="No marker" />
      </List>,
    );
    expect(document.querySelector('[data-slot="item-marker"]')).toBeNull();

    rerender(
      <List listStyle="decimal">
        <ListItem label="Custom" marker="A" />
        <ListItem label="Automatic" />
      </List>,
    );
    const markers = document.querySelectorAll('[data-slot="item-marker"]');
    expect(markers[0]).toHaveTextContent('A');
    expect(markers[1]).toHaveTextContent('2.');
  });

  it('density 下发给 ListItem，单项可覆盖', () => {
    render(
      <List density="compact">
        <ListItem label="Inherited" />
        <ListItem density="spacious" label="Override" />
      </List>,
    );

    const items = document.querySelectorAll('[data-slot="item"]');
    expect(items[0]).toHaveAttribute('data-density', 'compact');
    expect(items[1]).toHaveAttribute('data-density', 'spacious');
  });

  it('hasDividers 与 label 命名在无 header 时生效', () => {
    render(
      <List hasDividers label="Notifications">
        <ListItem label="One" />
      </List>,
    );
    const list = screen.getByRole('list', { name: 'Notifications' });
    expect(list).toHaveClass('k:divide-y');
    expect(list).toHaveAttribute('data-slot', 'list');
  });

  it('行交互沿用 Item：链接与按钮语义', () => {
    render(
      <List>
        <ListItem href="/a" label="Link row" />
        <ListItem label="Button row" onClick={() => {}} />
      </List>,
    );
    expect(screen.getByRole('link', { name: 'Link row' })).toHaveAttribute('href', '/a');
    expect(screen.getByRole('button', { name: 'Button row' })).toBeInTheDocument();
  });
});
