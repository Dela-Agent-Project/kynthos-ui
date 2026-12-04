import { useId, useState } from 'react';
import type { DemoEntry } from '@/docs/types';
import { Field, Select, SelectContent, SelectEmpty, SelectGroup, SelectItem, SelectLabel, SelectSearch, SelectSeparator, SelectTrigger, SelectValue } from '@kynthos/ui';


// 受控的课程选择：分组、分隔线与一个禁用项都在现场，当前值写在下方，
// 方便看到 value/onValueChange 的闭环。演示只用原生元素，不依赖其他组件。
function CoursePickerDemo() {
  // 空字符串代表未选择：Radix 用 '' 与 undefined 一样显示 placeholder，
  // 始终传 value 让演示保持受控，不会在选中后变成非受控。
  const [course, setCourse] = useState('');
  const labelId = useId();

  return (
    <div className="k:grid k:max-w-xs k:gap-2">
      <span id={labelId} className="k:text-sm k:font-medium k:text-ink">
        Course
      </span>
      <Select value={course} onValueChange={setCourse}>
        <SelectTrigger aria-labelledby={labelId}>
          <SelectValue placeholder="Choose a course" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Computer science</SelectLabel>
            <SelectItem value="algorithms">Algorithms</SelectItem>
            <SelectItem value="operating-systems">Operating systems</SelectItem>
            <SelectItem value="databases" disabled>
              Databases (registration closed)
            </SelectItem>
          </SelectGroup>
          <SelectSeparator />
          <SelectGroup>
            <SelectLabel>Mathematics</SelectLabel>
            <SelectItem value="linear-algebra">Linear algebra</SelectItem>
            <SelectItem value="probability">Probability</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
      <p role="status" className="k:text-xs k:text-ink-3">
        Current value: {course || '(none)'}
      </p>
    </div>
  );
}

// 关闭态的尺寸与错误/禁用形态：与 Input 同一套高度档和边界 token。
function TriggerStatesDemo() {
  const errorId = useId();

  return (
    <div className="k:grid k:max-w-xs k:gap-2">
      <Select>
        <SelectTrigger aria-label="Small select" size="sm">
          <SelectValue placeholder="sm: 28px tall" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="a">Option A</SelectItem>
        </SelectContent>
      </Select>
      <Select>
        <SelectTrigger aria-label="Medium select">
          <SelectValue placeholder="md: 32px tall, the default" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="a">Option A</SelectItem>
        </SelectContent>
      </Select>
      <Select>
        <SelectTrigger aria-label="Large select" size="lg">
          <SelectValue placeholder="lg: 40px tall, larger radius" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="a">Option A</SelectItem>
        </SelectContent>
      </Select>
      <Select disabled>
        <SelectTrigger aria-label="Disabled select">
          <SelectValue placeholder="Disabled: does not open" />
        </SelectTrigger>
      </Select>
      <div className="k:grid k:gap-1.5">
        <Select>
          <SelectTrigger
            aria-label="Invalid select"
            aria-invalid
            aria-describedby={errorId}
          >
            <SelectValue placeholder="Invalid: pick a course" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="a">Option A</SelectItem>
          </SelectContent>
        </Select>
        <span id={errorId} role="alert" className="k:text-xs k:text-danger-ink">
          Choose a course to continue
        </span>
      </div>
    </div>
  );
}

// Field 组合：id、label 的 htmlFor、aria-labelledby、hint/error 的
// aria-describedby 与 aria-invalid 都落到真实的 combobox 触发器上，
// 而不是停在 Radix Root 这个不渲染 DOM 的包装层。
function FieldSelectDemo() {
  return (
    <Field
      label="Course"
      hint="You can change this before the term starts."
      error="Choose a course to continue."
      className="k:max-w-xs"
    >
      <Select defaultValue="algorithms">
        <SelectTrigger>
          <SelectValue placeholder="Choose a course" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="algorithms">Algorithms</SelectItem>
          <SelectItem value="operating-systems">Operating systems</SelectItem>
          <SelectItem value="databases" disabled>
            Databases (registration closed)
          </SelectItem>
        </SelectContent>
      </Select>
    </Field>
  );
}

// 可搜索：SelectSearch 只负责输入与按键边界，过滤由调用方条件渲染 items。
// Radix Select 没有内建搜索，这样不必重写选择器就能保持 listbox 语义。
function SearchableDemo() {
  const [query, setQuery] = useState('');
  const [value, setValue] = useState('');
  const courses = [
    { value: 'algorithms', label: 'Algorithms' },
    { value: 'operating-systems', label: 'Operating systems' },
    { value: 'databases', label: 'Databases' },
  ].filter((course) => course.label.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="k:grid k:max-w-xs k:gap-2">
      <Select value={value} onValueChange={setValue}>
        <SelectTrigger aria-label="Course with search">
          <SelectValue placeholder="Search a course" />
        </SelectTrigger>
        <SelectContent>
          <SelectSearch value={query} onValueChange={setQuery} />
          {courses.map((course) => (
            <SelectItem key={course.value} value={course.value}>
              {course.label}
            </SelectItem>
          ))}
          {courses.length === 0 ? <SelectEmpty>No course matches.</SelectEmpty> : null}
        </SelectContent>
      </Select>
      <p role="status" className="k:text-xs k:text-ink-3">
        Current value: {value || '(none)'}
      </p>
    </div>
  );
}

// 可清除：hasClear 在有值时把清除按钮放进触发器，键盘清除后焦点回到触发器。
function ClearableDemo() {
  const [value, setValue] = useState('algorithms');

  return (
    <div className="k:grid k:max-w-xs k:gap-2">
      <Select value={value} onValueChange={setValue}>
        <SelectTrigger aria-label="Course with clear" hasClear>
          <SelectValue placeholder="Choose a course" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="algorithms">Algorithms</SelectItem>
          <SelectItem value="operating-systems">Operating systems</SelectItem>
        </SelectContent>
      </Select>
      <p role="status" className="k:text-xs k:text-ink-3">
        Current value: {value || '(none)'}
      </p>
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'course-picker',
    title: 'Controlled course picker',
    description:
      'A controlled Select with a placeholder, two labelled groups, a separator and a disabled option. The value is shown below; open the list and the highlight follows both pointer and keyboard. Portalled demo: it follows the page theme.',
    portal: true,
    openVia: 'click',
    render: CoursePickerDemo,
  },
  {
    id: 'field-select',
    title: 'Inside Field',
    description:
      'Field supplies the visible label, hint, and error. Its id and aria-* attributes reach the combobox button through Select Root, so the trigger has a real name, description, and invalid state.',
    render: FieldSelectDemo,
  },
  {
    id: 'searchable',
    title: 'Search inside the list',
    description:
      'SelectSearch adds a search field to the panel header; the caller filters the items and renders SelectEmpty when nothing matches. Printable keys are kept out of Radix typeahead, while arrows, Enter and Escape still drive the list.',
    portal: true,
    openVia: 'click',
    render: SearchableDemo,
  },
  {
    id: 'clearable',
    title: 'Clear a selection',
    description:
      'hasClear puts a clear button inside the trigger while a value exists. Clearing reports an empty value and returns focus to the trigger.',
    portal: true,
    openVia: 'click',
    render: ClearableDemo,
  },
  {
    id: 'trigger-states',
    title: 'Sizes and trigger states',
    description:
      'sm, md and lg map to 28/32/40px, the same steps as Input and Button. The disabled trigger leaves the Tab order; the invalid trigger turns danger and gains a shadow, and is paired with visible error text.',
    render: TriggerStatesDemo,
  },
];
