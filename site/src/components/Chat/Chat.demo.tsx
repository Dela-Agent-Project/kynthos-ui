import type { DemoEntry } from '@/docs/types';
import {
  Avatar,
  ChatComposer,
  ChatLayout,
  ChatMessage,
  ChatMessageBubble,
  ChatMessageList,
  ChatMessageMetadata,
  ChatSystemMessage,
  ChatTokenizedText,
  ChatToolCalls,
  type ChatMessageStatus,
  type ChatToolCallItem,
} from '@kynthos/ui';
import { useEffect, useRef, useState } from 'react';

interface DemoMessage {
  id: string;
  sender: 'user' | 'assistant' | 'system';
  name?: string;
  text: string;
  status?: ChatMessageStatus;
  tokenized?: boolean;
}

const tokens = [
  { value: '@dela', label: '@dela', variant: 'accent' as const },
  { value: '/summarize', label: '/summarize', variant: 'default' as const },
];

const initialMessages: DemoMessage[] = [
  { id: 'm1', sender: 'system', text: 'Today' },
  {
    id: 'm2',
    sender: 'assistant',
    name: 'Navi',
    text: 'Assignment 4 is due Friday. I can summarize the prompt or list the open questions.',
  },
  {
    id: 'm3',
    sender: 'user',
    text: 'Summarize the prompt and mention the rubric, thanks @dela.',
    status: 'read',
    tokenized: true,
  },
  {
    id: 'm4',
    sender: 'assistant',
    name: 'Navi',
    text: 'Here is the short version: implement a scheduler, compare two policies, and report the measurements. The rubric weights the report at 60%.',
  },
];

const toolCalls: ChatToolCallItem[] = [
  { name: 'read_file', status: 'complete', target: 'assignment-4.md', duration: '120ms' },
  { name: 'search_notes', status: 'complete', target: 'scheduler rubric', duration: '240ms' },
];

const replyText =
  'Noted. I will keep the next answer short and put the measurement table first.';

function LiveChatDemo() {
  const [messages, setMessages] = useState<DemoMessage[]>(initialMessages);
  const [isSending, setIsSending] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const nextId = useRef(5);

  useEffect(() => {
    return () => {
      if (timerRef.current != null) clearTimeout(timerRef.current);
    };
  }, []);

  const handleSubmit = (text: string) => {
    const id = `m${nextId.current++}`;
    setMessages((current) => [
      ...current,
      { id, sender: 'user', text, status: 'sending' as ChatMessageStatus },
    ]);
    setIsSending(true);
    timerRef.current = setTimeout(() => {
      setMessages((current) => [
        ...current.map((message) =>
          message.id === id ? { ...message, status: 'read' as ChatMessageStatus } : message,
        ),
        {
          id: `m${nextId.current++}`,
          sender: 'assistant',
          name: 'Navi',
          text: replyText,
        },
      ]);
      setIsSending(false);
    }, 900);
  };

  return (
    <div className="k:h-96 k:w-full k:max-w-2xl k:overflow-hidden k:rounded-card k:border k:border-line k:bg-page">
      <ChatLayout
        composer={
          <ChatComposer
            isSending={isSending}
            onSubmit={handleSubmit}
            placeholder="Ask about the assignment…"
          />
        }
      >
        <ChatMessageList>
          {messages.map((message) =>
            message.sender === 'system' ? (
              <ChatSystemMessage key={message.id} variant="divider">
                {message.text}
              </ChatSystemMessage>
            ) : (
              <ChatMessage
                avatar={
                  message.sender === 'assistant' ? (
                    <Avatar name="Navi" size="sm" />
                  ) : (
                    <Avatar name="You" size="sm" />
                  )
                }
                key={message.id}
                sender={message.sender}
              >
                <ChatMessageBubble
                  metadata={
                    <ChatMessageMetadata
                      status={message.status}
                      timestamp={message.sender === 'user' ? 'Just now' : '2 minutes ago'}
                    />
                  }
                  name={message.sender === 'assistant' ? message.name : undefined}
                >                  {message.tokenized ? (
                    <ChatTokenizedText tokens={tokens}>{message.text}</ChatTokenizedText>
                  ) : (
                    message.text
                  )}
                </ChatMessageBubble>
                {message.id === 'm4' ? <ChatToolCalls calls={toolCalls} /> : null}
              </ChatMessage>
            ),
          )}
        </ChatMessageList>
      </ChatLayout>
    </div>
  );
}

function AnatomyDemo() {
  return (
    <div className="k:flex k:w-full k:max-w-2xl k:flex-col k:gap-5">
      <ChatMessage
        avatar={<Avatar name="Navi" size="sm" />}
        sender="assistant"
      >
        <ChatMessageBubble
          metadata={<ChatMessageMetadata footer="Navi 1.0" timestamp="10:02" />}
          name="Navi"
        >
          A named assistant message; the name sits on the bubble and the metadata follows it.
        </ChatMessageBubble>
      </ChatMessage>

      <ChatMessage sender="user">
        <ChatMessageBubble
          metadata={<ChatMessageMetadata status="delivered" timestamp="10:03" />}
        >
          A user message aligns to the end and reverses its metadata row.
        </ChatMessageBubble>
      </ChatMessage>

      <ChatSystemMessage>Navi joined the conversation</ChatSystemMessage>
      <ChatSystemMessage tone="info">Context refreshed from the course page</ChatSystemMessage>
      <ChatSystemMessage tone="warning">Search is unavailable; answers use cached notes</ChatSystemMessage>
      <ChatSystemMessage tone="error">The last request failed. Try again.</ChatSystemMessage>
    </div>
  );
}

function ToolStatesDemo() {
  return (
    <div className="k:flex k:w-full k:max-w-2xl k:flex-col k:gap-4">
      <ChatToolCalls
        calls={[
          {
            name: 'read_file',
            status: 'complete',
            target: 'Button.tsx',
            duration: '120ms',
            resultDetail: <pre className="k:m-0 k:font-mono">export function Button() {'{ … }'}</pre>,
          },
        ]}
      />
      <ChatToolCalls
        calls={[
          { name: 'search_notes', status: 'running', target: 'scheduler rubric' },
          { name: 'edit_file', status: 'complete', target: 'report.md', additions: 12, deletions: 3, duration: '340ms' },
          { name: 'run_tests', status: 'pending', target: 'npm test' },
        ]}
        defaultIsExpanded
      />
      <ChatToolCalls
        calls={[
          {
            name: 'run_tests',
            status: 'error',
            target: 'npm test',
            errorMessage: 'Command exited with code 1',
            stats: <span className="k:text-xs k:text-ink-3">3 failed</span>,
          },
        ]}
      />
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'live',
    title: 'A working conversation',
    description:
      'Send with Enter; Shift+Enter adds a line. While the reply is pending the composer is aria-busy and the send action becomes a stop action.',
    render: LiveChatDemo,
  },
  {
    id: 'anatomy',
    title: 'Messages, bubbles, and system notices',
    description:
      'Sender alignment, name and metadata slots, and the four system notice tones.',
    render: AnatomyDemo,
  },
  {
    id: 'tools',
    title: 'Tool call states',
    description:
      'Single calls inline, several collapsed with the latest visible, pending/running/complete/error, and an expandable result detail.',
    render: ToolStatesDemo,
  },
];
