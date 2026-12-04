import { InfoTip } from '@kynthos/ui';
import type { DemoEntry } from '@/docs/types';

function InlineDemo() {
  return (
    <div className="k:flex k:flex-col k:gap-4 k:text-sm">
      <div className="k:flex k:items-center k:gap-1.5">
        <span className="k:font-medium k:text-ink">Storage used</span>
        <InfoTip content="Snapshots and attachments count toward the workspace quota." />
        <span className="k:text-ink-3">48 GB of 100 GB</span>
      </div>
      <div className="k:flex k:items-center k:gap-1.5">
        <span className="k:font-medium k:text-ink">Retention</span>
        <InfoTip
          content="Deleted items stay recoverable for 30 days before permanent removal."
          label="About the retention policy"
          side="right"
          size="md"
        />
        <span className="k:text-ink-3">30 days</span>
      </div>
      <div className="k:flex k:items-center k:gap-1.5">
        <span className="k:font-medium k:text-ink">Sync budget</span>
        <InfoTip content="Smaller" size="xsm" />
        <InfoTip content="Default" size="sm" />
        <InfoTip content="Large" size="lg" />
      </div>
    </div>
  );
}

const demos: DemoEntry[] = [
  {
    id: 'info-tip-inline',
    title: 'Inline help',
    description:
      'Hover or focus to preview; click or press Enter to pin the explanation. Sizes run xsm to lg.',
    render: InlineDemo,
  },
];

export { demos };
