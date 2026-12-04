import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { MetadataList, MetadataListItem } from './MetadataList';

describe('MetadataList', () => {
  it('渲染 dl/dt/dd 语义与单列标签布局', () => {
    render(
      <MetadataList title="Order">
        <MetadataListItem label="Customer">Ada Lovelace</MetadataListItem>
        <MetadataListItem label="Total">$128.00</MetadataListItem>
      </MetadataList>,
    );

    expect(document.querySelector('dl')).toHaveAttribute('data-columns', 'single');
    expect(screen.getByText('Order')).toBeInTheDocument();
    const terms = document.querySelectorAll('dt');
    const definitions = document.querySelectorAll('dd');
    expect(terms).toHaveLength(2);
    expect(definitions).toHaveLength(2);
    expect(terms[0]).toHaveClass('k:w-28');
    expect(definitions[1]).toHaveTextContent('$128.00');
  });

  it('多列时标签默认在上，列数写进 grid-template-columns', () => {
    render(
      <MetadataList columns="multi">
        <MetadataListItem label="A">1</MetadataListItem>
        <MetadataListItem label="B">2</MetadataListItem>
      </MetadataList>,
    );
    const list = document.querySelector('dl');
    expect(list).toHaveAttribute('data-label-position', 'top');
    expect(list?.style.gridTemplateColumns).toBe('repeat(2, minmax(0, 1fr))');
  });

  it('数字列数、标签宽度与 start 位置覆盖默认值', () => {
    render(
      <MetadataList columns={3} label={{ position: 'start', width: 96 }}>
        <MetadataListItem label="A">1</MetadataListItem>
      </MetadataList>,
    );
    const list = document.querySelector('dl');
    expect(list?.style.gridTemplateColumns).toBe('repeat(3, minmax(0, 1fr))');
    const term = document.querySelector('dt');
    expect(term?.style.width).toBe('96px');
    expect(term).not.toHaveClass('k:w-28');
  });

  it('maxNumOfItems 折叠并提供 aria-expanded 与 aria-controls', async () => {
    const user = userEvent.setup();
    render(
      <MetadataList maxNumOfItems={2}>
        <MetadataListItem label="One">1</MetadataListItem>
        <MetadataListItem label="Two">2</MetadataListItem>
        <MetadataListItem label="Three">3</MetadataListItem>
      </MetadataList>,
    );

    expect(document.querySelectorAll('dt')).toHaveLength(2);
    const toggle = screen.getByRole('button', { name: 'Show all 3' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    const controls = toggle.getAttribute('aria-controls');
    expect(document.getElementById(controls ?? '')).not.toBeNull();

    await user.click(toggle);
    expect(document.querySelectorAll('dt')).toHaveLength(3);
    expect(screen.getByRole('button', { name: 'Show less' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
  });

  it('水平方向改为 flex 排列且标签在上', () => {
    render(
      <MetadataList orientation="horizontal">
        <MetadataListItem label="Region">eu-west</MetadataListItem>
      </MetadataList>,
    );
    const list = document.querySelector('dl');
    expect(list).toHaveAttribute('data-orientation', 'horizontal');
    expect(list).toHaveClass('k:flex');
    expect(list).toHaveAttribute('data-label-position', 'top');
  });

  it('item 支持图标与自定义类名', () => {
    render(
      <MetadataList>
        <MetadataListItem className="custom-item" icon={<span>i</span>} label="Status">
          Healthy
        </MetadataListItem>
      </MetadataList>,
    );
    const item = document.querySelector('[data-slot="metadata-list-item"]');
    expect(item).toHaveClass('custom-item');
    expect(item?.querySelector('[aria-hidden="true"]')).toHaveTextContent('i');
  });
});
