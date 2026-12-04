import type { DemoEntry } from '@/docs/types';
import { Timestamp } from '@kynthos/ui';

// Timestamp 的 number 值是 Unix 秒；Date.now() 返回毫秒，必须换算，
// 否则 2026 年会被解释成公元 58887 年。
const nowInSeconds = Math.floor(Date.now() / 1000);
const twoHoursAgo = nowInSeconds - 2 * 3_600;
const lastWeek = '2026-11-24T09:30:00Z';
const inTwoDays = nowInSeconds + 2 * 86_400;

function RelativeDemo() {
  return (
    <ul className="k:flex k:flex-col k:gap-2 k:text-sm k:text-ink">
      <li className="k:flex k:justify-between k:gap-6">
        <span>Auto, recent</span>
        <Timestamp value={twoHoursAgo} />
      </li>
      <li className="k:flex k:justify-between k:gap-6">
        <span>Auto, older than a week</span>
        <Timestamp value={lastWeek} />
      </li>
      <li className="k:flex k:justify-between k:gap-6">
        <span>Relative, upcoming</span>
        <Timestamp format="relative" value={inTwoDays} />
      </li>
    </ul>
  );
}

function AbsoluteDemo() {
  return (
    <div className="k:flex k:flex-col k:gap-1 k:text-sm k:text-ink">
      <Timestamp format="date_long" timezoneID="UTC" value="2026-03-21T14:51:00Z" />
      <Timestamp format="date_weekday" timezoneID="UTC" value="2026-03-21T14:51:00Z" />
      <Timestamp format="date_time" timezoneID="UTC" value="2026-03-21T14:51:00Z" />
      <Timestamp format="time" timezoneID="UTC" value="2026-03-21T14:51:00Z" />
    </div>
  );
}

function LiveDemo() {
  return (
    <p className="k:text-sm k:text-ink-2">
      Last saved <Timestamp format="relative" isLive value={Math.floor(Date.now() / 1000) - 20} />
    </p>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'relative',
    title: 'Relative and auto',
    description: 'auto switches from a relative phrase to the full date once the item is older than the threshold.',
    render: RelativeDemo,
  },
  {
    id: 'absolute',
    title: 'Absolute formats',
    description: 'Date, long date, weekday date, and time with an explicit zone render identically on every client.',
    render: AbsoluteDemo,
  },
  {
    id: 'live',
    title: 'Live update',
    description: 'isLive refreshes the relative phrase every minute without a full page reload.',
    render: LiveDemo,
  },
];
