import { useState } from 'react';
import type { DemoEntry } from '@/docs/types';
import { InlineButton } from '@kynthos/ui';

function RetryDemo() {
  const [attempts, setAttempts] = useState(0);

  return (
    <p className="k:text-sm k:text-danger-ink">
      {attempts === 0 ? (
        <>
          The sync timed out; your timetable was not updated.{' '}
          <InlineButton
            className="k:ml-1"
            onClick={() => {
              setAttempts(attempts + 1);
            }}
          >
            Retry
          </InlineButton>
        </>
      ) : (
        <>Sync restarted (attempt {attempts}).</>
      )}
    </p>
  );
}

function InheritDemo() {
  return (
    <div className="k:space-y-2">
      <p className="k:text-xs k:text-ink-3">
        Small hint text:{' '}
        <InlineButton>View sync log</InlineButton>
      </p>
      <p className="k:text-sm k:text-ink-2">
        Body copy: if you disagree with the terms,{' '}
        <InlineButton>go back</InlineButton>{' '}
        and nothing you entered is lost.
      </p>
      <p className="k:text-base k:text-accent-ink">
        Emphasized paragraph:{' '}
        <InlineButton>Open the course outline</InlineButton>
      </p>
    </div>
  );
}

function DisabledDemo() {
  return (
    <p className="k:text-sm k:text-ink-2">
      The sync service is unavailable;{' '}
      <InlineButton disabled>Retry</InlineButton>{' '}
      resumes automatically later.
    </p>
  );
}

function AgreementDemo() {
  return (
    <p className="k:text-sm k:text-ink-2">
      By continuing you agree to the{' '}
      <InlineButton className="k:mx-1">Terms of Service</InlineButton>{' '}
      and{' '}
      <InlineButton className="k:mx-1">Privacy Notice</InlineButton>.
    </p>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'retry',
    title: 'Retry after an error',
    description:
      'The inline button inherits the danger-ink text color. Clicking writes the result back into the same sentence instead of interrupting reading with a dialog.',
    render: RetryDemo,
  },
  {
    id: 'inherit',
    title: 'Inherit color and size',
    description:
      'The button sets no text styles of its own: inside text-xs / sm / base and different ink roles, it follows the surrounding sentence automatically.',
    render: InheritDemo,
  },
  {
    id: 'disabled',
    title: 'Disabled',
    description:
      'Disable it and lower opacity when the service is unavailable; never let “Retry” look clickable while doing nothing.',
    render: DisabledDemo,
  },
  {
    id: 'agreement',
    title: 'Terms-style inline actions',
    description:
      'When several inline actions appear in one sentence, separate them with margin; the visible text remains the only accessible name.',
    render: AgreementDemo,
  },
];
