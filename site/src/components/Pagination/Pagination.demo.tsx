import { useState } from 'react';
import { Pagination } from '@kynthos/ui';
import type { DemoEntry } from '@/docs/types';

// 页码窗口：受控页码，读数与页码同步。
function PagesDemo() {
  const [page, setPage] = useState(4);
  return (
    <div className="k:grid k:w-full k:gap-3">
      <Pagination page={page} totalItems={248} pageSize={20} onChange={setPage} />
      <p role="status" className="k:text-xs k:text-ink-3">
        Page {page} of {Math.ceil(248 / 20)}
      </p>
    </div>
  );
}

// 读数变体：count / compact / none 并排。
function ReadoutsDemo() {
  const [count, setCount] = useState(3);
  const [compact, setCompact] = useState(2);
  const [plain, setPlain] = useState(1);
  return (
    <div className="k:grid k:w-full k:gap-4">
      <Pagination page={count} totalItems={95} pageSize={10} variant="count" onChange={setCount} />
      <Pagination page={compact} totalPages={8} variant="compact" hasFirstLast onChange={setCompact} />
      <Pagination page={plain} totalPages={4} variant="none" onChange={setPlain} />
    </div>
  );
}

// 每页条数、页码输入框与点指示器。
function VariantsDemo() {
  const [page, setPage] = useState(2);
  const [pageSize, setPageSize] = useState(25);
  const totalItems = 320;
  return (
    // 演示帧只有半栏宽，窄视口下点阵仍可能超过可用宽度。可聚焦的横向滚动
    // 容器保证内容能完整看到，而不是被外层的 overflow-hidden 裁掉。
    <div
      aria-label="Pagination variants"
      className="k:w-full k:overflow-x-auto k:rounded-control k:p-1 k:outline-none k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:-outline-offset-2 k:focus-visible:outline-accent"
      role="group"
      tabIndex={0}
    >
      <div className="k:grid k:w-full k:gap-4">
        <Pagination
          page={page}
          totalItems={totalItems}
          pageSize={pageSize}
          pageSizeOptions={[10, 25, 50]}
          onPageSizeChange={setPageSize}
          onChange={setPage}
          variant="count"
        />
        <Pagination page={page} totalPages={Math.ceil(totalItems / pageSize)} variant="input" onChange={setPage} />
        <Pagination page={page} totalPages={Math.ceil(totalItems / pageSize)} variant="dots" onChange={setPage} />
      </div>
    </div>
  );
}

// 尺寸与禁用。
function StatesDemo() {
  return (
    <div className="k:grid k:w-full k:gap-3">
      <Pagination page={2} totalPages={6} size="sm" onChange={() => {}} />
      <Pagination page={2} totalPages={6} isDisabled onChange={() => {}} />
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'pages',
    title: 'Numbered pages',
    description:
      'The page window keeps the first and last page and collapses the middle into an ellipsis. The current page is marked with aria-current="page".',
    render: PagesDemo,
  },
  {
    id: 'readouts',
    title: 'Range, compact and prev/next only',
    description:
      'count reads the visible item range, compact reads "Page X of Y" and can add first/last buttons, none keeps only prev/next.',
    render: ReadoutsDemo,
  },
  {
    id: 'variants',
    title: 'Page size, page box and dots',
    description:
      'The native per-page selector reports the new size and returns to page 1. The page box clamps on Enter or blur. Dots keep a 24px hit area around a 10px mark and wrap in narrow frames; this example is a focusable horizontal scroller when the container is still too narrow.',
    render: VariantsDemo,
  },
  {
    id: 'states',
    title: 'Sizes and disabled',
    description: 'sm drops to 28px controls; disabled dims everything to the inset surface and blocks every control.',
    render: StatesDemo,
  },
];
