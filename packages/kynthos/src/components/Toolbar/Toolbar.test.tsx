import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type * as React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Toolbar } from './Toolbar';

describe('Toolbar', () => {
  it('渲染命名 toolbar 与三段槽位', () => {
    render(
      <Toolbar
        centerContent={<span>Center</span>}
        endContent={<button type="button">Save</button>}
        label="Table actions"
        startContent={<span>Start</span>}
      />,
    );
    const toolbar = screen.getByRole('toolbar', { name: 'Table actions' });
    expect(toolbar).toHaveAttribute('data-slot', 'toolbar');
    expect(toolbar).toHaveAttribute('data-size', 'md');
    expect(toolbar).toHaveAttribute('data-orientation', 'horizontal');
    expect(toolbar).not.toHaveAttribute('aria-orientation');
    expect(document.querySelector('[data-slot="toolbar-start"]')).toHaveTextContent('Start');
    expect(document.querySelector('[data-slot="toolbar-center"]')).toHaveTextContent('Center');
    expect(document.querySelector('[data-slot="toolbar-end"]')).toHaveTextContent('Save');
  });

  it('vertical 写 aria-orientation 与纵向布局', () => {
    render(
      <Toolbar
        endContent={<span>Two</span>}
        label="Vertical"
        orientation="vertical"
        startContent={<span>One</span>}
      />,
    );
    const toolbar = screen.getByRole('toolbar', { name: 'Vertical' });
    expect(toolbar).toHaveAttribute('aria-orientation', 'vertical');
    expect(toolbar).toHaveAttribute('data-orientation', 'vertical');
    expect(toolbar).toHaveClass('k:flex-col');
    // 窄轨按最宽按钮取宽并拒绝被外层 flex 压缩，避免按钮横向溢出。
    expect(toolbar).toHaveClass('k:w-fit', 'k:min-w-fit', 'k:shrink-0');
    expect(toolbar).not.toHaveClass('k:min-w-0');
    // 纵向时槽位也跟着竖排，控件不会在同一行里横向铺开。
    expect(document.querySelector('[data-slot="toolbar-start"]')).toHaveClass('k:flex-col');
    expect(document.querySelector('[data-slot="toolbar-end"]')).toHaveClass('k:flex-col');
  });

  it('size、gap、variant 与 dividers 落到类名', () => {
    render(
      <Toolbar
        className="k:w-full"
        dividers={['bottom']}
        endContent={<button type="button">Save</button>}
        gap={2}
        label="Styled"
        size="sm"
        startContent={<button type="button">Back</button>}
        variant="surface"
      />,
    );
    const toolbar = screen.getByRole('toolbar', { name: 'Styled' });
    expect(toolbar).toHaveClass('k:min-h-control-sm', 'k:gap-2', 'k:bg-surface', 'k:border-b', 'k:w-full');
  });

  it('roving tabindex：首个可聚焦控件是唯一 Tab 停靠点', () => {
    render(
      <Toolbar
        endContent={
          <>
            <button type="button">Second</button>
            <button type="button">Third</button>
          </>
        }
        label="Roving"
        startContent={<button type="button">First</button>}
      />,
    );
    expect(screen.getByRole('button', { name: 'First' })).toHaveAttribute('tabindex', '0');
    expect(screen.getByRole('button', { name: 'Second' })).toHaveAttribute('tabindex', '-1');
    expect(screen.getByRole('button', { name: 'Third' })).toHaveAttribute('tabindex', '-1');
  });

  it('roving tabindex 不会把 tabindex=-1 的成员从方向键候选里踢掉', async () => {
    const user = userEvent.setup();
    render(
      <Toolbar
        endContent={
          <div role="button" tabIndex={0}>
            Second
          </div>
        }
        label="Roving divs"
        startContent={
          <div role="button" tabIndex={0}>
            First
          </div>
        }
      />,
    );
    const first = screen.getByRole('button', { name: 'First' });
    const second = screen.getByRole('button', { name: 'Second' });
    expect(first).toHaveAttribute('tabindex', '0');
    expect(second).toHaveAttribute('tabindex', '-1');

    first.focus();
    await user.keyboard('{ArrowRight}');
    expect(second).toHaveFocus();
    expect(second).toHaveAttribute('tabindex', '0');
    expect(first).toHaveAttribute('tabindex', '-1');

    // 回到第一个：候选集合在 roving 改写 tabindex 之后仍然完整。
    await user.keyboard('{ArrowLeft}');
    expect(first).toHaveFocus();
    expect(first).toHaveAttribute('tabindex', '0');
    expect(second).toHaveAttribute('tabindex', '-1');
  });

  it('方向键、Home、End 在控件间移动并跳过禁用项', async () => {
    const user = userEvent.setup();
    render(
      <Toolbar
        endContent={
          <>
            <button disabled type="button">
              Disabled
            </button>
            <button type="button">Third</button>
          </>
        }
        label="Keyboard"
        startContent={<button type="button">First</button>}
      />,
    );

    const first = screen.getByRole('button', { name: 'First' });
    const third = screen.getByRole('button', { name: 'Third' });
    first.focus();
    await user.keyboard('{ArrowRight}');
    expect(third).toHaveFocus();
    expect(third).toHaveAttribute('tabindex', '0');
    expect(first).toHaveAttribute('tabindex', '-1');

    await user.keyboard('{Home}');
    expect(first).toHaveFocus();
    await user.keyboard('{End}');
    expect(third).toHaveFocus();
  });

  it('纵向工具条用上下方向键', async () => {
    const user = userEvent.setup();
    render(
      <Toolbar
        endContent={<button type="button">Second</button>}
        label="Vertical keys"
        orientation="vertical"
        startContent={<button type="button">First</button>}
      />,
    );
    const first = screen.getByRole('button', { name: 'First' });
    const second = screen.getByRole('button', { name: 'Second' });
    first.focus();
    await user.keyboard('{ArrowDown}');
    expect(second).toHaveFocus();
    await user.keyboard('{ArrowUp}');
    expect(first).toHaveFocus();
  });

  it('调用方 onKeyDown 先执行，preventDefault 可拦截内部键盘处理', async () => {
    const user = userEvent.setup();
    const onKeyDown = vi.fn((event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.key === 'ArrowRight') event.preventDefault();
    });
    render(
      <Toolbar
        endContent={<button type="button">Second</button>}
        label="Custom keys"
        onKeyDown={onKeyDown}
        startContent={<button type="button">First</button>}
      />,
    );
    const first = screen.getByRole('button', { name: 'First' });
    const second = screen.getByRole('button', { name: 'Second' });
    first.focus();
    await user.keyboard('{ArrowRight}');
    expect(onKeyDown).toHaveBeenCalled();
    expect(first).toHaveFocus();
    expect(second).toHaveAttribute('tabindex', '-1');
  });
});
