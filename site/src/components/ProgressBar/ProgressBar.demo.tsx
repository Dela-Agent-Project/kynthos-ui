import { type DemoEntry } from '@/docs/types';
import { Card, ProgressBar } from '@kynthos/ui';


function DeterminateDemo() {
  return (
    <div className="k:grid k:max-w-md k:gap-5">
      <ProgressBar value={40} label="Uploading term-paper.pdf" />
      <ProgressBar value={40} label="Converting lecture-slides.pptx" size="md" />
      <ProgressBar value={40} label="Importing course calendar" size="md" tone="success" />
    </div>
  );
}

function ValueTextDemo() {
  return (
    <div className="k:grid k:max-w-md k:gap-5">
      <ProgressBar value={64} label="Backing up course notes" showValue />
      <ProgressBar value={8.4} label="Importing references" size="md" showValue />
      {/* 99.6 向下取整为 99：未完成的任务不会提前显示 100%。 */}
      <ProgressBar value={99.6} label="Finalizing archive" size="md" tone="success" showValue />
    </div>
  );
}

function IndeterminateDemo() {
  return (
    <div className="k:grid k:max-w-md k:gap-5">
      <ProgressBar value={0} label="Preparing preview" indeterminate />
      <ProgressBar value={0} label="Validating course data" size="md" tone="warning" indeterminate />
    </div>
  );
}

function LongLabelDemo() {
  return (
    <div className="k:grid k:max-w-72 k:gap-5">
      <ProgressBar
        value={62}
        label="Importing asset 7f3c9a2e5b1d8c4f6a0e9b3d7c2a5f8e1b4d6c9a"
        showValue
      />
      <ProgressBar
        value={18}
        label="Validating 4e8a1c6f0b2d9e7a3c5f8b1d6e0a4c2f7b9d3e5a"
        size="md"
        tone="success"
        showValue
      />
    </div>
  );
}

function TonesDemo() {
  return (
    <Card variant="surface" className="k:max-w-md">
      <div className="k:grid k:gap-4">
        <ProgressBar value={42} label="Uploading lab-report.docx" tone="accent" showValue />
        <ProgressBar value={100} label="Exporting slides" tone="success" showValue />
        <ProgressBar value={85} label="Backing up photos" tone="warning" showValue />
        <div className="k:grid k:gap-1.5">
          <ProgressBar value={32} label="Syncing calendar" tone="danger" showValue />
          <p className="k:text-xs k:text-danger-ink">
            Sync failed after 32%; retry when the connection is back.
          </p>
        </div>
      </div>
    </Card>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'determinate',
    title: 'Determinate progress',
    description:
      'A known amount against a known total. sm is 6px tall for dense layouts; md is 10px when the bar is the main visual. The fill width follows the raw percentage.',
    render: DeterminateDemo,
  },
  {
    id: 'value-text',
    title: 'Visible percentage',
    description:
      'showValue adds a visual percentage only; aria-valuenow already carries the value, so the text is hidden from assistive technology. Rounding is floored: 99.6% reads 99%, and only a finished bar shows 100%.',
    render: ValueTextDemo,
  },
  {
    id: 'indeterminate',
    title: 'Unknown duration',
    description:
      'indeterminate omits aria-valuenow and shows a fixed 40% pulse; value and showValue are ignored, and the label row always shows “In progress”. The text keeps the state readable when the pulse stops under reduced motion. Do not use this for infinite-scroll loading.',
    render: IndeterminateDemo,
  },
  {
    id: 'long-label',
    title: 'A long label in a narrow column',
    description:
      'Labels often come from file names, task IDs, or API copy without spaces. The label wraps anywhere inside the available width and the percentage stays pinned to the end, so the bar never forces horizontal scrolling in a narrow card.',
    render: LongLabelDemo,
  },
  {
    id: 'tones',
    title: 'Status tones',
    description:
      'Tone gives the fill a meaning: accent for work in progress, success for completion, warning for attention, danger for failure. Color is never the only signal—danger is paired with visible failure text.',
    render: TonesDemo,
  },
];
