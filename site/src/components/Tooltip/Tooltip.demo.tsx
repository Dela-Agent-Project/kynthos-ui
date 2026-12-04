import { RefreshCw } from 'lucide-react';
import type { DemoEntry } from '@/docs/types';
import { Button, Tooltip } from '@kynthos/ui';


function HoverDelayDemo() {
  return (
    <div className="k:flex k:flex-wrap k:items-center k:gap-3">
      <Tooltip content="Refresh the list" delay={120}>
        <Button variant="outline" size="icon-sm" aria-label="Refresh">
          <RefreshCw className="k:size-3.5" aria-hidden="true" />
        </Button>
      </Tooltip>
      <Tooltip content="Saves your changes to the cloud" delay={250}>
        <Button variant="outline">Save draft</Button>
      </Tooltip>
    </div>
  );
}

// 关闭延迟、触屏点按与虚线下划线提示。
function DepthDemo() {
  return (
    <div className="k:flex k:flex-wrap k:items-center k:gap-3">
      <Tooltip content="Stays for 400 ms after the pointer leaves" hideDelay={400}>
        <Button variant="outline">Lingering hint</Button>
      </Tooltip>
      <Tooltip content="Opens on a touch tap as well" touchTrigger="tap">
        <Button variant="outline">Tap or hover</Button>
      </Tooltip>
      <Tooltip content="The dashed underline marks this trigger" hasHoverIndication>
        <Button variant="ghost">Underlined hint</Button>
      </Tooltip>
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'hover-delay',
    title: 'Hover delay',
    description:
      'Hover the icon button (120 ms) and then the text button (250 ms) to feel the delay. The default is 300 ms; keyboard focus opens after a 100 ms settle delay so focus-triggered scrolling cannot close it, Escape closes, and the icon button keeps its aria-label="Refresh" — the tooltip only adds a description.',
    portal: true,
    openVia: 'hover',
    render: HoverDelayDemo,
  },
  {
    id: 'depth',
    title: 'Close delay, touch and hover indication',
    description:
      'hideDelay keeps the hint alive briefly after the pointer leaves; touchTrigger="tap" lets a tap open it on touch screens; hasHoverIndication marks the trigger with a dashed underline. Escape and blur still close immediately.',
    portal: true,
    openVia: 'hover',
    render: DepthDemo,
  },
];
