import { SlidersHorizontal } from 'lucide-react';
import { useRef, useState } from 'react';
import type { DemoEntry } from '@/docs/types';
import { Button, Popover, PopoverClose, PopoverContent, PopoverTrigger } from '@kynthos/ui';


type CourseType = 'lecture' | 'lab' | 'seminar';

const termOptions = [
  { value: 'all', label: 'All terms' },
  { value: 'fall-2026', label: 'Fall 2026' },
  { value: 'spring-2026', label: 'Spring 2026' },
] as const;

const courseTypes: { value: CourseType; label: string }[] = [
  { value: 'lecture', label: 'Lecture' },
  { value: 'lab', label: 'Lab' },
  { value: 'seminar', label: 'Seminar' },
];

const defaultTypes: CourseType[] = ['lecture', 'lab'];

interface FilterValue {
  term: string;
  types: CourseType[];
}

const defaultFilter: FilterValue = { term: 'all', types: defaultTypes };

// 原生 select 用与 Input 相同的边框、高度与焦点环，保持控件词汇一致。
const selectClass =
  'k:h-control-sm k:w-full k:rounded-control k:border k:border-line-control k:bg-field k:px-2 k:text-sm k:text-ink k:outline-none k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent';

function summarize(term: string, types: CourseType[]): string {
  const termLabel = termOptions.find((option) => option.value === term)?.label ?? 'All terms';
  const typeLabels = courseTypes
    .filter((type) => types.includes(type.value))
    .map((type) => type.label);
  return `${termLabel} · ${typeLabels.length > 0 ? typeLabels.join(', ') : 'No course types'}`;
}

function CourseFilterDemo() {
  const [open, setOpen] = useState(false);
  const [term, setTerm] = useState<string>(defaultFilter.term);
  const [types, setTypes] = useState<CourseType[]>(defaultFilter.types);
  const [applied, setApplied] = useState<FilterValue>(defaultFilter);
  // Apply 先改 ref 再触发关闭，关闭回调据此保留新值；Esc 与点外部则回滚未应用的改动。
  const appliedRef = useRef<FilterValue>(defaultFilter);

  function toggleType(value: CourseType, checked: boolean) {
    setTypes((current) =>
      checked ? [...current, value] : current.filter((item) => item !== value),
    );
  }

  function reset() {
    setTerm(defaultFilter.term);
    setTypes(defaultFilter.types);
  }

  function apply() {
    const next = { term, types };
    appliedRef.current = next;
    setApplied(next);
  }

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (!nextOpen) {
      setTerm(appliedRef.current.term);
      setTypes(appliedRef.current.types);
    }
  }

  return (
    <div className="k:grid k:justify-start k:gap-2">
      <Popover open={open} onOpenChange={handleOpenChange}>
        <PopoverTrigger asChild>
          <Button variant="outline">
            <SlidersHorizontal className="k:size-3.5" aria-hidden="true" />
            Filters
          </Button>
        </PopoverTrigger>
        <PopoverContent aria-label="Course filters" className="k:grid k:gap-3">
          <div className="k:grid k:gap-1">
            <p className="k:text-sm k:font-medium k:text-ink">Filter courses</p>
            <p className="k:text-xs k:text-ink-3">
              Narrows the course list for the current term. Nothing changes until you apply.
            </p>
          </div>
          <label className="k:grid k:gap-1 k:text-xs k:font-medium k:text-ink-2">
            Term
            <select
              className={selectClass}
              value={term}
              onChange={(event) => setTerm(event.target.value)}
            >
              {termOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <fieldset className="k:grid k:gap-1.5">
            <legend className="k:mb-1 k:text-xs k:font-medium k:text-ink-2">Course type</legend>
            {courseTypes.map((type) => (
              <label key={type.value} className="k:flex k:items-center k:gap-2 k:text-sm k:text-ink">
                <input
                  type="checkbox"
                  className="k:size-3.5 k:accent-accent"
                  checked={types.includes(type.value)}
                  onChange={(event) => toggleType(type.value, event.target.checked)}
                />
                {type.label}
              </label>
            ))}
          </fieldset>
          <div className="k:flex k:items-center k:justify-end k:gap-2">
            <Button variant="ghost" size="sm" onClick={reset}>
              Reset
            </Button>
            <PopoverClose asChild>
              <Button size="sm" onClick={apply}>
                Apply
              </Button>
            </PopoverClose>
          </div>
        </PopoverContent>
      </Popover>
      <p className="k:text-xs k:text-ink-3" role="status">
        Filtering: {summarize(applied.term, applied.types)}
      </p>
    </div>
  );
}

// 关闭按钮、固定宽度与内边距、非自动聚焦的被动面板。
function DepthDemo() {
  return (
    <div className="k:flex k:flex-wrap k:items-start k:gap-3">
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline">Keyboard shortcuts</Button>
        </PopoverTrigger>
        <PopoverContent label="Keyboard shortcuts" width={360} padding={3} hasCloseButton>
          <p className="k:text-sm k:text-ink">
            The corner X closes this panel; width and padding come from the props.
          </p>
        </PopoverContent>
      </Popover>
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="ghost">Passive hint</Button>
        </PopoverTrigger>
        <PopoverContent label="About this column" hasAutoFocus={false} hasLightDismiss={false}>
          <p className="k:text-sm k:text-ink">
            Focus stays on the trigger, and an outside click will not close this panel; use the
            trigger or Escape.
          </p>
        </PopoverContent>
      </Popover>
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'course-filters',
    title: 'Course filters',
    description:
      'Opening moves focus to the first control inside (the term select). Escape closes the panel and returns focus to Filters, as does clicking Apply; Apply also updates the summary, while Reset only restores the defaults.',
    portal: true,
    openVia: 'click',
    render: CourseFilterDemo,
  },
  {
    id: 'depth',
    title: 'Close button, sizing and dismissal',
    description:
      'The first panel adds a corner close button with a custom width and padding. The second keeps focus on the trigger and ignores outside clicks while Escape still works.',
    portal: true,
    openVia: 'click',
    render: DepthDemo,
  },
];
