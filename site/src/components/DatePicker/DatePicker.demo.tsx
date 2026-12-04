import { useState } from 'react';
import type { DemoEntry } from '@/docs/types';
import { DatePicker } from '@kynthos/ui';

const selectedFormatter = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  year: 'numeric',
});

function CourseDeadlineDemo() {
  const [date, setDate] = useState<Date | null>(new Date(2026, 11, 1));

  return (
    <div className="k:grid k:max-w-xs k:gap-2">
      <DatePicker
        value={date}
        onValueChange={setDate}
        placeholder="Select a deadline"
        aria-label="Course deadline"
      />
      <p className="k:text-xs k:text-ink-3" role="status">
        {date ? `Deadline: ${selectedFormatter.format(date)}` : 'No deadline selected'}
      </p>
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'course-deadline',
    title: 'Course deadline',
    description:
      'A controlled date picker. Clicking the trigger opens a popover whose focus moves straight to the selected day; picking a day with the pointer, Enter, or Space closes the popover and returns focus to the trigger. Escape closes without picking and also returns focus to the trigger. The popover portals to the document root, so it follows the page theme and full-page screenshots cover both themes.',
    portal: true,
    openVia: 'click',
    render: CourseDeadlineDemo,
  },
];
