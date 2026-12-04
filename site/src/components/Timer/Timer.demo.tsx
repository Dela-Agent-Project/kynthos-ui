import type { DemoEntry } from '@/docs/types';
import { Timer } from '@kynthos/ui';

function ElapsedDemo() {
  return (
    <div className="k:flex k:items-center k:gap-2 k:text-sm k:text-ink-2">
      <span className="k:inline-flex k:size-2 k:rounded-full k:bg-accent" aria-hidden="true" />
      Processing for <Timer />
    </div>
  );
}

function ClockDemo() {
  return (
    <div className="k:flex k:flex-col k:gap-2">
      <Timer className="k:text-2xl k:font-semibold" color="primary" format="clock" type="inherit" />
      <span className="k:text-xs k:text-ink-3">Stopwatch reading, m:ss or h:mm:ss.</span>
    </div>
  );
}

function StartedEarlierDemo() {
  const startedAt = Date.now() - 125_000;
  return (
    <p className="k:text-sm k:text-ink">
      Upload started <Timer startTime={startedAt} /> ago.
    </p>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'elapsed',
    title: 'Elapsed work',
    description: 'Reads naturally in a sentence: seconds below a minute, then minutes and seconds.',
    render: ElapsedDemo,
  },
  {
    id: 'clock',
    title: 'Stopwatch',
    description: 'format="clock" gives a fixed-width m:ss or h:mm:ss reading for timers and recordings.',
    render: ClockDemo,
  },
  {
    id: 'started-earlier',
    title: 'Started before mount',
    description: 'startTime catches up to work that began before this component mounted.',
    render: StartedEarlierDemo,
  },
];
