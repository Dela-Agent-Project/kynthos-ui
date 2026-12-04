import { useMemo, useState } from 'react';
import { Badge, Button, SearchInput } from '@kynthos/ui';
import { componentDocMetas } from '@/docs/registry';
import { ComponentsLayout } from '@/docs/shell';
import {
  CATEGORY_LABELS,
  type ComponentCategory,
  type ComponentStatus,
  type DocMeta,
} from '@/docs/types';
import { Link } from '@/lib/router';

const CATEGORY_ORDER: ComponentCategory[] = [
  'controls',
  'forms',
  'overlays',
  'feedback',
  'display',
  'layout',
];

const STATUS_LABELS: Record<ComponentStatus, string> = {
  stable: 'Stable',
  new: 'New',
  experimental: 'Experimental',
};

const STATUS_TONES: Record<ComponentStatus, 'neutral' | 'accent' | 'warning'> = {
  stable: 'neutral',
  new: 'accent',
  experimental: 'warning',
};

const FILTERS: ReadonlyArray<{ id: 'all' | ComponentCategory; label: string }> = [
  { id: 'all', label: 'All' },
  ...CATEGORY_ORDER.map((category) => ({ id: category, label: CATEGORY_LABELS[category] })),
];

const TOTAL_COUNT = componentDocMetas.length;

const CATEGORY_COUNTS = new Map<ComponentCategory, number>(
  CATEGORY_ORDER.map((category) => [
    category,
    componentDocMetas.filter((doc) => doc.category === category).length,
  ]),
);

function matches(doc: DocMeta, needle: string): boolean {
  if (needle.length === 0) return true;
  return (
    doc.title.toLowerCase().includes(needle) ||
    doc.name.toLowerCase().includes(needle) ||
    doc.slug.includes(needle)
  );
}

export function ComponentsPage() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | ComponentCategory>('all');

  const groups = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return CATEGORY_ORDER.map((id) => ({
      id,
      label: CATEGORY_LABELS[id],
      docs: componentDocMetas
        .filter((doc) => doc.category === id)
        .filter((doc) => matches(doc, needle))
        .sort((a, b) => a.title.localeCompare(b.title, 'en')),
    })).filter((group) => (category === 'all' || group.id === category) && group.docs.length > 0);
  }, [query, category]);

  const trimmed = query.trim();
  const visibleCount = groups.reduce((total, group) => total + group.docs.length, 0);

  return (
    <ComponentsLayout>
      <h1 className="k:text-5xl k:font-semibold k:leading-tight k:tracking-tight">Components</h1>
      <p className="k:mt-3 k:max-w-2xl k:text-base k:leading-relaxed k:text-ink-2">
        {TOTAL_COUNT} components across {CATEGORY_ORDER.length} categories. Every entry opens a page
        with live examples, props, states, accessibility notes, and theming hooks.
      </p>

      <div className="k:mt-6 k:flex k:flex-col k:gap-3 k:lg:flex-row k:lg:items-center k:lg:justify-between">
        <SearchInput
          aria-label="Search components"
          placeholder="Search components…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          // 输入框本身只有 32px；手机把可点高度抬到 40px，桌面保持原样。
          className="k:w-full k:sm:max-w-xs"
          inputClassName="k:min-h-10 k:lg:min-h-0"
        />
        <div role="group" aria-label="Filter by category" className="k:flex k:flex-wrap k:gap-1">
          {FILTERS.map((filter) => (
            <Button
              key={filter.id}
              type="button"
              size="xs"
              // 24px 的筛选按钮在手机上太窄，整行抬到 40px；lg 恢复紧凑档。
              className="k:min-h-10 k:lg:min-h-0"
              variant={category === filter.id ? 'secondary' : 'ghost'}
              aria-pressed={category === filter.id}
              onClick={() => setCategory(filter.id)}
            >
              {filter.label}
              {/* 选中态按钮的底色是 hover-strong，ink-3 在上面只有 4.2:1；计数用 ink-2。 */}
              <span className="k:font-mono k:text-2xs k:text-ink-2">
                {filter.id === 'all' ? TOTAL_COUNT : CATEGORY_COUNTS.get(filter.id) ?? 0}
              </span>
            </Button>
          ))}
        </div>
      </div>

      <p role="status" className="k:mt-4 k:text-sm k:text-ink-3">
        {visibleCount} of {TOTAL_COUNT} components shown.
      </p>

      {groups.length === 0 ? (
        <div className="k:mt-6 k:rounded-card k:border k:border-line k:bg-surface k:px-4 k:py-5">
          <p className="k:text-sm k:text-ink">
            No components match{trimmed.length > 0 ? ` “${trimmed}”` : ''}.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="k:mt-2 k:min-h-10 k:lg:min-h-0"
            onClick={() => {
              setQuery('');
              setCategory('all');
            }}
          >
            Clear filters
          </Button>
        </div>
      ) : (
        <div className="k:mt-6 k:grid k:gap-10">
          {groups.map((group) => (
            <section key={group.id} aria-labelledby={`category-${group.id}`}>
              <div className="k:flex k:items-baseline k:gap-2 k:border-b k:border-line k:pb-2">
                <h2
                  id={`category-${group.id}`}
                  className="k:text-lg k:font-semibold k:tracking-tight"
                >
                  {group.label}
                </h2>
                <span className="k:font-mono k:text-xs k:text-ink-3">{group.docs.length}</span>
              </div>
              <ul className="k:mt-2 k:grid k:grid-cols-2 k:gap-x-8 k:sm:grid-cols-3">
                {group.docs.map((doc) => (
                  <li key={doc.slug}>
                    <Link
                      to={`/components/${doc.slug}`}
                      className="k:group k:flex k:min-h-10 k:items-center k:gap-2 k:border-b k:border-line k:text-sm k:transition-colors k:duration-fast k:motion-reduce:transition-none"
                    >
                      <span className="k:min-w-0 k:truncate k:text-ink-2 k:group-hover:text-ink">
                        {doc.title}
                      </span>
                      {doc.status === 'stable' ? null : (
                        <Badge tone={STATUS_TONES[doc.status]} size="2xs" className="k:ml-auto">
                          {STATUS_LABELS[doc.status]}
                        </Badge>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      <p className="k:mt-10 k:text-sm k:text-ink-2">
        New to Kynthos?{' '}
        <Link to="/installation" className="k:text-accent-ink k:hover:underline">
          Read the installation guide
        </Link>
        .
      </p>
    </ComponentsLayout>
  );
}
