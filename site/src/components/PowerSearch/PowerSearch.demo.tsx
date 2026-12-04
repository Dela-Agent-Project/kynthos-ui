import type { DemoEntry } from '@/docs/types';
import { PowerSearch, type PowerSearchConfig, type PowerSearchFilter } from '@kynthos/ui';
import { useMemo, useState } from 'react';

const config: PowerSearchConfig = {
  name: 'Assignments',
  contentSearchFieldKey: 'text',
  fields: [
    {
      key: 'status',
      label: 'Status',
      defaultOperator: 'is',
      operators: [
        {
          key: 'is',
          label: 'is',
          value: {
            type: 'enum',
            values: [
              { label: 'Open', value: 'open' },
              { label: 'Submitted', value: 'submitted' },
              { label: 'Graded', value: 'graded' },
            ],
          },
        },
      ],
    },
    {
      key: 'title',
      label: 'Title',
      typeaheadAliases: ['name', 'assignment'],
      operators: [{ key: 'contains', label: 'contains', value: { type: 'string' } }],
    },
    {
      key: 'points',
      label: 'Points',
      operators: [{ key: 'at_least', label: 'is at least', value: { type: 'integer', minValue: 0, units: 'pts' } }],
    },
    {
      key: 'text',
      label: 'Any text',
      operators: [{ key: 'contains', label: 'contains', value: { type: 'string' } }],
    },
  ],
};

const rows = [
  { title: 'Linear algebra problem set', status: 'open', points: 50, text: 'eigenvalues and eigenvectors' },
  { title: 'Operating systems lab', status: 'submitted', points: 30, text: 'scheduler and memory' },
  { title: 'Compilers final project', status: 'graded', points: 100, text: 'parser and code generation' },
  { title: 'Discrete math quiz', status: 'graded', points: 20, text: 'graphs and proofs' },
];

function matches(filter: PowerSearchFilter, row: (typeof rows)[number]): boolean {
  const field = rows.length > 0 ? filter.field : '';
  if (field === 'status' && filter.value.type === 'enum') return row.status === filter.value.value;
  if (field === 'title' && filter.value.type === 'string') {
    return row.title.toLowerCase().includes(filter.value.value.toLowerCase());
  }
  if (field === 'points' && filter.value.type === 'integer') return row.points >= filter.value.value;
  if (field === 'text' && filter.value.type === 'string') {
    const needle = filter.value.value.toLowerCase();
    return `${row.title} ${row.text}`.toLowerCase().includes(needle);
  }
  return true;
}

function ResultListDemo() {
  const [filters, setFilters] = useState<PowerSearchFilter[]>([]);
  const result = useMemo(
    () => rows.filter((row) => filters.every((filter) => matches(filter, row))),
    [filters],
  );

  return (
    <div className="k:flex k:w-full k:flex-col k:gap-3">
      <PowerSearch
        config={config}
        filters={filters}
        onChange={(next) => setFilters([...next])}
        placeholder="Filter assignments…"
        resultCount={result.length}
      />
      <ul className="k:m-0 k:flex k:list-none k:flex-col k:gap-1 k:p-0">
        {result.map((row) => (
          <li
            className="k:flex k:items-center k:justify-between k:gap-3 k:rounded-chip k:border k:border-line k:px-2.5 k:py-1.5 k:text-sm"
            key={row.title}
          >
            <span className="k:min-w-0 k:truncate k:text-ink">{row.title}</span>
            <span className="k:shrink-0 k:text-xs k:text-ink-3">
              {row.status} · {row.points} pts
            </span>
          </li>
        ))}
        {result.length === 0 ? (
          <li className="k:py-2 k:text-sm k:text-ink-3">No assignments match these filters.</li>
        ) : null}
      </ul>
    </div>
  );
}

function PresetDemo() {
  const [filters, setFilters] = useState<PowerSearchFilter[]>([
    { field: 'status', operator: 'is', value: { type: 'enum', value: 'open' } },
  ]);
  return (
    <div className="k:w-full">
      <PowerSearch config={config} filters={filters} onChange={(next) => setFilters([...next])} />
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'results',
    title: 'Filters drive a result list',
    description:
      'The bar reports each change; the page owns the query and applies the same filters to its data.',
    render: ResultListDemo,
  },
  {
    id: 'preset',
    title: 'Starting from a preset',
    description: 'Filters are fully controlled, so a page can open with a saved query already applied.',
    render: PresetDemo,
  },
];
