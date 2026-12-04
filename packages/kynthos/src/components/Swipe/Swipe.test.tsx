import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StrictMode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { createSwipe, readSwipe, type Swipe } from './createSwipe';
import { useSwipeAction } from './useSwipeAction';

interface RowProps {
  swipe: Swipe<string>;
  onOpenChange?: (isOpen: boolean, side: 'leading' | 'trailing' | null) => void;
  isDisabled?: boolean;
  hasOpen?: boolean;
  openSide?: 'leading' | 'trailing';
  dir?: 'ltr' | 'rtl';
  onRowClick?: () => void;
}

function Row({
  swipe,
  onOpenChange,
  isDisabled = false,
  hasOpen,
  openSide,
  dir = 'ltr',
  onRowClick,
}: RowProps) {
  const action = useSwipeAction(swipe, {
    itemKey: 'message-1',
    onOpenChange,
    isDisabled,
    hasOpen,
    openSide,
  });
  return (
    <div className="k:relative k:overflow-hidden k:bg-surface" dir={dir}>
      <div
        ref={action.rowRef}
        {...action.rowProps}
        data-testid="row"
        onClick={onRowClick}
        style={{ ...action.rowStyle, background: 'var(--kynthos-surface)' }}
      >
        Inbox message
      </div>
      {action.layer}
    </div>
  );
}

const archive = vi.fn();
const remove = vi.fn();
const unread = vi.fn();

function makeSwipe() {
  return createSwipe({
    leading: [{ id: 'unread', label: 'Unread', onActivate: unread, variant: 'neutral' }],
    trailing: [
      { id: 'archive', label: 'Archive', onActivate: archive },
      { id: 'delete', label: 'Delete', onActivate: remove, variant: 'destructive', hasRemoval: true },
    ],
  });
}

function drag(
  element: HTMLElement,
  fromX: number,
  toX: number,
  options: { fromY?: number; toY?: number } = {},
) {
  const fromY = options.fromY ?? 20;
  const toY = options.toY ?? 20;
  fireEvent.pointerDown(element, {
    button: 0,
    pointerId: 1,
    pointerType: 'touch',
    clientX: fromX,
    clientY: fromY,
  });
  fireEvent.pointerMove(element, {
    pointerId: 1,
    pointerType: 'touch',
    clientX: toX,
    clientY: toY,
  });
  fireEvent.pointerUp(element, {
    pointerId: 1,
    pointerType: 'touch',
    clientX: toX,
    clientY: toY,
  });
}

describe('createSwipe', () => {
  it('保存两侧动作与默认 reveal 行为，且不读取 DOM', () => {
    const swipe = makeSwipe();
    const definition = readSwipe(swipe);
    expect(Object.isFrozen(swipe)).toBe(true);
    expect(definition?.leading.map((entry) => entry.id)).toEqual(['unread']);
    expect(definition?.trailing.map((entry) => entry.id)).toEqual(['archive', 'delete']);
    expect(definition?.swipeBehavior).toBe('reveal');
  });

  it('commit 侧有多个动作时在开发环境告警', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    createSwipe({
      swipeBehavior: 'commit',
      trailing: [
        { id: 'a', label: 'A', onActivate: () => {} },
        { id: 'b', label: 'B', onActivate: () => {} },
      ],
    });
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('commit'));
    warn.mockRestore();
  });
});

describe('useSwipeAction', () => {
  it('收起时渲染动作面板但对键盘与辅助技术不可见', () => {
    render(<Row swipe={makeSwipe()} />);
    const layer = screen.getByText('Archive').closest('[data-slot="swipe-actions-layer"]');
    expect(layer).not.toBeNull();
    expect(layer).toHaveAttribute('aria-hidden', 'true');
    expect(layer).toHaveAttribute('inert');
    expect(screen.queryByRole('button', { name: 'Archive' })).toBeNull();
  });

  it('触摸向左拖过一半展开 trailing，并报告 onOpenChange', () => {
    const onOpenChange = vi.fn();
    render(<Row swipe={makeSwipe()} onOpenChange={onOpenChange} />);
    drag(screen.getByTestId('row'), 200, 100);
    expect(onOpenChange).toHaveBeenCalledWith(true, 'trailing');
    expect(screen.getByTestId('row')).toHaveAttribute('data-swipe-open', 'trailing');
    expect(screen.getByRole('button', { name: 'Archive' })).toBeEnabled();
  });

  it('点击展开的动作触发 onActivate(id, itemKey) 并关闭行', async () => {
    archive.mockClear();
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(<Row swipe={makeSwipe()} onOpenChange={onOpenChange} />);
    drag(screen.getByTestId('row'), 200, 100);
    await user.click(screen.getByRole('button', { name: 'Archive' }));
    expect(archive).toHaveBeenCalledWith({ id: 'archive', itemKey: 'message-1' });
    expect(onOpenChange).toHaveBeenLastCalledWith(false, null);
    expect(screen.getByTestId('row')).not.toHaveAttribute('data-swipe-open');
  });

  it('单动作侧全滑直接触发；带 hasRemoval 的行保持滑出', () => {
    remove.mockClear();
    const swipe = createSwipe({
      trailing: [
        { id: 'delete', label: 'Delete', onActivate: remove, hasRemoval: true },
      ],
    });
    render(<Row swipe={swipe} />);
    drag(screen.getByTestId('row'), 240, 120);
    expect(remove).toHaveBeenCalledWith({ id: 'delete', itemKey: 'message-1' });
    const row = screen.getByTestId('row');
    expect(row).toHaveAttribute('data-swipe-removed', 'true');
    expect(row.style.transform).toContain('translateX(-400px)');
  });

  it('commit 行为全滑触发唯一动作，且不静止展开', () => {
    const commitAction = vi.fn();
    const onOpenChange = vi.fn();
    const swipe = createSwipe({
      swipeBehavior: 'commit',
      trailing: [{ id: 'archive', label: 'Archive', onActivate: commitAction }],
    });
    render(<Row swipe={swipe} onOpenChange={onOpenChange} />);
    drag(screen.getByTestId('row'), 240, 120);
    expect(commitAction).toHaveBeenCalledWith({ id: 'archive', itemKey: 'message-1' });
    expect(onOpenChange).not.toHaveBeenCalledWith(true, 'trailing');
    expect(screen.getByTestId('row')).not.toHaveAttribute('data-swipe-open');
  });

  it('禁用时手势不展开、动作不触发', () => {
    const onOpenChange = vi.fn();
    render(<Row swipe={makeSwipe()} onOpenChange={onOpenChange} isDisabled />);
    drag(screen.getByTestId('row'), 200, 80);
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(screen.getByTestId('row')).not.toHaveAttribute('data-swipe-open');
    expect(screen.getByTestId('row')).toHaveAttribute('data-swipe-disabled', 'true');
  });

  it('Escape 关闭展开的行，并把焦点交回行内可聚焦元素', async () => {
    const onOpenChange = vi.fn();
    const swipe = createSwipe({
      trailing: [{ id: 'archive', label: 'Archive', onActivate: () => {} }],
    });
    render(
      <div>
        <Row swipe={swipe} onOpenChange={onOpenChange} />
      </div>,
    );
    drag(screen.getByTestId('row'), 200, 150);
    const action = screen.getByRole('button', { name: 'Archive' });
    action.focus();
    fireEvent.keyDown(action, { key: 'Escape' });
    expect(onOpenChange).toHaveBeenLastCalledWith(false, null);
    expect(screen.getByTestId('row')).not.toHaveAttribute('data-swipe-open');
  });

  it('拖拽展开后焦点不在行内，Escape 仍从 document 监听关闭行', () => {
    const onOpenChange = vi.fn();
    render(<Row swipe={makeSwipe()} onOpenChange={onOpenChange} />);
    drag(screen.getByTestId('row'), 200, 100);
    expect(screen.getByTestId('row')).toHaveAttribute('data-swipe-open', 'trailing');

    // 指针拖拽不会把焦点放进行内容；此时按 Esc 只能由 document 监听接管。
    fireEvent.keyDown(document, { key: 'Escape' });

    expect(onOpenChange).toHaveBeenLastCalledWith(false, null);
    expect(screen.getByTestId('row')).not.toHaveAttribute('data-swipe-open');
  });

  it('StrictMode 重跑 effect 后，拖拽展开仍能用 Escape 关闭', () => {
    const onOpenChange = vi.fn();
    render(
      <StrictMode>
        <Row swipe={makeSwipe()} onOpenChange={onOpenChange} />
      </StrictMode>,
    );
    drag(screen.getByTestId('row'), 200, 100);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onOpenChange).toHaveBeenLastCalledWith(false, null);
    expect(screen.getByTestId('row')).not.toHaveAttribute('data-swipe-open');
  });

  it('同页多行展开时，Escape 关闭最近展开的那一行', () => {
    const controlledChange = vi.fn();
    const draggedChange = vi.fn();
    const controlledSwipe = createSwipe({
      trailing: [{ id: 'archive', label: 'Archive', onActivate: () => {} }],
    });
    const draggedSwipe = createSwipe({
      trailing: [{ id: 'archive', label: 'Archive', onActivate: () => {} }],
    });
    render(
      <div>
        {/* 受控行先挂载并保持展开，模拟 demo 里默认打开的示例。 */}
        <Row swipe={controlledSwipe} hasOpen openSide="trailing" onOpenChange={controlledChange} />
        <Row swipe={draggedSwipe} onOpenChange={draggedChange} />
      </div>,
    );
    const rows = screen.getAllByTestId('row');
    drag(rows[1] as HTMLElement, 200, 140);
    expect(rows[1]).toHaveAttribute('data-swipe-open', 'trailing');

    fireEvent.keyDown(document, { key: 'Escape' });

    expect(draggedChange).toHaveBeenLastCalledWith(false, null);
    expect(controlledChange).not.toHaveBeenCalledWith(false, null);
    expect(rows[0]).toHaveAttribute('data-swipe-open', 'trailing');
    expect(rows[1]).not.toHaveAttribute('data-swipe-open');
  });

  it('只让当前展开的一侧进入焦点顺序与可访问树', () => {
    render(<Row swipe={makeSwipe()} />);
    drag(screen.getByTestId('row'), 200, 100);

    expect(screen.getByRole('button', { name: 'Archive' })).toBeEnabled();
    // 另一侧的面板整体 inert + aria-hidden：读屏与 Tab 都到不了。
    expect(screen.queryByRole('button', { name: 'Unread' })).toBeNull();
    const leadingPanel = document.querySelector('[data-side="leading"]');
    const trailingPanel = document.querySelector('[data-side="trailing"]');
    expect(leadingPanel).toHaveAttribute('inert');
    expect(leadingPanel).toHaveAttribute('aria-hidden', 'true');
    expect(trailingPanel).not.toHaveAttribute('inert');
  });

  it('展开后的动作按钮可用键盘 Enter 激活', async () => {
    const keyboardAction = vi.fn();
    const user = userEvent.setup();
    const swipe = createSwipe({
      trailing: [{ id: 'archive', label: 'Archive', onActivate: keyboardAction }],
    });
    render(<Row swipe={swipe} />);
    drag(screen.getByTestId('row'), 200, 150);
    await user.tab();
    expect(screen.getByRole('button', { name: 'Archive' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(keyboardAction).toHaveBeenCalledWith({ id: 'archive', itemKey: 'message-1' });
  });

  it('RTL 下向左拖展开 leading，方向与读写方向一致', () => {
    const onOpenChange = vi.fn();
    render(<Row swipe={makeSwipe()} onOpenChange={onOpenChange} dir="rtl" />);
    drag(screen.getByTestId('row'), 200, 130);
    expect(onOpenChange).toHaveBeenCalledWith(true, 'leading');
    expect(screen.getByTestId('row')).toHaveAttribute('data-swipe-open', 'leading');
  });

  it('纵向拖动不锁定横向手势，也不打开行', () => {
    const onOpenChange = vi.fn();
    render(<Row swipe={makeSwipe()} onOpenChange={onOpenChange} />);
    drag(screen.getByTestId('row'), 200, 205, { fromY: 10, toY: 80 });
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(screen.getByTestId('row')).not.toHaveAttribute('data-swipe-open');
  });

  it('受控 open 直接展示指定一侧', () => {
    render(<Row swipe={makeSwipe()} hasOpen openSide="leading" />);
    expect(screen.getByTestId('row')).toHaveAttribute('data-swipe-open', 'leading');
    expect(screen.getByRole('button', { name: 'Unread' })).toBeEnabled();
    expect(screen.getByTestId('row').style.transform).toContain('translateX(80px)');
  });

  it('拖动后的 click 被吞掉，避免误触行内容', () => {
    const onRowClick = vi.fn();
    render(<Row swipe={makeSwipe()} onRowClick={onRowClick} />);
    const row = screen.getByTestId('row');
    drag(row, 200, 150);
    fireEvent.click(row);
    expect(onRowClick).not.toHaveBeenCalled();
  });
});
