import { useState } from 'react';
import type { DemoEntry } from '@/docs/types';
import { Button, Toast, ToastAction, ToastProvider, ToastViewport } from '@kynthos/ui';


// 每个 demo 自己持有 open 状态：这是 Toast 想推荐的用法——组件不依赖
// 全局 store，打开与关闭都由页面上的 state 决定。
function TonesDemo() {
  const [open, setOpen] = useState<'success' | 'neutral' | 'danger' | null>(null);
  return (
    <ToastProvider>
      <div className="k:flex k:flex-wrap k:items-center k:gap-2">
        <Button variant="outline" onClick={() => setOpen('success')}>
          Show success
        </Button>
        <Button variant="outline" onClick={() => setOpen('neutral')}>
          Show neutral
        </Button>
        <Button variant="outline" onClick={() => setOpen('danger')}>
          Show danger
        </Button>
      </div>
      <Toast
        open={open === 'success'}
        onOpenChange={(next) => setOpen(next ? 'success' : null)}
        tone="success"
        title="Grades synced"
        description="All 24 references were verified from the registrar."
      />
      <Toast
        open={open === 'neutral'}
        onOpenChange={(next) => setOpen(next ? 'neutral' : null)}
        tone="neutral"
        title="Draft stored locally"
        description="The outline is saved on this device only."
      />
      <Toast
        open={open === 'danger'}
        onOpenChange={(next) => setOpen(next ? 'danger' : null)}
        tone="danger"
        title="Upload failed"
        description="The connection dropped before the file reached the server. No changes were sent."
      />
      <ToastViewport />
    </ToastProvider>
  );
}

function ActionDemo() {
  const [open, setOpen] = useState(false);
  const [restored, setRestored] = useState(0);
  return (
    <ToastProvider>
      <div className="k:flex k:flex-wrap k:items-center k:gap-3">
        <Button variant="danger" onClick={() => setOpen(true)}>
          Delete draft
        </Button>
        <p className="k:text-xs k:text-ink-3" aria-live="polite">
          {restored === 0 ? 'Nothing restored yet.' : `Restored ${restored} time.`}
        </p>
      </div>
      <Toast
        open={open}
        onOpenChange={setOpen}
        tone="neutral"
        title="Draft deleted"
        description="The outline was moved out of this device."
      >
        <ToastAction
          altText="Undo the draft deletion"
          onClick={() => setRestored((count) => count + 1)}
        >
          Undo
        </ToastAction>
      </Toast>
      {/* 三个 demo 同时挂在页面上，各有一个固定定位的 viewport。给后两个
          不同的纵向位置，打开两个示例时卡片不会完全叠在一起。 */}
      <ToastViewport className="k:top-40" />
    </ToastProvider>
  );
}

function PersistentDemo() {
  const [open, setOpen] = useState(false);
  return (
    <ToastProvider>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Show persistent notice
      </Button>
      <Toast
        open={open}
        onOpenChange={setOpen}
        tone="neutral"
        title="Maintenance on Saturday"
        description="Library services are read-only from 02:00 to 04:00. Dismiss this notice with its close button or Escape."
        duration={Infinity}
      />
      <ToastViewport className="k:top-80" />
    </ToastProvider>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'tones',
    title: 'Three tones',
    description:
      'Each button opens one controlled toast. Success and neutral are announced politely; danger uses the foreground type, so its announcement is assertive. The close button in every card dismisses it, and the default duration closes it after five seconds. The viewport is fixed to the top of the window, so the card leaves the demo frame and follows the page theme.',
    portal: true,
    openVia: 'click',
    render: TonesDemo,
  },
  {
    id: 'action',
    title: 'Undo action',
    description:
      'The action is a ToastAction, which carries an altText for the announcement and closes the toast after it runs. The counter beside the trigger is local page state, so the result stays visible after the toast is gone. This demo keeps its viewport lower than the first one so both can be open without covering each other.',
    portal: true,
    openVia: 'click',
    render: ActionDemo,
  },
  {
    id: 'persistent',
    title: 'Persistent notice',
    description:
      'Pass duration={Infinity} when the message must wait for a decision; it then stays until the close button or Escape dismisses it. Hovering or focusing the toast pauses the auto-close timer when a duration is set. Its viewport has a third, lower slot so all three demos can be open at once.',
    portal: true,
    openVia: 'click',
    render: PersistentDemo,
  },
];
