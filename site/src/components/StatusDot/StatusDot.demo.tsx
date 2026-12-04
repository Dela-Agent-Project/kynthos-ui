import { StatusDot, Text } from '@kynthos/ui';
import type { DemoEntry } from '@/docs/types';

function VariantsDemo() {
  return (
    <div className="k:flex k:flex-col k:gap-2">
      {(
        [
          ['success', 'Operational'],
          ['warning', 'Degraded'],
          ['error', 'Outage'],
          ['accent', 'Deploying'],
          ['neutral', 'Unknown'],
        ] as const
      ).map(([variant, label]) => (
        <div className="k:flex k:items-center k:gap-2" key={variant}>
          <StatusDot label={label} variant={variant} />
          <Text type="body">{label}</Text>
        </div>
      ))}
    </div>
  );
}

function PulseDemo() {
  return (
    <div className="k:flex k:items-center k:gap-6">
      <div className="k:flex k:items-center k:gap-2">
        <StatusDot isPulsing label="Live sync running" variant="accent" />
        <span className="k:text-sm k:text-ink">Syncing</span>
      </div>
      <div className="k:flex k:items-center k:gap-2">
        <StatusDot isPulsing label="Recording" variant="error" />
        <span className="k:text-sm k:text-ink">Recording</span>
      </div>
      <div className="k:flex k:items-center k:gap-2">
        <StatusDot label="Idle" variant="neutral" />
        <span className="k:text-sm k:text-ink">Idle</span>
      </div>
    </div>
  );
}

function TableDemo() {
  const rows = [
    { name: 'api-gateway', status: 'Operational', variant: 'success' as const },
    { name: 'worker-queue', status: 'Degraded', variant: 'warning' as const },
    { name: 'media-store', status: 'Outage', variant: 'error' as const },
  ];
  return (
    <div className="k:w-full k:max-w-md k:overflow-hidden k:rounded-card k:border k:border-line">
      {rows.map((row) => (
        <div
          className="k:flex k:items-center k:justify-between k:gap-4 k:border-b k:border-line k:px-3 k:py-2 k:last:border-b-0"
          key={row.name}
        >
          <span className="k:text-sm k:text-ink">{row.name}</span>
          <span className="k:flex k:items-center k:gap-2">
            <StatusDot label={row.status} variant={row.variant} />
            <span className="k:text-xs k:text-ink-2">{row.status}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

function TooltipDemo() {
  return (
    <div className="k:flex k:items-center k:gap-2">
      <StatusDot label="Last deploy 2 hours ago" tooltip="Deployed 2 hours ago by ada" variant="success" />
      <span className="k:text-sm k:text-ink">Hover or focus the dot for detail</span>
    </div>
  );
}

const demos: DemoEntry[] = [
  {
    id: 'status-dot-variants',
    title: 'Variants',
    description: 'Five semantic colors, each always paired with a visible label.',
    render: VariantsDemo,
  },
  {
    id: 'status-dot-pulse',
    title: 'Live states',
    description: 'Pulsing dots for syncing and recording; the pulse stops under reduced motion.',
    render: PulseDemo,
  },
  {
    id: 'status-dot-table',
    title: 'In a status column',
    description: 'The recommended table pattern: StatusDot plus text, not color alone.',
    render: TableDemo,
  },
  {
    id: 'status-dot-tooltip',
    title: 'With tooltip',
    description: 'An optional tooltip adds detail while the label stays the accessible name.',
    render: TooltipDemo,
  },
];

export { demos };
