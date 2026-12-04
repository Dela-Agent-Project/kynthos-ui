import { Markdown, Text } from '@kynthos/ui';
import type { DemoEntry } from '@/docs/types';

const notes = [
  '# Exam 2 review',
  '',
  'A **focused** pass over the *three* units that carry the most weight. Bring a calculator and `make` installed.',
  '',
  '## Topics',
  '',
  '- Process scheduling',
  '- Virtual memory',
  '- File systems',
  '',
  '### Terminology',
  '',
  'Turnaround is the time from submission to completion.',
  '',
  '#### Notation',
  '',
  'Times use seconds unless stated otherwise.',
  '',
  '## Key formulas',
  '',
  '1. Turnaround time = completion - arrival',
  '2. Response time = first run - arrival',
  '',
  '```c',
  'int main(void) {',
  '  return 0;',
  '}',
  '```',
  '',
  '> Measure twice, cut once.',
  '',
  '---',
  '',
  '| Topic | Weight |',
  '| :--- | ---: |',
  '| Scheduling | 30% |',
  '| Memory | 40% |',
  '| Storage | 30% |',
  '',
  'See the [course page](https://example.com/cs210) for the full syllabus. Run `make test` before submitting.',
].join('\n');

function DocumentDemo() {
  return (
    <div className="k:w-full">
      <Markdown headingLevelStart={3}>{notes}</Markdown>
    </div>
  );
}

function CompactDemo() {
  return (
    <div className="k:w-full k:max-w-sm k:rounded-card k:border k:border-line k:bg-surface k:p-3">
      <Markdown contentWidth="100%" density="compact" headingLevelStart={4}>
        {[
          '### TA note',
          '',
          'The **review session** moved to Thursday. Bring your `ps6` draft.',
          '',
          '- Room 204',
          '- 16:00 to 17:30',
        ].join('\n')}
      </Markdown>
      <Text className="k:mt-2" type="supporting">
        compact density and a 100% width fit the note into a narrow side panel.
      </Text>
    </div>
  );
}

const demos: DemoEntry[] = [
  {
    id: 'markdown-document',
    title: 'Course notes',
    description:
      'Headings, inline marks, lists, a fenced code block, a blockquote, a rule, and a pipe table from one safe subset parser. headingLevelStart places the document under the page title.',
    render: DocumentDemo,
  },
  {
    id: 'markdown-compact',
    title: 'Compact panel',
    description:
      'density="compact" tightens block rhythm and contentWidth="100%" lets the prose fill a narrow host.',
    render: CompactDemo,
  },
];

export { demos };
