import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Inbox } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import { EmptyState } from './EmptyState';

describe('EmptyState', () => {
  it('渲染标题、description 与 action，并带稳定类名和 data-slot', () => {
    render(
      <EmptyState
        data-testid="empty"
        title="No results"
        description="Try a different keyword."
        action={<button type="button">Clear filters</button>}
      />,
    );
    const root = screen.getByTestId('empty');

    expect(root.tagName).toBe('DIV');
    expect(root).toHaveClass(
      'kynthos-empty-state',
      'k:flex',
      'k:min-w-0',
      'k:flex-col',
      'k:items-center',
      'k:justify-center',
      'k:gap-3',
      'k:p-8',
      'k:text-center',
    );
    expect(root).toHaveAttribute('data-slot', 'empty-state');

    const title = screen.getByRole('heading', { name: 'No results' });
    expect(title.tagName).toBe('H3');
    expect(title).toHaveClass('k:max-w-full', 'k:wrap-anywhere', 'k:text-sm', 'k:font-medium', 'k:text-ink');
    expect(title).toHaveAttribute('data-slot', 'empty-state-title');

    const description = screen.getByText('Try a different keyword.');
    expect(description.tagName).toBe('P');
    expect(description).toHaveClass(
      'k:max-w-full',
      'k:wrap-anywhere',
      'k:text-xs',
      'k:leading-relaxed',
      'k:text-ink-3',
    );

    const action = screen.getByRole('button', { name: 'Clear filters' });
    expect(action.parentElement).toHaveClass(
      'k:mt-1',
      'k:flex',
      'k:flex-wrap',
      'k:items-center',
      'k:justify-center',
      'k:gap-2',
    );
  });

  it('headingLevel 只改标签不改视觉字号，默认 3', () => {
    const { rerender } = render(<EmptyState title="Nothing here" />);
    expect(screen.getByRole('heading', { name: 'Nothing here' }).tagName).toBe('H3');

    rerender(<EmptyState headingLevel={2} title="Nothing here" />);
    expect(screen.getByRole('heading', { name: 'Nothing here' }).tagName).toBe('H2');

    rerender(<EmptyState headingLevel={6} title="Nothing here" />);
    expect(screen.getByRole('heading', { name: 'Nothing here' }).tagName).toBe('H6');
  });

  it('description 与 action 可省略，只渲染标题', () => {
    render(<EmptyState data-testid="empty" title="Nothing here" />);
    const root = screen.getByTestId('empty');

    expect(root.querySelectorAll('p')).toHaveLength(0);
    expect(screen.getByRole('heading', { name: 'Nothing here' })).toBeInTheDocument();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('actions 优先于 action，并排渲染多个操作', () => {
    render(
      <EmptyState
        action={<button type="button">Legacy</button>}
        actions={
          <>
            <button type="button">Create</button>
            <button type="button">Import</button>
          </>
        }
        title="No projects"
      />,
    );
    expect(screen.getByRole('button', { name: 'Create' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Import' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Legacy' })).toBeNull();
  });

  it('isCompact 收紧间距、缩小图标并把操作纵向堆叠', () => {
    render(
      <EmptyState
        actions={<button type="button">Add one</button>}
        data-testid="empty"
        icon={Inbox}
        isCompact
        title="Nothing here"
      />,
    );
    const root = screen.getByTestId('empty');
    expect(root).toHaveClass('k:gap-2', 'k:p-4');
    expect(root).toHaveAttribute('data-compact', 'true');
    expect(root.querySelector('svg')).toHaveClass('k:size-6');
    expect(screen.getByRole('button', { name: 'Add one' }).parentElement).toHaveClass('k:flex-col');
  });

  it('icon 接受 lucide 图标并以 aria-hidden、size-8、strokeWidth 1.5 渲染', () => {
    render(<EmptyState data-testid="empty" icon={Inbox} title="Inbox is empty" />);
    const svg = screen.getByTestId('empty').querySelector('svg');

    expect(svg).not.toBeNull();
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveClass('k:size-8', 'k:text-ink-3');
    expect(svg).toHaveAttribute('stroke-width', '1.5');
  });

  it('icon 接受任意节点，包在 aria-hidden 容器里', () => {
    render(
      <EmptyState
        data-testid="empty"
        icon={<img alt="Empty inbox illustration" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" />}
        title="Inbox is empty"
      />,
    );
    const wrapper = screen.getByTestId('empty').querySelector('[data-slot="empty-state-icon"]');
    expect(wrapper).not.toBeNull();
    expect(wrapper).toHaveAttribute('aria-hidden', 'true');
    expect(wrapper?.querySelector('img')).not.toBeNull();
  });

  it('未提供 icon 时不渲染图标', () => {
    render(<EmptyState data-testid="empty" title="Nothing here" />);
    expect(screen.getByTestId('empty').querySelector('svg')).toBeNull();
    expect(screen.getByTestId('empty').querySelector('[data-slot="empty-state-icon"]')).toBeNull();
  });

  it('className 合并，其余 div 属性透传，title 不作为原生 title 属性', async () => {
    render(
      <EmptyState className="k:max-w-sm" id="empty-inbox" title="Inbox is empty" data-testid="empty" />,
    );
    const root = screen.getByTestId('empty');

    expect(root).toHaveClass('kynthos-empty-state', 'k:max-w-sm');
    expect(root).toHaveAttribute('id', 'empty-inbox');
    expect(root).not.toHaveAttribute('title');
    expect(screen.getByRole('heading', { name: 'Inbox is empty' })).toBeInTheDocument();
  });

  it('action 里的按钮可 Tab 聚焦并触发，容器本身不参与 Tab', async () => {
    const onClick = vi.fn();
    render(
      <EmptyState
        data-testid="empty"
        title="No results"
        action={
          <button type="button" onClick={onClick}>
            Clear filters
          </button>
        }
      />,
    );

    await userEvent.tab();
    const button = screen.getByRole('button', { name: 'Clear filters' });
    expect(button).toHaveFocus();
    expect(screen.getByTestId('empty')).not.toHaveFocus();

    await userEvent.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('isCompact 只收紧间距与图标，标题字号不变', () => {
    const { rerender } = render(<EmptyState title="Nothing here" />);
    const roomy = screen.getByRole('heading', { name: 'Nothing here' });
    expect(roomy).toHaveClass('k:text-sm', 'k:font-medium');

    rerender(<EmptyState isCompact title="Nothing here" />);
    const compact = screen.getByRole('heading', { name: 'Nothing here' });
    expect(compact).toHaveClass('k:text-sm', 'k:font-medium');
    expect(compact.className).toBe(roomy.className);
  });
});
