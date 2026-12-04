import { useId, useState } from 'react';
import type { DemoEntry } from '@/docs/types';
import { PanelHeader, PanelToggle } from '@kynthos/ui';


// 演示是组合层：PanelToggle 只报告意图，折叠状态由 demo 自己持有；
// PanelHeader 提供标题行，面板主体用 hidden 保持挂载，让 aria-controls 始终有效。
function ControlledDemo() {
  const [collapsed, setCollapsed] = useState(false);
  // gallery 并排渲染明暗两份演示：id 用 useId 生成，避免 aria-controls 撞车。
  const bodyId = useId();

  return (
    <div className="k:w-96 k:max-w-full k:overflow-hidden k:rounded-card k:border k:border-line k:bg-surface">
      <PanelHeader>
        <PanelToggle
          collapsed={collapsed}
          onToggle={() => setCollapsed((value) => !value)}
          label="Filters panel"
          controlsId={bodyId}
        />
        <h3 className="k:min-w-0 k:truncate k:text-sm k:font-medium k:text-ink">Filters</h3>
        <span className="k:ml-auto k:shrink-0 k:text-xs k:text-ink-3">
          {collapsed ? 'Collapsed' : 'Expanded'}
        </span>
      </PanelHeader>
      <div id={bodyId} hidden={collapsed} className="k:space-y-2 k:p-3 k:text-sm k:text-ink-2">
        <p>File type: Documents</p>
        <p>Updated: Last 7 days</p>
        <p>Owner: Me</p>
      </div>
    </div>
  );
}

function DisabledDemo() {
  const [collapsed, setCollapsed] = useState(true);
  const detailsBodyId = useId();

  return (
    <div className="k:flex k:w-96 k:max-w-full k:flex-col k:gap-4">
      <div className="k:overflow-hidden k:rounded-card k:border k:border-line k:bg-surface">
        <PanelHeader variant="plain">
          <PanelToggle
            collapsed={collapsed}
            onToggle={() => setCollapsed((value) => !value)}
            label="Details panel"
            controlsId={detailsBodyId}
          />
          <h3 className="k:min-w-0 k:truncate k:text-sm k:font-medium k:text-ink">Details</h3>
        </PanelHeader>
        <div id={detailsBodyId} hidden={collapsed} className="k:p-3 k:pt-0 k:text-sm k:text-ink-2">
          This panel starts collapsed, so the icon and the name both describe the expand action.
        </div>
      </div>
      <div className="k:overflow-hidden k:rounded-card k:border k:border-line k:bg-surface">
        <PanelHeader>
          <PanelToggle
            collapsed={false}
            onToggle={() => undefined}
            label="Filters panel"
            disabled
          />
          <h3 className="k:min-w-0 k:truncate k:text-sm k:font-medium k:text-ink">Filters</h3>
          <span className="k:ml-auto k:shrink-0 k:text-xs k:text-ink-3">Locked by your instructor</span>
        </PanelHeader>
        <p className="k:p-3 k:text-sm k:text-ink-2">
          A disabled toggle leaves the Tab order and never calls onToggle; the reason stays in
          visible text.
        </p>
      </div>
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'controlled',
    title: 'Controlled panel',
    description:
      'The demo owns collapsed and flips it in onToggle. aria-expanded follows the state, and aria-controls points at a region that stays in the DOM with hidden.',
    render: ControlledDemo,
  },
  {
    id: 'collapsed-and-disabled',
    title: 'Collapsed and disabled',
    description:
      'A panel that starts collapsed shows PanelLeftOpen and reads “Expand Details panel”. The disabled toggle keeps its name and title but leaves the Tab order and never fires.',
    render: DisabledDemo,
  },
];
