import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow, pixel, proportional } from './Table';
import type { TableColumn } from './Table';

interface Person extends Record<string, unknown> {
  id: string;
  name: string;
  role: string;
  commits: number;
}

const people: Person[] = [
  { id: 'ada', name: 'Ada Lovelace', role: 'Engineer', commits: 42 },
  { id: 'grace', name: 'Grace Hopper', role: 'Admiral', commits: 37 },
  { id: 'linus', name: 'Linus Torvalds', role: 'Maintainer', commits: 51 },
];

const columns: TableColumn<Person>[] = [
  { key: 'name', header: 'Name' },
  { key: 'role', header: 'Role' },
  { key: 'commits', header: 'Commits', align: 'end' },
];

function setScrollMetrics(element: HTMLElement, scrollWidth: number, clientWidth: number) {
  Object.defineProperty(element, 'scrollWidth', { configurable: true, value: scrollWidth });
  Object.defineProperty(element, 'clientWidth', { configurable: true, value: clientWidth });
}

describe('Table', () => {
  it('数据模式渲染原生表格、列头 scope 与单元格内容', () => {
    render(<Table columns={columns} data={people} idKey="id" label="Team" />);

    const table = screen.getByRole('table', { name: 'Team' });
    expect(table).toHaveClass('kynthos-table');
    const headers = within(table).getAllByRole('columnheader');
    expect(headers).toHaveLength(3);
    expect(headers[0]).toHaveAttribute('scope', 'col');
    expect(headers[0]).toHaveTextContent('Name');
    expect(headers[2]).toHaveClass('k:text-right');

    expect(within(table).getAllByRole('row')).toHaveLength(4);
    expect(within(table).getByText('Ada Lovelace')).toBeInTheDocument();
    expect(within(table).getByText('Grace Hopper')).toBeInTheDocument();
  });

  it('省略 columns 时按首行对象的键生成列', () => {
    render(<Table data={people} label="Team" />);
    const headers = screen.getAllByRole('columnheader');
    expect(headers.map((header) => header.textContent)).toEqual(['id', 'name', 'role', 'commits']);
  });

  it('空数据渲染默认 EmptyState，也可替换为自定义空态', () => {
    const { rerender } = render(<Table columns={columns} data={[]} label="Team" />);
    expect(screen.getByRole('heading', { name: 'No data' })).toBeInTheDocument();
    expect(screen.getByRole('table', { name: 'Team' })).toBeInTheDocument();

    rerender(
      <Table
        columns={columns}
        data={[]}
        emptyState={<p>Nothing matches this filter</p>}
        label="Team"
      />,
    );
    expect(screen.getByText('Nothing matches this filter')).toBeInTheDocument();
    expect(screen.queryByText('No data')).toBeNull();
  });

  it('列宽：proportional 分配剩余空间，pixel 写精确像素并启用 fixed 布局', () => {
    render(
      <Table
        columns={[
          { key: 'name', width: proportional(2) },
          { key: 'role', width: pixel(120) },
        ]}
        data={people}
        label="Team"
      />,
    );
    const table = screen.getByRole('table', { name: 'Team' });
    expect(table).toHaveClass('k:table-fixed');
    expect(table.style.minWidth).toBe('calc(120px + 8rem)');
    const cols = document.querySelectorAll<HTMLTableColElement>('colgroup col');
    expect(cols[0]!.style.width).toBe('calc(100% - 120px)');
    expect(cols[1]!.style.width).toBe('120px');
  });

  it('truncate 不给 pixel 列加 max-w-0，未指定宽度的列仍可收缩', () => {
    render(
      <Table
        columns={[
          { key: 'name', width: pixel(110) },
          { key: 'role', width: pixel(100) },
          { key: 'commits' },
        ]}
        data={people}
        label="Team"
        textOverflow="truncate"
      />,
    );
    const table = screen.getByRole('table', { name: 'Team' });
    expect(table).toHaveClass('k:table-fixed');
    expect(table.style.minWidth).toBe('calc(210px + 8rem)');
    const cols = document.querySelectorAll<HTMLTableColElement>('colgroup col');
    expect(cols[0]!.style.width).toBe('110px');
    expect(cols[1]!.style.width).toBe('100px');
    expect(cols[2]!.style.width).toBe('calc(100% - 210px)');

    const firstRowCells = within(table).getAllByRole('row')[1]?.querySelectorAll('td');
    expect(firstRowCells?.[0]).toHaveClass('k:truncate');
    expect(firstRowCells?.[0]).not.toHaveClass('k:max-w-0');
    expect(firstRowCells?.[1]).not.toHaveClass('k:max-w-0');
    expect(firstRowCells?.[2]).toHaveClass('k:max-w-0', 'k:truncate');
  });

  it('有选择列时最小宽度把 2.5rem 复选框列算进去', () => {
    render(
      <Table
        columns={[{ key: 'name', width: pixel(110) }]}
        data={people}
        label="Team"
        selection={{ selectedKeys: [], onSelectionChange: () => {} }}
      />,
    );
    expect(screen.getByRole('table', { name: 'Team' }).style.minWidth).toBe(
      'calc(110px + 2.5rem)',
    );
  });

  it('选择：全选可 mixed，行复选框有可访问名并报告选中键', async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    render(
      <Table
        columns={columns}
        data={people}
        idKey="id"
        label="Team"
        selection={{
          selectedKeys: ['grace'],
          onSelectionChange,
          getRowLabel: (item) => `Select ${item.name}`,
        }}
      />,
    );

    const selectAll = screen.getByRole('checkbox', { name: 'Select all rows' });
    expect(selectAll).toHaveAttribute('aria-checked', 'mixed');
    expect(screen.getByRole('checkbox', { name: 'Select Ada Lovelace' })).toHaveAttribute(
      'aria-checked',
      'false',
    );

    await user.click(selectAll);
    expect(onSelectionChange).toHaveBeenLastCalledWith(['grace', 'ada', 'linus']);
    expect(screen.getByRole('checkbox', { name: 'Select Grace Hopper' })).toHaveAttribute(
      'aria-checked',
      'true',
    );

    const row = screen.getByRole('checkbox', { name: 'Select Grace Hopper' }).closest('tr');
    expect(row).toHaveAttribute('aria-selected', 'true');
  });

  it('isRowSelectable 为 false 的行不渲染复选框、不参与全选', async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    render(
      <Table
        columns={columns}
        data={people}
        idKey="id"
        label="Team"
        selection={{
          selectedKeys: [],
          onSelectionChange,
          isRowSelectable: (item) => item.role !== 'Admiral',
        }}
      />,
    );

    expect(screen.queryByRole('checkbox', { name: /Grace Hopper/ })).toBeNull();
    await user.click(screen.getByRole('checkbox', { name: 'Select all rows' }));
    expect(onSelectionChange).toHaveBeenLastCalledWith(['ada', 'linus']);
  });

  it('排序：表头按钮按 asc → desc → none 循环并写 aria-sort', async () => {
    const user = userEvent.setup();
    const onSortChange = vi.fn();
    const sortableColumns: TableColumn<Person>[] = [
      { key: 'name', header: 'Name', sortable: true },
      { key: 'role', header: 'Role' },
    ];
    const { rerender } = render(
      <Table
        columns={sortableColumns}
        data={people}
        label="Team"
        onSortChange={onSortChange}
        sort={null}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Name' }));
    expect(onSortChange).toHaveBeenLastCalledWith({ direction: 'asc', sortKey: 'name' });

    rerender(
      <Table
        columns={sortableColumns}
        data={people}
        label="Team"
        onSortChange={onSortChange}
        sort={{ direction: 'asc', sortKey: 'name' }}
      />,
    );
    expect(screen.getAllByRole('columnheader')[0]).toHaveAttribute('aria-sort', 'ascending');
    await user.click(screen.getByRole('button', { name: 'Name' }));
    expect(onSortChange).toHaveBeenLastCalledWith({ direction: 'desc', sortKey: 'name' });

    rerender(
      <Table
        columns={sortableColumns}
        data={people}
        label="Team"
        onSortChange={onSortChange}
        sort={{ direction: 'desc', sortKey: 'name' }}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Name' }));
    expect(onSortChange).toHaveBeenLastCalledWith(null);
  });

  it('分页渲染在表格下方并报告页码', async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(
      <Table
        columns={columns}
        data={people}
        label="Team"
        pagination={{ page: 1, pageSize: 10, totalItems: 25, onPageChange }}
      />,
    );

    const pagination = screen.getByRole('navigation', { name: 'Table pagination' });
    expect(pagination).toBeInTheDocument();
    await user.click(within(pagination).getByRole('button', { name: 'Next page' }));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it('横向溢出时滚动容器进入 Tab 序并成为命名 region', () => {
    const OriginalResizeObserver = globalThis.ResizeObserver;
    let resizeCallback: (() => void) | null = null;
    globalThis.ResizeObserver = class {
      constructor(callback: () => void) {
        resizeCallback = callback;
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver;

    try {
      render(<Table columns={columns} data={people} label="Team" />);
      const scroller = document.querySelector('[data-slot="table-scroll"]') as HTMLElement;
      expect(scroller).not.toHaveAttribute('tabindex');
      expect(scroller).not.toHaveAttribute('role');

      setScrollMetrics(scroller, 900, 480);
      act(() => {
        resizeCallback?.();
      });

      expect(scroller).toHaveAttribute('tabindex', '0');
      expect(scroller).toHaveAttribute('role', 'region');
      expect(scroller).toHaveAttribute('aria-label', 'Team');
      expect(scroller).toHaveAttribute('data-overflowing', 'true');

      // 首列表头与首列单元格吸顶；logical start 在 RTL 下自动镜像。
      const firstHeader = screen.getAllByRole('columnheader')[0] as HTMLElement;
      expect(firstHeader).toHaveClass('k:sticky', 'k:start-0', 'k:z-base', 'k:bg-inset');
      expect(firstHeader).toHaveAttribute('data-sticky-column', 'start');

      const firstRowCells = screen.getAllByRole('row')[1]?.querySelectorAll('td');
      expect(firstRowCells?.[0]).toHaveClass(
        'k:sticky',
        'k:start-0',
        'k:z-base',
        'k:bg-surface',
      );
      expect(firstRowCells?.[0]).toHaveAttribute('data-sticky-column', 'start');
      expect(firstRowCells?.[1]).not.toHaveClass('k:sticky');
    } finally {
      globalThis.ResizeObserver = OriginalResizeObserver;
    }
  });

  it('溢出时斑马纹首列的实色背景跟随行', () => {
    const OriginalResizeObserver = globalThis.ResizeObserver;
    let resizeCallback: (() => void) | null = null;
    globalThis.ResizeObserver = class {
      constructor(callback: () => void) {
        resizeCallback = callback;
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver;

    try {
      render(<Table columns={columns} data={people} isStriped label="Team" />);
      const scroller = document.querySelector('[data-slot="table-scroll"]') as HTMLElement;
      setScrollMetrics(scroller, 900, 480);
      act(() => {
        resizeCallback?.();
      });

      const rows = screen.getAllByRole('row').slice(1);
      const firstRowCell = rows[0]?.querySelectorAll('td')[0];
      const secondRowCell = rows[1]?.querySelectorAll('td')[0];
      expect(firstRowCell).toHaveClass('k:sticky', 'k:bg-surface');
      expect(secondRowCell).toHaveClass('k:sticky', 'k:bg-inset');
    } finally {
      globalThis.ResizeObserver = OriginalResizeObserver;
    }
  });

  it('children 模式横向溢出时同样成为可聚焦的命名 region', () => {
    const OriginalResizeObserver = globalThis.ResizeObserver;
    let resizeCallback: (() => void) | null = null;
    globalThis.ResizeObserver = class {
      constructor(callback: () => void) {
        resizeCallback = callback;
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver;

    try {
      render(
        <Table label="Manual composition">
          <TableHeader>
            <TableRow>
              <TableHeaderCell>Name</TableHeaderCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell>Ada</TableCell>
            </TableRow>
          </TableBody>
        </Table>,
      );
      const scroller = document.querySelector('[data-slot="table-scroll"]') as HTMLElement;
      expect(scroller).not.toHaveAttribute('tabindex');
      expect(scroller).not.toHaveAttribute('role');

      setScrollMetrics(scroller, 900, 480);
      act(() => {
        resizeCallback?.();
      });

      expect(scroller).toHaveAttribute('tabindex', '0');
      expect(scroller).toHaveAttribute('role', 'region');
      expect(scroller).toHaveAttribute('aria-label', 'Manual composition');
      expect(scroller).toHaveAttribute('data-overflowing', 'true');
      expect(screen.getByRole('columnheader', { name: 'Name' })).toHaveClass(
        'k:first:sticky',
        'k:first:start-0',
        'k:first:z-20',
      );
      expect(screen.getByRole('cell', { name: 'Ada' })).toHaveClass(
        'k:first:sticky',
        'k:first:start-0',
        'k:first:bg-surface',
      );
    } finally {
      globalThis.ResizeObserver = OriginalResizeObserver;
    }
  });

  it('density、dividers、striped、hover 与 aria-rowindex 生效', () => {
    render(
      <Table
        columns={columns}
        data={people}
        density="compact"
        dividers="grid"
        isStriped
        hasHover
        label="Team"
        rowIndexStart={21}
      />,
    );

    const headers = screen.getAllByRole('columnheader');
    expect(headers[0]).toHaveClass('k:px-2', 'k:py-1', 'k:text-xs', 'k:border-b', 'k:border-r');

    const rows = screen.getAllByRole('row').slice(1);
    expect(rows[0]).toHaveAttribute('aria-rowindex', '21');
    expect(rows[1]).toHaveAttribute('aria-rowindex', '22');
    expect(rows[1]).toHaveClass('k:bg-inset');
    expect(rows[0]).toHaveClass('k:hover:bg-hover');
  });

  it('children 模式渲染自定义 section，并透传密度与分隔线', () => {
    render(
      <Table density="spacious" dividers="columns" label="Custom">
        <TableHeader>
          <TableRow>
            <TableHeaderCell>Name</TableHeaderCell>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>Ada</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );

    expect(screen.getByRole('columnheader', { name: 'Name' })).toHaveClass(
      'k:px-4',
      'k:py-3',
      'k:border-r',
    );
    expect(screen.getByRole('cell', { name: 'Ada' })).toHaveClass(
      'k:px-4',
      'k:py-3',
      'k:border-r',
    );
  });
});
