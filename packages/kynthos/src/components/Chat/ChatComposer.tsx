import * as React from 'react';
import { cn } from '../../lib/cn';
import { ChatComposerContext, type ChatComposerInputControl } from './ChatContext';
import { ChatComposerInput } from './ChatComposerInput';
import { ChatSendButton } from './ChatSendButton';

// 编写器外壳：drawer / header / input / footer / 发送按钮 / 状态消息的命名槽。
// 受控或非受控草稿；Enter 提交由 ChatComposerInput 处理，这里只管值契约。
// elevation 与 Card 用同一套阴影映射：none 不加阴影，low=shadow-btn，
// med=shadow-card，high=shadow-raised；默认 med 保留原本抬起的表面。

export type ChatComposerDensity = 'compact' | 'balanced' | 'spacious';

export interface ChatComposerStatus {
  type: 'error' | 'warning';
  message?: string;
}

export interface ChatComposerProps
  extends Omit<React.ComponentProps<'div'>, 'onSubmit' | 'defaultValue' | 'onChange'> {
  /** 用户提交消息时调用；值已 trim 且非空。 */
  onSubmit: (value: string) => void;
  /** 请求停止生成。 */
  onStop?: () => void;
  /** 显示停止按钮而不是发送按钮。 */
  isStopShown?: boolean;
  /** 发送中：body 带 aria-busy，输入禁用，发送按钮禁用；停止按钮仍可点。 */
  isSending?: boolean;
  /** 受控输入值。 */
  value?: string;
  /** 受控变化。 */
  onChange?: (value: string) => void;
  /** 非受控初始值。 */
  defaultValue?: string;
  /** @default 'Type a message...' */
  placeholder?: string;
  /** @default false */
  isDisabled?: boolean;
  /** @default 'balanced' */
  density?: ChatComposerDensity;
  /** 阴影深度，与 Card 同一套映射。@default 'med' */
  elevation?: 'none' | 'low' | 'med' | 'high';
  /** 输入上方的附件/上下文抽屉。 */
  drawer?: React.ReactNode;
  /** 标题左侧操作。 */
  headerActions?: React.ReactNode;
  /** 标题右侧上下文信息。 */
  headerContext?: React.ReactNode;
  /** 自定义输入，替换默认 ChatComposerInput。 */
  input?: React.ReactNode;
  /** 页脚左侧操作。 */
  footerActions?: React.ReactNode;
  /** 发送按钮左侧的操作。 */
  sendActions?: React.ReactNode;
  /** 自定义发送按钮，替换默认 ChatSendButton。 */
  sendButton?: React.ReactNode;
  /** 编写器上方或下方的错误/警告。 */
  status?: ChatComposerStatus;
  /** @default 'bottom' */
  statusPosition?: 'top' | 'bottom';
}

function ChatComposer({
  onSubmit,
  onStop,
  isStopShown = false,
  isSending = false,
  value,
  onChange,
  defaultValue = '',
  placeholder = 'Type a message...',
  isDisabled = false,
  density = 'balanced',
  elevation = 'low',
  drawer,
  headerActions,
  headerContext,
  input,
  footerActions,
  sendActions,
  sendButton,
  status,
  statusPosition = 'bottom',
  className,
  ...rest
}: ChatComposerProps) {
  const [internalValue, setInternalValue] = React.useState(defaultValue);
  const resolvedValue = value ?? internalValue;
  const bodyRef = React.useRef<HTMLDivElement | null>(null);
  const inputControlRef = React.useRef<ChatComposerInputControl | null>(null);

  const updateValue = React.useCallback(
    (next: string) => {
      if (value === undefined) setInternalValue(next);
      onChange?.(next);
    },
    [onChange, value],
  );

  const submitValue = React.useCallback(
    (next: string) => {
      const trimmed = next.trim();
      if (isDisabled || isSending || trimmed === '') return;
      onSubmit(trimmed);
      updateValue('');
    },
    [isDisabled, isSending, onSubmit, updateValue],
  );

  const canSend = resolvedValue.trim() !== '' && !isDisabled && !isSending;

  const contextValue = React.useMemo(
    () => ({
      value: resolvedValue,
      onChange: updateValue,
      onSubmit: submitValue,
      placeholder,
      isDisabled,
      isStopShown,
      canSend,
      isSending,
      onStop,
      inputControlRef,
    }),
    [
      resolvedValue,
      updateValue,
      submitValue,
      placeholder,
      isDisabled,
      isStopShown,
      canSend,
      isSending,
      onStop,
    ],
  );

  const handleBodyClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    if (target.closest('button, a, input, textarea, select, [role="button"], [contenteditable="true"]')) {
      return;
    }
    if (inputControlRef.current != null) {
      inputControlRef.current.focus();
      return;
    }
    bodyRef.current?.querySelector<HTMLTextAreaElement>('textarea')?.focus();
  };

  const statusElement =
    status != null && status.message != null ? (
      <div
        className={cn(
          'k:flex k:items-center k:gap-2 k:rounded-control k:px-2.5 k:py-1.5 k:text-xs',
          status.type === 'error'
            ? 'k:bg-danger-tint k:text-danger-ink'
            : 'k:bg-warning-tint k:text-warning-ink',
        )}
        data-slot="chat-composer-status"
        data-status={status.type}
        role={status.type === 'error' ? 'alert' : 'status'}
      >
        {status.message}
      </div>
    ) : null;

  return (
    <ChatComposerContext.Provider value={contextValue}>
      <div
        className={cn('kynthos-chat-composer k:flex k:flex-col k:gap-2', className)}
        data-density={density}
        data-disabled={isDisabled || undefined}
        data-slot="chat-composer"
        {...rest}
      >
        {statusPosition === 'top' ? statusElement : null}
        {drawer}

        <div
          ref={bodyRef}
          aria-busy={isSending || undefined}
          className={cn(
            'kynthos-chat-composer-body k:flex k:flex-col k:gap-2 k:rounded-card k:border k:border-line k:bg-surface k:focus-within:outline-2 k:focus-within:outline-solid k:focus-within:outline-offset-2 k:focus-within:outline-accent',
            density === 'compact' ? 'k:p-2' : 'k:p-3',
            elevation === 'low' ? 'k:shadow-card' : 'k:shadow-none',
          )}
          data-elevation={elevation}
          data-slot="chat-composer-body"
          onClick={handleBodyClick}
        >
          {headerActions != null || headerContext != null ? (
            <div className="k:flex k:items-center k:justify-between k:gap-2" data-slot="chat-composer-header">
              <div className="k:flex k:min-w-0 k:items-center k:gap-1">{headerActions}</div>
              <div className="k:flex k:min-w-0 k:items-center k:gap-2">{headerContext}</div>
            </div>
          ) : null}

          <div className="k:flex k:min-w-0 k:flex-col" data-slot="chat-composer-input">
            {input ?? <ChatComposerInput />}
          </div>

          <div className="k:flex k:items-center k:justify-between k:gap-2" data-slot="chat-composer-footer">
            <div className="k:flex k:min-w-0 k:items-center k:gap-1">{footerActions}</div>
            <div className="k:flex k:items-center k:gap-1">
              {sendActions}
              {sendButton ?? <ChatSendButton />}
            </div>
          </div>
        </div>

        {statusPosition === 'bottom' ? statusElement : null}
      </div>
    </ChatComposerContext.Provider>
  );
}

export { ChatComposer };
