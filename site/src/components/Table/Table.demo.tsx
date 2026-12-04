import { useMemo, useState } from 'react';
import { Badge, Button, Table, TableBody, TableCell, TableFooter, TableHeader, TableHeaderCell, TableRow, pixel } from '@kynthos/ui';
import type { DemoEntry } from '@/docs/types';
import type { TableColumn, TableSort } from '@kynthos/ui';

interface Assignment extends Record<string, unknown> {
  id: string;
  course: string;
  title: string;
  due: string;
  points: number;
}

const assignments: Assignment[] = [
  { id: 'a1', course: 'CS 210', title: 'Process scheduler lab', due: 'Oct 14', points: 100 },
  { id: 'a2', course: 'CS 210', title: 'Virtual memory write-up', due: 'Oct 21', points: 60 },
  { id: 'a3', course: 'MA 152', title: 'Problem set 6', due: 'Oct 17', points: 40 },
  { id: 'a4', course: 'EN 101', title: 'Annotated bibliography', due: 'Oct 24', points: 25 },
  { id: 'a5', course: 'CS 310', title: 'Database normal forms', due: 'Oct 28', points: 80 },
];

const columns: TableColumn<Assignment>[] = [
  { key: 'course', header: 'Course', width: pixel(110) },
  { key: 'title', header: 'Assignment' },
  { key: 'due', header: 'Due', width: pixel(100) },
];

function BasicDemo() {
  return (
    <div className="k:w-full">
      <Table columns={columns} data={assignments} idKey="id" label="Assignments" />
      {/* 手机框内可用宽度约 309px，三列仍可能略超；提示只在窄屏出现。 */}
      <p className="k:mt-2 k:text-xs k:text-ink-3 k:lg:hidden">
        Swipe horizontally to see all columns.
      </p>
    </div>
  );
}

function SelectionSortPaginationDemo() {
  const [selectedKeys, setSelectedKeys] = useState<string[]>(['a2']);
  const [sort, setSort] = useState<TableSort | null>({ direction: 'asc', sortKey: 'due' });
  const [page, setPage] = useState(1);
  const pageSize = 3;

  const sorted = useMemo(() => {
    if (sort == null) return assignments;
    return [...assignments].sort((left, right) => {
      const leftValue = left[sort.sortKey as keyof Assignment];
      const rightValue = right[sort.sortKey as keyof Assignment];
      const comparison = String(leftValue).localeCompare(String(rightValue));
      return sort.direction === 'asc' ? comparison : -comparison;
    });
  }, [sort]);

  const pageItems = sorted.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="k:w-full">
      <Table
        columns={columns.map((column) => ({ ...column, sortable: true }))}
        data={pageItems}
        idKey="id"
        label="Assignments with selection, sorting and pagination"
        onSortChange={setSort}
        pagination={{ page, pageSize, totalItems: assignments.length, onPageChange: setPage }}
        rowCount={assignments.length}
        rowIndexStart={(page - 1) * pageSize + 1}
        selection={{
          selectedKeys,
          onSelectionChange: setSelectedKeys,
          getRowLabel: (item, index) => `Select ${item.title} (row ${index + 1})`,
        }}
        sort={sort}
      />
      <p className="k:mt-2 k:text-xs k:text-ink-3 k:lg:hidden">
        Swipe horizontally to see all columns.
      </p>
      <p className="k:mt-2 k:text-xs k:text-ink-3">
        Selected {selectedKeys.length} of {assignments.length}. Sorting and paging are controlled by
        the demo; the table only reports the requested change.
      </p>
    </div>
  );
}

function CompactDemo() {
  return (
    <div className="k:w-full">
      <Table
        columns={columns}
        data={assignments}
        density="compact"
        dividers="grid"
        hasHover
        isStriped
        label="Compact assignment list"
        textOverflow="truncate"
      />
    </div>
  );
}

function EmptyDemo() {
  return (
    <div className="k:w-full">
      <Table
        columns={columns}
        data={[]}
        emptyState={
          <div className="k:flex k:flex-col k:items-center k:gap-2 k:p-6">
            <p className="k:text-sm k:font-medium k:text-ink">No assignments match this filter</p>
            <Button size="sm" variant="outline">
              Clear filters
            </Button>
          </div>
        }
        label="Filtered assignments"
      />
    </div>
  );
}

function ManualDemo() {
  return (
    <div className="k:w-full">
      <Table density="spacious" label="Manual composition">
        <TableHeader>
          <TableRow>
            <TableHeaderCell>Course</TableHeaderCell>
            <TableHeaderCell>Assignment</TableHeaderCell>
            <TableHeaderCell align="end">Status</TableHeaderCell>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>CS 210</TableCell>
            <TableCell>Process scheduler lab</TableCell>
            <TableCell align="end">
              <Badge tone="success">Graded</Badge>
            </TableCell>
          </TableRow>
          <TableRow>
            <TableCell>MA 152</TableCell>
            <TableCell>Problem set 6</TableCell>
            <TableCell align="end">
              <Badge tone="warning">Due soon</Badge>
            </TableCell>
          </TableRow>
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell colSpan={3}>2 of 5 assignments</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </div>
  );
}

const demos: DemoEntry[] = [
  {
    id: 'table-basic',
    title: 'Data mode',
    description:
      'Pass rows and column definitions; the table renders the colgroup, header, body and empty state for you.',
    render: BasicDemo,
  },
  {
    id: 'table-selection-sort-pagination',
    title: 'Selection, sorting and pagination',
    description:
      'All three are controlled: the table reports the requested row keys, sort direction and page, and the caller decides what to render.',
    render: SelectionSortPaginationDemo,
  },
  {
    id: 'table-compact',
    title: 'Compact grid',
    description:
      'Compact density, grid dividers, striping and hover for dense operational data; textOverflow truncates long values.',
    render: CompactDemo,
  },
  {
    id: 'table-empty',
    title: 'Empty state',
    description:
      'Zero rows keep the header and column widths stable while a full-width cell explains the absence.',
    render: EmptyDemo,
  },
  {
    id: 'table-manual',
    title: 'Manual composition',
    description:
      'Compose TableHeader, TableBody, TableFooter, TableRow and the cell components when the data shape does not fit the columns API.',
    render: ManualDemo,
  },
];

export { demos };
