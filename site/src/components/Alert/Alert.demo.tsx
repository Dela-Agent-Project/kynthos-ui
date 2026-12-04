import { CircleCheck, CircleX, Info, TriangleAlert } from 'lucide-react';
import type { DemoEntry } from '@/docs/types';
import { Button, Alert } from '@kynthos/ui';


const iconClass = 'k:size-4';

function TonesDemo() {
  return (
    <div className="k:grid k:gap-2">
      <Alert tone="neutral">This outline is stored on this device only.</Alert>
      <Alert tone="info" icon={<Info className={iconClass} />}>
        Library hours change during exam week.
      </Alert>
      <Alert tone="success" icon={<CircleCheck className={iconClass} />}>
        Grades were synced from the registrar.
      </Alert>
      <Alert tone="warning" icon={<TriangleAlert className={iconClass} />}>
        Two references are still missing.
      </Alert>
      <Alert tone="danger" icon={<CircleX className={iconClass} />}>
        Submission failed. No changes were sent.
      </Alert>
    </div>
  );
}

function TitleAndActionDemo() {
  return (
    <div className="k:grid k:gap-2">
      <Alert
        tone="warning"
        icon={<TriangleAlert className={iconClass} />}
        title="Deadline is tomorrow"
        action={
          <Button variant="outline" size="xs">
            Review draft
          </Button>
        }
      >
        The thesis outline has not been submitted yet.
      </Alert>
      <Alert
        tone="danger"
        icon={<CircleX className={iconClass} />}
        title="Upload failed"
        action={
          <Button variant="outline" size="xs">
            Retry
          </Button>
        }
      >
        The connection dropped before the file reached the server.
      </Alert>
    </div>
  );
}

function SingleLineDemo() {
  return (
    <div className="k:grid k:gap-2">
      <Alert tone="neutral" icon={<Info className={iconClass} />}>
        Draft saved locally at 14:32.
      </Alert>
      <Alert tone="success">All 24 references are verified.</Alert>
      <Alert tone="danger" icon={<CircleX className={iconClass} />}>
        The session expired. Sign in again to continue.
      </Alert>
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'tones',
    title: 'Five tones',
    description:
      'Tone picks a tint and its matching ink. Neutral is the fallback for plain information; reserve warning and danger for messages that change what the reader should do. The icon is decorative, so the text always states the outcome.',
    render: TonesDemo,
  },
  {
    id: 'title-and-action',
    title: 'Title with an action',
    description:
      'A title turns the message into a scannable block. The action stays at the end at its natural width, so the body keeps its room on narrow screens; the button carries its own visible name.',
    render: TitleAndActionDemo,
  },
  {
    id: 'single-line',
    title: 'Single line without a title',
    description:
      'For one-sentence feedback, omit the title and let children carry the whole message. The icon is optional; when it is absent, the text starts at the leading edge.',
    render: SingleLineDemo,
  },
];
