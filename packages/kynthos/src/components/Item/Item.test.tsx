import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Item } from './Item';

describe('Item', () => {
  it('渲染主文本、描述、前后内容与标记，字符串标签单行截断', () => {
    render(
      <Item
        description="2.4 MB"
        endContent={<span>Edited</span>}
        label="Quarterly report.pdf"
        marker="1"
        startContent={<span>icon</span>}
      />,
    );

    const item = document.querySelector('[data-slot="item"]');
    expect(item).toHaveClass('kynthos-item');
    expect(screen.getByText('Quarterly report.pdf')).toHaveClass('k:truncate');
    expect(screen.getByText('2.4 MB')).toBeInTheDocument();
    expect(screen.getByText('Edited')).toBeInTheDocument();
    expect(document.querySelector('[data-slot="item-marker"]')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
  });

  it('href 渲染覆盖整行的链接，名称为标签文本', () => {
    render(<Item href="/docs/report" label="Open report" />);
    const inner = screen.getByRole('link', { name: 'Open report' });
    expect(inner).toHaveAttribute('href', '/docs/report');
    expect(inner).toHaveAttribute('data-slot', 'item-interactive');
    expect(inner).toHaveClass('k:absolute');
  });

  it('_blank 自动补 noopener noreferrer', () => {
    render(<Item href="https://example.test" label="External" target="_blank" />);
    expect(screen.getByRole('link', { name: 'External' })).toHaveAttribute(
      'rel',
      'noopener noreferrer',
    );
  });

  it('onClick 渲染按钮覆盖层并报告点击', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Item label="Select row" onClick={onClick} />);

    const button = screen.getByRole('button', { name: 'Select row' });
    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('isDisabled 的链接失去 href、保留 tab 停靠并阻止点击', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Item href="/secret" isDisabled label="Locked row" onClick={onClick} />);

    const link = screen.getByRole('link', { name: 'Locked row' });
    expect(link).not.toHaveAttribute('href');
    expect(link).toHaveAttribute('aria-disabled', 'true');
    expect(link).toHaveAttribute('tabindex', '0');
    await user.click(link);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('isSelected 写 aria-current，isHighlighted 反射 data 属性', () => {
    render(<Item isHighlighted isSelected label="Current row" />);
    const item = document.querySelector('[data-slot="item"]');
    expect(item).toHaveAttribute('aria-current', 'true');
    expect(item).toHaveAttribute('data-selected', 'true');
    expect(item).toHaveAttribute('data-highlighted', 'true');
    expect(item).toHaveClass('k:bg-selected');
  });

  it('labelLines 截断类与 inline 布局、as 多态生效', () => {
    render(
      <Item
        as="li"
        description="Detail"
        label="A very long label that clamps"
        labelLines={2}
        layout="inline"
      />,
    );
    expect(screen.getByRole('listitem')).toBeInTheDocument();
    expect(screen.getByText('A very long label that clamps')).toHaveClass('k:line-clamp-2');
    expect(document.querySelector('[data-slot="item-text"]')).toHaveClass('k:flex-row');
  });

  it('嵌套行尾控件在覆盖层之上保持可点', async () => {
    const user = userEvent.setup();
    const onRow = vi.fn();
    const onMenu = vi.fn();
    render(
      <Item
        endContent={
          <button aria-hidden="false" onClick={onMenu} type="button">
            Row actions
          </button>
        }
        label="Row"
        onClick={onRow}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Row actions' }));
    expect(onMenu).toHaveBeenCalledTimes(1);
    expect(onRow).not.toHaveBeenCalled();
  });
});
