import type { DemoEntry } from '@/docs/types';
import { createSwipe, MoreMenu, useSwipeAction, type Swipe } from '@kynthos/ui';
import { Archive, MailOpen, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';

interface Message {
  id: string;
  sender: string;
  subject: string;
  preview: string;
  unread: boolean;
}

const initialMessages: Message[] = [
  {
    id: 'm1',
    sender: 'Registrar',
    subject: 'Course registration opens Monday',
    preview: 'Your enrollment window is 10:00–12:00 on Monday.',
    unread: true,
  },
  {
    id: 'm2',
    sender: 'CS 210',
    subject: 'Scheduler lab grades posted',
    preview: 'Feedback is available in the assignment view.',
    unread: true,
  },
  {
    id: 'm3',
    sender: 'Library',
    subject: 'Hold ready for pickup',
    preview: 'The reserved copy is waiting at the service desk until Friday.',
    unread: false,
  },
];

const iconClass = 'k:size-4';
const actionIcon = 'k:size-4';

interface MailRowProps {
  message: Message;
  onArchive: (id: string) => void;
  onRemove: (id: string) => void;
  onToggleUnread: (id: string) => void;
}

function MailRow({ message, onArchive, onRemove, onToggleUnread }: MailRowProps) {
  const swipe: Swipe<'unread' | 'archive' | 'delete'> = useMemo(
    () =>
      createSwipe({
        leading: [
          {
            id: 'unread',
            label: message.unread ? 'Read' : 'Unread',
            icon: <MailOpen aria-hidden="true" className={actionIcon} />,
            onActivate: ({ itemKey }) => {
              if (itemKey != null) onToggleUnread(String(itemKey));
            },
            variant: 'neutral',
          },
        ],
        trailing: [
          {
            id: 'archive',
            label: 'Archive',
            icon: <Archive aria-hidden="true" className={actionIcon} />,
            onActivate: ({ itemKey }) => {
              if (itemKey != null) onArchive(String(itemKey));
            },
          },
          {
            id: 'delete',
            label: 'Delete',
            icon: <Trash2 aria-hidden="true" className={actionIcon} />,
            onActivate: ({ itemKey }) => {
              if (itemKey != null) onRemove(String(itemKey));
            },
            variant: 'destructive',
            hasRemoval: true,
          },
        ],
      }),
    [message.unread, onArchive, onRemove, onToggleUnread],
  );

  const action = useSwipeAction(swipe, { itemKey: message.id });

  return (
    <li
      className="k:relative k:overflow-hidden k:rounded-control k:border k:border-line"
      data-slot="mail-row"
    >
      {action.layer}
      <div
        ref={action.rowRef}
        {...action.rowProps}
        style={action.rowStyle}
        className="kynthos-mail-row k:relative k:flex k:cursor-grab k:items-start k:gap-3 k:bg-surface k:px-3 k:py-2.5 k:active:cursor-grabbing"
      >
        <span
          aria-hidden="true"
          className={
            message.unread
              ? 'k:mt-1.5 k:size-2 k:shrink-0 k:rounded-full k:bg-accent'
              : 'k:mt-1.5 k:size-2 k:shrink-0 k:rounded-full k:bg-line-strong'
          }
        />
        <span className="k:flex k:min-w-0 k:flex-1 k:flex-col k:gap-0.5">
          <span className="k:flex k:items-baseline k:justify-between k:gap-2">
            <span className="k:truncate k:text-sm k:font-medium k:text-ink">{message.sender}</span>
            <span className="k:shrink-0 k:text-2xs k:text-ink-3">Swipe either way</span>
          </span>
          <span className="k:truncate k:text-sm k:text-ink-2">{message.subject}</span>
          <span className="k:line-clamp-1 k:text-xs k:text-ink-3">{message.preview}</span>
        </span>
        {/* 侧滑是加速器，不是唯一入口：行尾菜单让鼠标与键盘用户也能执行同样的动作。
            阻止 pointerdown 冒泡，避免点菜单时启动整行的拖拽手势。 */}
        <span
          className="k:relative k:z-10 k:flex k:shrink-0 k:items-center"
          onPointerDown={(event) => event.stopPropagation()}
        >
          <MoreMenu
            alignment="end"
            items={[
              {
                id: 'unread',
                label: message.unread ? 'Mark as read' : 'Mark as unread',
                icon: <MailOpen aria-hidden="true" className={actionIcon} />,
                onSelect: () => onToggleUnread(message.id),
              },
              {
                id: 'archive',
                label: 'Archive',
                icon: <Archive aria-hidden="true" className={actionIcon} />,
                onSelect: () => onArchive(message.id),
              },
              {
                id: 'delete',
                label: 'Delete',
                icon: <Trash2 aria-hidden="true" className={actionIcon} />,
                variant: 'danger',
                onSelect: () => onRemove(message.id),
              },
            ]}
            label={`Actions for ${message.sender}`}
            size="sm"
          />
        </span>
      </div>
    </li>
  );
}

function MailDemo() {
  const [messages, setMessages] = useState(initialMessages);
  const [status, setStatus] = useState('Drag a row, or open its More menu and choose an action.');

  const archive = (id: string) => {
    setMessages((current) => current.filter((message) => message.id !== id));
    setStatus('Archived one message. The row closed itself.');
  };
  const remove = (id: string) => {
    setMessages((current) => current.filter((message) => message.id !== id));
    setStatus('Deleted one message. The row held out before removal.');
  };
  const toggleUnread = (id: string) => {
    setMessages((current) =>
      current.map((message) =>
        message.id === id ? { ...message, unread: !message.unread } : message,
      ),
    );
    setStatus('Toggled the read state from the leading action.');
  };

  return (
    <div className="k:flex k:w-full k:max-w-xl k:flex-col k:gap-3">
      <ul className="k:m-0 k:flex k:list-none k:flex-col k:gap-2 k:p-0">
        {messages.map((message) => (
          <MailRow
            key={message.id}
            message={message}
            onArchive={archive}
            onRemove={remove}
            onToggleUnread={toggleUnread}
          />
        ))}
      </ul>
      {messages.length === 0 ? (
        <p className="k:rounded-control k:border k:border-dashed k:border-line k:px-3 k:py-6 k:text-center k:text-sm k:text-ink-3">
          Inbox empty. Reload the demo to restore the messages.
        </p>
      ) : null}
      <p className="k:m-0 k:text-xs k:text-ink-3" role="status">
        {status}
      </p>
    </div>
  );
}

function ControlledDemo() {
  const swipe = useMemo(
    () =>
      createSwipe({
        trailing: [
          {
            id: 'archive',
            label: 'Archive',
            icon: <Archive aria-hidden="true" className={iconClass} />,
            onActivate: () => setOpen(false),
          },
        ],
      }),
    [],
  );
  const [open, setOpen] = useState(true);
  const action = useSwipeAction(swipe, { itemKey: 'controlled', hasOpen: open, onOpenChange: setOpen });

  return (
    <div className="k:flex k:w-full k:max-w-xl k:flex-col k:gap-2">
      <div className="k:relative k:overflow-hidden k:rounded-control k:border k:border-line">
        {action.layer}
        <div
          ref={action.rowRef}
          {...action.rowProps}
          style={action.rowStyle}
          className="k:relative k:bg-surface k:px-3 k:py-3 k:text-sm k:text-ink"
        >
          Controlled row: open state comes from the page.
        </div>
      </div>
      <label className="k:flex k:items-center k:gap-2 k:text-xs k:text-ink-2">
        <input
          type="checkbox"
          checked={open}
          onChange={(event) => setOpen(event.target.checked)}
          className="k:size-3.5 k:accent-accent"
        />
        hasOpen (uncheck to close, check to open the trailing side)
      </label>
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'inbox',
    title: 'Inbox with leading and trailing actions',
    description:
      'Touch or pointer drag; the last action is the outermost. Delete uses hasRemoval so the row holds out after activation. Every verb is also in the row-end More menu, so mouse and keyboard users never depend on the gesture. In RTL the gesture mirrors.',
    render: MailDemo,
  },
  {
    id: 'controlled',
    title: 'Controlled open state',
    description: 'hasOpen and onOpenChange let the page own whether the row is open.',
    render: ControlledDemo,
  },
];
