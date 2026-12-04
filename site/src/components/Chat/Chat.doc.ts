import type { ComponentDoc } from '@/docs/types';

const doc: ComponentDoc = {
  slug: 'chat',
  name: 'Chat',
  title: 'Chat',
  summary:
    'Composable primitives for AI and human conversations: a layout shell with a docked composer, a log-style message list, sender-aware messages and bubbles, system notices, tool calls, tokenized text, and a controlled composer with Enter to send.',
  category: 'display',
  status: 'new',
  batch: 24,
  props: [
    {
      name: 'ChatLayout',
      type: '{ children, composer, emptyState?, scrollButton?, scrollRef?, density? }',
      description:
        'Layout shell. children is the message area; composer is docked behind a frosted layer. scrollButton defaults to ChatLayoutScrollButton and null hides it. scrollRef delegates scrolling to an external container. density is compact, balanced, or spacious.',
    },
    {
      name: 'ChatLayoutScrollButton',
      type: '{ isVisible, label?, onClick }',
      description:
        'Floating pill that appears when the reader scrolls away from the latest message. A label expands it and names it, for example "New messages".',
    },
    {
      name: 'ChatMessageList',
      type: '{ children, emptyState?, scrollToTopAction?, density?, gap?, align?, isStreaming? }',
      description:
        'role="log" with aria-live="polite" and a tab stop. density flows to messages; gap overrides row spacing with the spacing scale. align bottom keeps short lists above the composer. isStreaming marks the log aria-busy so partial tokens are not re-announced.',
    },
    {
      name: 'ChatMessage',
      type: '{ sender, children, avatar?, name?, metadata?, density? }',
      description:
        'Article per message. sender is user, assistant, or system and decides alignment. avatar/name/metadata are slots; system messages render none of them. The visible name labels the article; otherwise it is "Message from <sender>".',
    },
    {
      name: 'ChatMessageBubble',
      type: '{ children, variant?, name?, metadata?, group?, width? }',
      description:
        'Reads sender and density from ChatMessage. variant filled uses a sender-colored surface; ghost keeps alignment padding without a boundary. name and metadata align with bubble padding. group first/middle/last tightens the sender-side corners. width replaces the default max(80%, 280px) cap.',
    },
    {
      name: 'ChatMessageMetadata',
      type: '{ timestamp?, footer?, status? }',
      description:
        'Metadata row: timestamp · footer · delivery status. status is sending, sent, delivered, read, or error. Direction reverses for user messages. Renders nothing when every slot is empty.',
    },
    {
      name: 'ChatSystemMessage',
      type: '{ children, variant?, icon?, tone? }',
      description:
        'Centered non-sender notice. variant default is a status line; divider adds labelled rules for date or section breaks. tone info/warning/error is a Kynthos extension that maps to existing semantic text colors.',
    },
    {
      name: 'ChatComposer',
      type: '{ onSubmit, onStop?, isStopShown?, isSending?, value?, onChange?, defaultValue?, placeholder?, isDisabled?, density?, elevation?, ...slots }',
      description:
        'Composer shell with drawer, headerActions, headerContext, input, footerActions, sendActions, sendButton, status, and statusPosition slots. Controlled or uncontrolled draft. isSending sets aria-busy, disables the input and send, and keeps stop available.',
    },
    {
      name: 'ChatComposerInput',
      type: '{ value?, onChange?, placeholder?, maxRows?, label?, isDisabled?, onSubmit?, onKeyDown?, onPaste?, onFiles? }',
      description:
        'Textarea input. Enter submits, Shift+Enter inserts a newline, IME composition never submits, and onKeyDown can preventDefault first. Inside ChatComposer the value contract comes from context. Auto-grows up to maxRows.',
    },
    {
      name: 'ChatSendButton',
      type: "{ isStopShown?, isDisabled?, onSend?, onStop?, sendIcon?, stopIcon?, size? }",
      description:
        'Circular send/stop toggle. Reads composer context by default; every value can be overridden for standalone use. The stop state is never disabled by isDisabled.',
    },
    {
      name: 'ChatToolCalls',
      type: '{ calls, label?, isExpanded?, defaultIsExpanded?, onExpandedChange? }',
      description:
        'One call renders inline; several collapse into a summary that still shows the latest call. Each call shows status, name, node badge, target, diff counts, duration, and an optional resultDetail panel.',
    },
    {
      name: 'ChatTokenizedText',
      type: '{ children: string, tokens? }',
      description:
        'Replaces literal token values in stored text with chips. Longest value wins; empty values are ignored; unmatched text is preserved. Safe subset: no token grammar is parsed.',
    },
    {
      name: 'ChatComposerTokenElement',
      type: '{ token }',
      description:
        'Renders one token chip outside the input. A badge config gives a labeled chip; a custom token supplies render(). The serialized value is exposed as data-token-value.',
    },
    {
      name: 'useChatComposerContext',
      type: '() => ChatComposerContextValue | null',
      description:
        'Public composition hook for custom inputs: value, onChange, onSubmit, canSend, isSending, and the inputControlRef focus seam.',
    },
  ],
  states: [
    { state: 'default', behavior: 'A closed log, messages aligned by sender, and a composer with an empty draft.' },
    { state: 'hover', behavior: 'Scroll button and composer controls use the shared hover surface; the bubble itself does not react.' },
    { state: 'active', behavior: 'Send and stop buttons press with the shared button feedback; dragging the scroll pill is not supported.' },
    {
      state: 'focus-visible',
      behavior: 'The log, textarea, send button, tool summary, and detail toggles all show the accent focus ring.',
    },
    { state: 'disabled', behavior: 'The composer input and send action are disabled; the row stays readable and the stop action remains available while sending.' },
    { state: 'loading', behavior: 'isStreaming marks the log aria-busy; isSending marks the composer body aria-busy and shows the stop action.' },
    { state: 'readonly', behavior: 'Not applicable in v1; render messages without a composer for a read-only transcript.' },
    { state: 'error', behavior: 'ChatSystemMessage tone="error" and composer status type="error" use danger text and an alert role.' },
    { state: 'empty', behavior: 'ChatMessageList and ChatLayout render their emptyState when there is no content.' },
  ],
  a11y: [
    {
      criterion: 'Log semantics (ARIA)',
      implementation:
        'ChatMessageList is role="log" with aria-live="polite"; isStreaming sets aria-busy so completed messages announce once.',
    },
    {
      criterion: 'Keyboard entry (WCAG 2.1.1)',
      implementation:
        'Enter sends, Shift+Enter inserts a newline, IME composition is respected, and the textarea and send button are native controls in order.',
    },
    {
      criterion: 'Message labels',
      implementation:
        'Each message is an article labelled by its visible name or by "Message from <sender>". Delivery status has its own accessible label.',
    },
    {
      criterion: 'Tool call status (WCAG 4.1.3)',
      implementation:
        'Status icons are decorative and each row carries a visually hidden status word; errors also print the message.',
    },
  ],
  theming: [
    {
      hook: '.kynthos-chat-layout / .kynthos-chat-message / .kynthos-chat-message-bubble / .kynthos-chat-composer',
      description: 'Stable classes with data-sender, data-density, data-variant, and data-status attributes.',
    },
    {
      hook: '--kynthos-surface / --kynthos-inset / --kynthos-accent-tint / --kynthos-ink-2',
      description: 'Bubbles, dock, and composer use surface, inset, accent-tint, and ink tokens.',
    },
  ],
  related: ['avatar', 'button', 'textarea', 'empty-state', 'swipe'],
};

export default doc;
