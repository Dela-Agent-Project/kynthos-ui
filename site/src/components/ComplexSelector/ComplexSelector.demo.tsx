import type { DemoEntry } from '@/docs/types';
import { ComplexSelector } from '@kynthos/ui';
import { useEffect, useState } from 'react';

const people = [
  'Alice Chen',
  'Bruno Silva',
  'Chen Wei',
  'Dana Park',
  'Eli Novak',
  'Fatima Haddad',
  'Grace Kim',
  'Hiro Tanaka',
];

function AsyncMultiSelectDemo() {
  const [selected, setSelected] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<string[]>(people);
  const [isSearching, setIsSearching] = useState(false);

  // 模拟异步搜索：输入变化后延迟返回过滤结果。
  useEffect(() => {
    setIsSearching(true);
    const timeout = setTimeout(() => {
      const needle = query.trim().toLowerCase();
      setResults(people.filter((person) => person.toLowerCase().includes(needle)));
      setIsSearching(false);
    }, 300);
    return () => clearTimeout(timeout);
  }, [query]);

  return (
    <div className="k:w-full k:max-w-sm">
      <ComplexSelector
        changeAction={() => new Promise<void>((resolve) => setTimeout(resolve, 400))}
        description="Search by name; selections are summarized in the trigger."
        label="Reviewers"
        onChange={setSelected}
        placeholder="Select reviewers"
        triggerLabel={
          selected.length === 0
            ? undefined
            : selected.length === 1
              ? selected[0]
              : `${selected.length} reviewers`
        }
        value={selected}
      >
        {(value, commit, close, state) => (
          <div className="k:flex k:flex-col k:gap-3">
            <input
              aria-label="Search people"
              autoFocus
              className="k:h-control-sm k:rounded-control k:border k:border-line-control k:bg-field k:px-2 k:text-sm k:text-ink"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search people"
              type="search"
              value={query}
            />
            {isSearching ? (
              <p className="k:text-xs k:text-ink-3" role="status">
                Searching…
              </p>
            ) : (
              <ul className="k:m-0 k:flex k:max-h-48 k:list-none k:flex-col k:gap-1 k:overflow-auto k:p-0">
                {results.map((person) => {
                  const checked = value.includes(person);
                  return (
                    <li key={person}>
                      <label className="k:flex k:cursor-pointer k:items-center k:gap-2 k:rounded-chip k:px-1 k:py-1 k:text-sm k:text-ink k:hover:bg-hover">
                        <input
                          checked={checked}
                          onChange={(event) =>
                            commit(
                              event.target.checked
                                ? [...value, person]
                                : value.filter((entry) => entry !== person),
                            )
                          }
                          type="checkbox"
                        />
                        {person}
                      </label>
                    </li>
                  );
                })}
                {results.length === 0 ? (
                  <li className="k:px-1 k:py-2 k:text-xs k:text-ink-3">No matches.</li>
                ) : null}
              </ul>
            )}
            <div className="k:flex k:items-center k:justify-between k:gap-2">
              <span className="k:text-xs k:text-ink-3">
                {value.length === 0 ? 'No one selected' : `${value.length} selected`}
                {state.isBusy ? ' · saving' : ''}
              </span>
              <button
                className="k:h-control-sm k:rounded-control k:bg-accent k:px-2.5 k:text-xs k:font-medium k:text-on-accent"
                onClick={close}
                type="button"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </ComplexSelector>
    </div>
  );
}

function StatusDemo() {
  const [owner, setOwner] = useState('Unassigned');
  return (
    <div className="k:w-full k:max-w-sm">
      <ComplexSelector
        label="Owner"
        onChange={setOwner}
        status={{ message: 'Only one owner is allowed per task', type: 'warning' }}
        triggerLabel={owner}
        value={owner}
      >
        {(value, commit, close) => (
          <div className="k:flex k:flex-col k:gap-1">
            {['Unassigned', 'Alice Chen', 'Bruno Silva'].map((person) => (
              <button
                aria-pressed={value === person}
                className="k:rounded-chip k:px-2 k:py-1.5 k:text-start k:text-sm k:text-ink k:hover:bg-hover k:aria-pressed:bg-selected"
                key={person}
                onClick={() => {
                  commit(person);
                  close();
                }}
                type="button"
              >
                {person}
              </button>
            ))}
          </div>
        )}
      </ComplexSelector>
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'async-multi',
    title: 'Async search and multi-select',
    description:
      'The render prop owns the search, the multi-select list, and the selected summary; the shell owns the field, popup, and busy flow.',
    render: AsyncMultiSelectDemo,
  },
  {
    id: 'status',
    title: 'Validation status',
    description: 'A status message is announced and the trigger gets aria-invalid when the type is error.',
    render: StatusDemo,
  },
];
