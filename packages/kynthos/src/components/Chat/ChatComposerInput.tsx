import * as React from 'react';
import { cn } from '../../lib/cn';
import { useChatComposerContext } from './ChatContext';

// 聊天编写器的输入：普通 textarea + Enter 发送 / Shift+Enter 换行 +
// 受控值 + 自动增高 + 文件粘贴/拖放回调。
//
// v1 边界（记入 PARITY）：不实现 contentEditable 令牌编辑器、@/ 触发菜单、
// 消息历史回溯与序列化令牌值；ChatComposerToken 仍可用于发送后的展示。

export interface ChatComposerInputProps
  extends Omit<
    React.ComponentProps<'textarea'>,
    'value' | 'onChange' | 'onSubmit' | 'onPaste' | 'rows'
  > {
  /** 受控值；在 ChatComposer 内省略时读上下文。 */
  value?: string;
  /** 值变化；在 ChatComposer 内省略时读上下文。 */
  onChange?: (value: string) => void;
  /** 输入为空时的占位文案。 */
  placeholder?: string;
  /** 滚动前的最大可见行数。@default 8 */
  maxRows?: number;
  /** 屏幕阅读器播报的标签。@default 'Message input' */
  label?: string;
  /** 禁用输入；在 ChatComposer 内省略时读上下文（发送中也禁用）。 */
  isDisabled?: boolean;
  /** Enter（不带 Shift）提交。 */
  onSubmit?: (value: string) => void;
  /** 原生按键处理器，在内置 Enter 行为之前调用；preventDefault 可抑制提交。 */
  onKeyDown?: React.KeyboardEventHandler<HTMLTextAreaElement>;
  /** 粘贴纯文本；返回 true 表示调用方已处理，内置插入被跳过。 */
  onPaste?: (event: React.ClipboardEvent<HTMLTextAreaElement>, text: string) => boolean | void;
  /** 粘贴或拖放文件。 */
  onFiles?: (files: File[]) => void;
}

const DEFAULT_MAX_ROWS = 8;
const FALLBACK_LINE_HEIGHT = 20;

function ChatComposerInput({
  value,
  onChange,
  placeholder,
  maxRows = DEFAULT_MAX_ROWS,
  label = 'Message input',
  isDisabled,
  onSubmit,
  onKeyDown,
  onPaste,
  onFiles,
  className,
  ref,
  onDrop,
  style,
  ...rest
}: ChatComposerInputProps) {
  const context = useChatComposerContext();
  const textareaRef = React.useRef<HTMLTextAreaElement | null>(null);

  const resolvedValue = value ?? context?.value ?? '';
  const resolvedOnChange = onChange ?? context?.onChange;
  const resolvedOnSubmit = onSubmit ?? context?.onSubmit;
  const resolvedPlaceholder =
    placeholder ?? context?.placeholder ?? 'Type a message...';
  const resolvedDisabled = isDisabled ?? context?.isDisabled ?? false;
  const isSending = context?.isSending ?? false;

  const setRef = React.useCallback(
    (node: HTMLTextAreaElement | null) => {
      textareaRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref != null) ref.current = node;
    },
    [ref],
  );

  // 把聚焦控制注册给外壳，让“点空白处聚焦输入”对自定义输入也成立。
  const inputControlRef = context?.inputControlRef;
  React.useEffect(() => {
    if (inputControlRef == null) return;
    inputControlRef.current = {
      focus: () => textareaRef.current?.focus(),
    };
    return () => {
      inputControlRef.current = null;
    };
  }, [inputControlRef]);

  // 自动增高：最多 maxRows 行，之后内部滚动。
  React.useEffect(() => {
    const element = textareaRef.current;
    if (element == null) return;
    element.style.height = 'auto';
    let lineHeight = FALLBACK_LINE_HEIGHT;
    if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
      const measured = Number.parseFloat(window.getComputedStyle(element).lineHeight);
      if (Number.isFinite(measured) && measured > 0) lineHeight = measured;
    }
    const maxHeight = lineHeight * maxRows;
    const scrollHeight = element.scrollHeight;
    if (scrollHeight <= 0) return;
    element.style.height = `${Math.min(scrollHeight, maxHeight)}px`;
    element.style.overflowY = scrollHeight > maxHeight ? 'auto' : 'hidden';
  }, [resolvedValue, maxRows]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    if (event.key !== 'Enter' || event.shiftKey) return;
    // 输入法组字期间的 Enter 永不提交。
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    if (resolvedDisabled || isSending) return;
    resolvedOnSubmit?.(resolvedValue);
  };

  const handlePaste = (event: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const files = Array.from(event.clipboardData?.files ?? []);
    if (files.length > 0 && onFiles != null) {
      event.preventDefault();
      onFiles(files);
      return;
    }
    const text = event.clipboardData?.getData('text/plain') ?? '';
    const result = onPaste?.(event, text);
    if (result === true) event.preventDefault();
  };

  const handleDrop = (event: React.DragEvent<HTMLTextAreaElement>) => {
    onDrop?.(event);
    if (event.defaultPrevented || onFiles == null) return;
    const files = Array.from(event.dataTransfer?.files ?? []);
    if (files.length === 0) return;
    event.preventDefault();
    onFiles(files);
  };

  return (
    <textarea
      {...rest}
      ref={setRef}
      aria-label={label}
      className={cn(
        'kynthos-chat-composer-input k:block k:w-full k:min-w-0 k:resize-none k:border-0 k:bg-transparent k:p-0 k:text-sm k:leading-5 k:text-ink k:outline-none k:placeholder:text-ink-3 k:disabled:cursor-not-allowed k:disabled:opacity-50 k:pointer-coarse:text-base',
        className,
      )}
      data-slot="chat-composer-input"
      disabled={resolvedDisabled || isSending}
      enterKeyHint={rest.enterKeyHint ?? 'send'}
      onChange={(event) => resolvedOnChange?.(event.currentTarget.value)}
      onDrop={handleDrop}
      onKeyDown={handleKeyDown}
      onPaste={handlePaste}
      placeholder={resolvedPlaceholder}
      rows={1}
      style={{ touchAction: 'pan-y', ...style }}
      value={resolvedValue}
    />
  );
}

export { ChatComposerInput };
