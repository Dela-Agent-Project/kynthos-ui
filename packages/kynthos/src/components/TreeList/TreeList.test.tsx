import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TreeList } from './TreeList';
import type { TreeListItemData } from './TreeList';

const ITEMS: TreeListItemData[] = [
  {
    id: 'docs',
    label: 'Documents',
    isExpanded: true,
    children: [
      { id: 'report', label: 'Report.pdf' },
      { id: 'notes', label: 'Notes.md', isSelected: true },
    ],
  },
  {
    id: 'images',
    label: 'Images',
    children: [{ id: 'photo', label: 'Photo.jpg' }],
  },
  { id: 'readme', label: 'README.md' },
  { id: 'archived', label: 'Archived', isDisabled: true },
];

describe('TreeList', () => {
  it('渲染 tree/treeitem 层级与展开状态', () => {
    render(<TreeList items={ITEMS} header="Project files" />);
    const tree = screen.getByRole('tree', { name: 'Project files' });
    expect(tree).toBeInTheDocument();
    const docs = screen.getByRole('treeitem', { name: /Documents/ });
    expect(docs).toHaveAttribute('aria-level', '1');
    expect(docs).toHaveAttribute('aria-expanded', 'true');
    const report = screen.getByRole('treeitem', { name: 'Report.pdf' });
    expect(report).toHaveAttribute('aria-level', '2');
    expect(screen.getByRole('treeitem', { name: /Images/ })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });

  it('点击父行切换展开并隐藏/显示子组', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<TreeList items={ITEMS} onSelect={onSelect} />);
    const docs = screen.getByRole('treeitem', { name: /Documents/ });
    await user.click(docs);
    expect(docs).toHaveAttribute('aria-expanded', 'false');
    expect(document.querySelector('[role="group"]')).toHaveAttribute('hidden');
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: 'docs' }));
    await user.click(docs);
    expect(docs).toHaveAttribute('aria-expanded', 'true');
  });

  it('方向键在可见行之间移动，Right/Left 展开收起并进出子级', async () => {
    const user = userEvent.setup();
    render(<TreeList items={ITEMS} />);
    const docs = screen.getByRole('treeitem', { name: /Documents/ });
    const images = screen.getByRole('treeitem', { name: /Images/ });

    docs.focus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('treeitem', { name: 'Report.pdf' })).toHaveFocus();

    images.focus();
    await user.keyboard('{ArrowRight}');
    expect(images).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('treeitem', { name: 'Photo.jpg' })).toHaveFocus();

    await user.keyboard('{ArrowLeft}');
    expect(images).toHaveFocus();
    await user.keyboard('{ArrowLeft}');
    expect(images).toHaveAttribute('aria-expanded', 'false');
  });

  it('Home/End 到首尾可见行', async () => {
    const user = userEvent.setup();
    render(<TreeList items={ITEMS} />);
    const docs = screen.getByRole('treeitem', { name: /Documents/ });
    docs.focus();
    await user.keyboard('{End}');
    expect(screen.getByRole('treeitem', { name: 'Archived' })).toHaveFocus();
    await user.keyboard('{Home}');
    expect(docs).toHaveFocus();
  });

  it('Enter 激活父行并触发点击回调', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const items: TreeListItemData[] = [
      { id: 'a', label: 'Alpha', isExpanded: true, children: [{ id: 'a1', label: 'Alpha child' }], onClick },
    ];
    render(<TreeList items={items} />);
    const alpha = screen.getByRole('treeitem', { name: 'Alpha' });
    alpha.focus();
    await user.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(alpha).toHaveAttribute('aria-expanded', 'false');
  });

  it('禁用行保留焦点但点击不展开、不触发回调', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<TreeList items={ITEMS} onSelect={onSelect} />);
    const archived = screen.getByRole('treeitem', { name: 'Archived' });
    expect(archived).toHaveAttribute('aria-disabled', 'true');
    archived.focus();
    expect(archived).toHaveFocus();
    await user.click(archived);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('选中行写 aria-selected', () => {
    render(<TreeList items={ITEMS} />);
    expect(screen.getByRole('treeitem', { name: 'Notes.md' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  it('density 与 variant 反射到 data 属性', () => {
    const { rerender } = render(<TreeList items={ITEMS} density="compact" />);
    const root = document.querySelector('[data-slot="tree-list"]');
    expect(root).toHaveAttribute('data-density', 'compact');
    expect(root).toHaveAttribute('data-variant', 'lineGuides');
    rerender(<TreeList items={ITEMS} density="spacious" variant="noGuides" />);
    expect(document.querySelector('[data-slot="tree-list"]')).toHaveAttribute(
      'data-variant',
      'noGuides',
    );
  });

  it('无 header 时用 label 命名 tree', () => {
    render(<TreeList items={ITEMS} label="Files" />);
    expect(screen.getByRole('tree', { name: 'Files' })).toBeInTheDocument();
  });
});
