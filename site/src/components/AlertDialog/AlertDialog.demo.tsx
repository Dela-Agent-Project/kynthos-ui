import { useState } from 'react';
import { AlertDialog, Button } from '@kynthos/ui';
import type { DemoEntry } from '@/docs/types';

// 受控确认框：确认动作记录结果但不自动关闭，方便演示。
function DeleteDemo() {
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState<string | null>(null);
  return (
    <div className="k:grid k:gap-3">
      <Button variant="danger" onClick={() => setOpen(true)}>
        Delete project
      </Button>
      <p role="status" className="k:text-xs k:text-ink-3">
        {last ?? 'Nothing deleted yet.'}
      </p>
      <AlertDialog
        open={open}
        onOpenChange={setOpen}
        title="Delete project?"
        description="The project and its 12 documents will be removed for everyone. This cannot be undone."
        actionLabel="Delete project"
        onAction={() => setLast('Delete confirmed. In a real app the dialog would close after the request settles.')}
      />
    </div>
  );
}

// 异步确认：isActionLoading 期间保持打开并阻止重复提交。
function LoadingDemo() {
  const [open, setOpen] = useState(false);
  const [isActionLoading, setIsActionLoading] = useState(false);
  return (
    <div className="k:grid k:gap-3">
      <Button variant="outline" onClick={() => setOpen(true)}>
        Revoke access
      </Button>
      <AlertDialog
        open={open}
        onOpenChange={setOpen}
        title="Revoke access?"
        description="The integration loses its tokens immediately and background sync stops."
        actionLabel="Revoke access"
        actionVariant="primary"
        isActionLoading={isActionLoading}
        onAction={() => {
          setIsActionLoading(true);
          window.setTimeout(() => {
            setIsActionLoading(false);
            setOpen(false);
          }, 1200);
        }}
      />
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'delete',
    title: 'Confirm a destructive action',
    description:
      'The backdrop does not dismiss. Cancel takes initial focus and Escape cancels; confirming calls onAction and leaves the closing decision to the caller. The dialog portals to the document root and follows the page theme.',
    portal: true,
    openVia: 'click',
    render: DeleteDemo,
  },
  {
    id: 'loading',
    title: 'Async confirmation',
    description:
      'isActionLoading keeps the dialog open, swaps in a spinner, announces aria-busy and ignores repeated clicks until the action settles.',
    portal: true,
    openVia: 'click',
    render: LoadingDemo,
  },
];
