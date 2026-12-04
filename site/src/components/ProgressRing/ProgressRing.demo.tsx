import { type DemoEntry } from '@/docs/types';
import { Card, ProgressRing } from '@kynthos/ui';


// 演示是组合层：环自己只管图形与数值，可见的任务名、状态文字由调用方并排给出。
function SizesDemo() {
  return (
    <div className="k:flex k:flex-wrap k:items-center k:gap-8">
      <div className="k:grid k:justify-items-center k:gap-2">
        <ProgressRing value={64} label="Backing up course notes" size="sm" showValue />
        <p className="k:text-xs k:text-ink-3">sm · 44px</p>
      </div>
      <div className="k:grid k:justify-items-center k:gap-2">
        <ProgressRing value={64} label="Backing up course notes" size="md" showValue />
        <p className="k:text-xs k:text-ink-3">md · 52px</p>
      </div>
      <div className="k:grid k:justify-items-center k:gap-2">
        <ProgressRing value={64} label="Backing up course notes" size="lg" showValue />
        <p className="k:text-xs k:text-ink-3">lg · 64px</p>
      </div>
      <div className="k:grid k:justify-items-center k:gap-2">
        <ProgressRing value={40} label="Indexing lecture recordings" size="md" />
        <p className="k:text-xs k:text-ink-3">No center value</p>
      </div>
    </div>
  );
}

function TonesDemo() {
  return (
    <Card variant="surface" className="k:max-w-2xl">
      <div className="k:flex k:flex-wrap k:items-start k:gap-8">
        <div className="k:grid k:justify-items-center k:gap-2">
          <ProgressRing value={42} label="Uploading lab-report.docx" tone="accent" />
          <p className="k:text-xs k:text-ink-3">In progress</p>
        </div>
        <div className="k:grid k:justify-items-center k:gap-2">
          <ProgressRing value={100} label="Exporting slides" tone="success" />
          <p className="k:text-xs k:text-success-ink">Complete</p>
        </div>
        <div className="k:grid k:justify-items-center k:gap-2">
          <ProgressRing value={85} label="Backing up photos" tone="warning" />
          <p className="k:text-xs k:text-warning-ink">Needs attention</p>
        </div>
        <div className="k:grid k:justify-items-center k:gap-2">
          <ProgressRing value={32} label="Syncing calendar" tone="danger" />
          <p className="k:text-xs k:text-danger-ink">Sync failed</p>
        </div>
      </div>
    </Card>
  );
}

function ValueDemo() {
  return (
    <div className="k:flex k:flex-wrap k:items-center k:gap-8">
      <div className="k:grid k:justify-items-center k:gap-2">
        <ProgressRing value={64} label="Backing up course notes" showValue />
        <p className="k:text-xs k:text-ink-3">64%</p>
      </div>
      <div className="k:grid k:justify-items-center k:gap-2">
        {/* 8.4% 向下取整为 8%：中心文字永远不夸大进度。 */}
        <ProgressRing value={8.4} label="Importing references" showValue />
        <p className="k:text-xs k:text-ink-3">8.4% reads 8%</p>
      </div>
      <div className="k:grid k:justify-items-center k:gap-2">
        {/* 99.6% 向下取整为 99%：未完成的任务不会提前显示 100%。 */}
        <ProgressRing value={99.6} label="Finalizing archive" tone="success" showValue />
        <p className="k:text-xs k:text-ink-3">99.6% reads 99%</p>
      </div>
      <div className="k:grid k:justify-items-center k:gap-2">
        <ProgressRing value={100} label="Exporting slides" tone="success" showValue />
        <p className="k:text-xs k:text-ink-3">100%</p>
      </div>
    </div>
  );
}

function IndeterminateDemo() {
  return (
    <div className="k:flex k:flex-wrap k:items-start k:gap-8">
      <div className="k:grid k:justify-items-center k:gap-2">
        <ProgressRing value={0} label="Preparing preview" indeterminate />
        <p className="k:text-xs k:text-ink-3">Preparing preview…</p>
      </div>
      <div className="k:grid k:justify-items-center k:gap-2">
        <ProgressRing
          value={0}
          label="Validating course data"
          tone="warning"
          size="lg"
          indeterminate
        />
        <p className="k:text-xs k:text-warning-ink">Validating course data…</p>
      </div>
    </div>
  );
}

function ReducedMotionDemo() {
  return (
    <div className="k:grid k:max-w-xl k:gap-4">
      <div className="k:flex k:flex-wrap k:items-center k:gap-8">
        <div className="k:grid k:justify-items-center k:gap-2">
          <ProgressRing value={25} label="Compressing lecture video" />
          <p className="k:text-xs k:text-ink-3">Known: 25% solid arc</p>
        </div>
        <div className="k:grid k:justify-items-center k:gap-2">
          {/* value 在不确定态不参与：这里传 25 只为说明它会被忽略。 */}
          <ProgressRing value={25} label="Compressing lecture video" indeterminate />
          <p className="k:text-xs k:text-ink-3">Unknown: dashed ring</p>
        </div>
      </div>
      <p className="k:text-sm k:leading-relaxed k:text-ink-2">
        This demo cannot switch your system’s reduced-motion setting. Turn it on in your OS to see
        the arc transition and the rotation stop: the dash pattern is still drawn, so an unknown
        duration never looks like a determinate 25%.
      </p>
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'sizes',
    title: 'Three diameters',
    description:
      'sm is 44px, md 52px, lg 64px; one SVG geometry scales to all three. The smallest size still leaves room for the center percentage, which is why there is no 24–32px tier. Without showValue the center stays empty.',
    render: SizesDemo,
  },
  {
    id: 'tones',
    title: 'Status tones',
    description:
      'Tone gives the arc a meaning: accent for work in progress, success for completion, warning for attention, danger for failure. Color is never the only signal—every tone is paired with visible status text.',
    render: TonesDemo,
  },
  {
    id: 'value',
    title: 'Visible percentage',
    description:
      'showValue adds a visual percentage only; aria-valuenow already carries the value, so the text is hidden from assistive technology. Rounding is floored: 8.4% reads 8%, 99.6% reads 99%, and only a finished ring shows 100%.',
    render: ValueDemo,
  },
  {
    id: 'indeterminate',
    title: 'Unknown duration',
    description:
      'indeterminate omits aria-valuenow and draws a dashed full circle that rotates around its center; value and showValue are ignored, and the task name stays in visible text beside the ring. Do not use this for infinite-scroll loading.',
    render: IndeterminateDemo,
  },
  {
    id: 'reduced-motion',
    title: 'Reduced motion',
    description:
      '“Unknown” is carried by the dash pattern, not by motion. With prefers-reduced-motion the transition and the rotation are removed, yet a dashed ring and a solid 25% arc still read as different states.',
    render: ReducedMotionDemo,
  },
];
