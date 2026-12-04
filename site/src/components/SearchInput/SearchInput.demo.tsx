import { useId, useState } from 'react';
import type { DemoEntry } from '@/docs/types';
import { Field, SearchInput } from '@kynthos/ui';


function StandaloneDemo() {
  const [query, setQuery] = useState('');

  return (
    <div className="k:grid k:max-w-sm k:gap-2">
      <SearchInput
        aria-label="Search courses"
        placeholder="Search courses"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <p role="status" className="k:text-xs k:text-ink-3">
        {query ? `Searching for "${query}".` : 'Type to search the course catalogue.'}
      </p>
    </div>
  );
}

function FieldDemo() {
  return (
    <div className="k:max-w-sm">
      <Field label="Search students" hint="Matches a name or a student ID.">
        <SearchInput placeholder="Name or student ID" />
      </Field>
    </div>
  );
}

function StatesDemo() {
  // 明暗两帧各挂载一次；useId 保证错误说明 id 在两帧里不重复。
  const errorId = useId();
  return (
    <div className="k:grid k:max-w-sm k:gap-3">
      <SearchInput aria-label="Search archived courses" placeholder="Archived courses" disabled />
      <SearchInput aria-label="Search the read-only catalogue" defaultValue="CS 101" readOnly />
      <div className="k:grid k:gap-1.5">
        <SearchInput
          aria-label="Search with an invalid query"
          aria-describedby={errorId}
          aria-invalid="true"
          defaultValue="??"
        />
        <p id={errorId} className="k:text-xs k:text-danger-ink">
          Enter at least two letters.
        </p>
      </div>
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'standalone',
    title: 'Standalone search',
    description:
      'The root takes the available width, the magnifier is decorative, and the real input keeps type="search". className goes to the root; use inputClassName only when the input itself needs a style override.',
    render: StandaloneDemo,
  },
  {
    id: 'field',
    title: 'Inside a Field',
    description:
      'The visible Field label names the input through htmlFor and aria-labelledby, and the hint text joins aria-describedby, so the icon never has to carry meaning.',
    render: FieldDemo,
  },
  {
    id: 'states',
    title: 'Disabled, read-only, and invalid',
    description:
      'The same field in its unavailable states: disabled removes the input from the Tab order, readOnly keeps the text selectable without editing, and aria-invalid switches the control border and shadow to danger while the message remains outside the input.',
    render: StatesDemo,
  },
];
