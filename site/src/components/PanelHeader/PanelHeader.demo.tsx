import { MoreHorizontal, X } from 'lucide-react';
import { useId, useState } from 'react';
import type { DemoEntry } from '@/docs/types';
import { Badge, Button, PanelToggle, PanelHeader } from '@kynthos/ui';




// 演示是组合层：PanelHeader 只排布标题与操作，按钮和开关各自负责语义。
function BorderedDemo() {
  return (
    <div className="k:w-full k:max-w-80 k:min-w-0 k:overflow-hidden k:rounded-card k:border k:border-line k:bg-surface">
      <PanelHeader>
        <h3 className="k:min-w-0 k:truncate k:text-sm k:font-medium k:text-ink">Filters</h3>
        <Badge tone="accent" size="2xs">
          3 active
        </Badge>
        <div className="k:ml-auto k:flex k:shrink-0 k:items-center k:gap-1">
          <Button variant="ghost" size="icon-xs" aria-label="More filter actions">
            <MoreHorizontal className="k:size-3.5" aria-hidden="true" />
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label="Close filters panel">
            <X className="k:size-4" aria-hidden="true" />
          </Button>
        </div>
      </PanelHeader>
      <p className="k:p-3 k:text-sm k:text-ink-2">
        Content sits below the divider; the header stays at 40px however long the content grows.
      </p>
    </div>
  );
}

function PlainDemo() {
  const [collapsed, setCollapsed] = useState(false);
  // gallery 并排渲染明暗两份演示：id 用 useId 生成，避免 aria-controls 指向另一帧。
  const bodyId = useId();

  return (
    <div className="k:w-full k:max-w-80 k:min-w-0 k:overflow-hidden k:rounded-card k:border k:border-line k:bg-surface">
      <PanelHeader variant="plain">
        <PanelToggle
          collapsed={collapsed}
          onToggle={() => setCollapsed((value) => !value)}
          label="Filters panel"
          controlsId={bodyId}
        />
        <h3 className="k:min-w-0 k:truncate k:text-sm k:font-medium k:text-ink">Filters</h3>
      </PanelHeader>
      <div id={bodyId} hidden={collapsed} className="k:p-3 k:pt-0 k:text-sm k:text-ink-2">
        No border: the plain variant relies on the surrounding surface for separation. The toggle
        collapses this region and reports its state with aria-expanded.
      </div>
    </div>
  );
}

function SizesDemo() {
  return (
    <div className="k:flex k:w-full k:max-w-96 k:min-w-0 k:flex-col k:gap-4">
      <div className="k:min-w-0 k:overflow-hidden k:rounded-card k:border k:border-line k:bg-surface">
        <PanelHeader size="md">
          <span className="k:text-sm k:font-medium k:text-ink">md · 40px</span>
          <Badge tone="neutral" size="2xs">
            Default
          </Badge>
        </PanelHeader>
        <p className="k:px-3 k:py-2 k:text-sm k:text-ink-2">h-control-lg</p>
      </div>
      <div className="k:min-w-0 k:overflow-hidden k:rounded-card k:border k:border-line k:bg-surface">
        <PanelHeader size="lg">
          <span className="k:text-sm k:font-medium k:text-ink">lg · 48px</span>
          <Button variant="outline" size="xs" className="k:ml-auto">
            Action
          </Button>
        </PanelHeader>
        <p className="k:px-3 k:py-2 k:text-sm k:text-ink-2">h-control-xl</p>
      </div>
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'bordered',
    title: 'Bordered header with actions',
    description:
      'The default variant puts a divider between the title row and the panel body. A badge summarizes state and icon-only buttons name themselves; the header only supplies height, padding, and gap.',
    render: BorderedDemo,
  },
  {
    id: 'plain',
    title: 'Plain header with a toggle',
    description:
      'The plain variant drops the border for panels that already sit on a divided surface. PanelToggle takes the leading slot and controls the region below it.',
    render: PlainDemo,
  },
  {
    id: 'sizes',
    title: 'Two height steps',
    description:
      'md maps to h-control-lg (40px) and lg to h-control-xl (48px). Both come from size tokens, so the two steps stay consistent with other controls.',
    render: SizesDemo,
  },
];
