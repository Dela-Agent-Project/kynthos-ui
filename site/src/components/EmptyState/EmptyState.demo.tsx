import { Inbox, SearchX } from 'lucide-react';
import type { DemoEntry } from '@/docs/types';
import { Button, EmptyState, Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow } from '@kynthos/ui';

function CompactDemo() {
  return (
    <div className="k:w-full k:max-w-xl">
      <Table label="Review queue">
        <TableHeader>
          <TableRow>
            <TableHeaderCell>Document</TableHeaderCell>
            <TableHeaderCell>Reviewer</TableHeaderCell>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell colSpan={2}>
              <EmptyState
                actions={<Button size="sm" variant="outline">Assign a reviewer</Button>}
                description="Documents waiting for review appear here."
                icon={Inbox}
                isCompact
                title="The review queue is empty"
              />
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  );
}

function ActionsDemo() {
  return (
    <div className="k:max-w-md">
      <EmptyState
        actions={
          <>
            <Button size="sm" variant="primary">
              Create a note
            </Button>
            <Button size="sm" variant="ghost">
              Import Markdown
            </Button>
          </>
        }
        description="Notes, highlights, and imported files all live here."
        title="This course has no materials yet"
      />
    </div>
  );
}

function HeadingLevelDemo() {
  return (
    <div className="k:max-w-md">
      <h2 className="k:mb-2 k:text-base k:font-semibold k:text-ink">Search results</h2>
      <EmptyState
        description="The title below is an h2, matching the heading above it in the outline."
        headingLevel={2}
        title="No results for “linear algebra”"
      />
    </div>
  );
}


// 演示是组合层：EmptyState 自己只管居中排版与文字层级，动作交给 Button。
function SearchNoResultsDemo() {
  return (
    <EmptyState
      icon={SearchX}
      title="No results for “thesis outline”"
      description="Search covers document titles and body text. Check the spelling or try a shorter query."
      action={
        <>
          <Button variant="primary" size="sm">
            Search all files
          </Button>
          <Button variant="ghost" size="sm">
            Clear filters
          </Button>
        </>
      }
      className="k:rounded-card k:border k:border-line k:bg-surface"
    />
  );
}

function EmptyInboxDemo() {
  return (
    <EmptyState
      icon={Inbox}
      title="Your inbox is empty"
      description="Messages from courses, groups, and advisors will appear here. You can still start a new conversation."
      action={
        <Button variant="secondary" size="sm">
          Compose message
        </Button>
      }
    />
  );
}

function TextOnlyDemo() {
  return (
    <EmptyState
      title="No tasks scheduled for today"
      description="Assignments and reminders show up here as their due dates approach. Add a task now to plan the week."
      action={
        <Button variant="outline" size="sm">
          Add a task
        </Button>
      }
    />
  );
}

function LongTextDemo() {
  return (
    <div className="k:max-w-72">
      <EmptyState
        title="No results for 7f3c9a2e5b1d8c4f6a0e9b3d7c2a5f8e1b4d6c9a"
        description="This ID has no spaces or hyphens. The title and description wrap anywhere inside the column instead of pushing the page sideways."
        className="k:rounded-card k:border k:border-line k:bg-surface"
      />
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'search-no-results',
    title: 'Search with no results',
    description:
      'A decorative icon reinforces the context, and two actions offer a way forward. The state is described as “no results”, not as an error: a failed search belongs to Alert or ErrorText.',
    render: SearchNoResultsDemo,
  },
  {
    id: 'empty-inbox',
    title: 'Empty inbox',
    description:
      'Say what will appear here and how to proceed. One primary action is enough; the icon is hidden from screen readers, so all meaning is in the text.',
    render: EmptyInboxDemo,
  },
  {
    id: 'without-icon',
    title: 'Text only, no icon',
    description:
      'The icon is optional. Title and description can carry the state on their own; the action row still needs controls with accessible names.',
    render: TextOnlyDemo,
  },
  {
    id: 'long-text',
    title: 'Long unbroken text',
    description:
      'File names, URLs, and IDs may have no spaces to break on. Title and description use wrap-anywhere, so the empty state stays inside a narrow column instead of causing horizontal scrolling.',
    render: LongTextDemo,
  },
  {
    id: 'compact',
    title: 'Compact, inside a table',
    description:
      'isCompact shrinks spacing and icon size and stacks actions, so the message fits inside a table cell or a dense card.',
    render: CompactDemo,
  },
  {
    id: 'actions',
    title: 'Multiple actions',
    description:
      'actions accepts a group of controls; keep one primary action and make the alternatives visually lighter.',
    render: ActionsDemo,
  },
  {
    id: 'heading-level',
    title: 'Heading level',
    description:
      'The title is a real heading. headingLevel selects the tag without changing the visual size, so the empty state fits the surrounding document outline.',
    render: HeadingLevelDemo,
  },
];
