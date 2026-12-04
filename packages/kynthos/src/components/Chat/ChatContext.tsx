import * as React from 'react';
import type { RefObject } from 'react';

// Chat 家族共享的上下文：消息发送者/密度、列表密度、布局滚动容器、
// 编写器值契约。编写器上下文是公开组合 API（useChatComposerContext），
// 自定义输入可以接同一套 value/onSubmit/canSend。

export type ChatMessageSender = 'user' | 'assistant' | 'system';
export type ChatDensity = 'compact' | 'balanced' | 'spacious';

export interface ChatMessageContextValue {
  sender: ChatMessageSender;
  density: ChatDensity;
}

export const ChatMessageContext = React.createContext<ChatMessageContextValue | null>(null);
ChatMessageContext.displayName = 'ChatMessageContext';

export function useChatMessageContext(): ChatMessageContextValue | null {
  return React.useContext(ChatMessageContext);
}

export interface ChatListContextValue {
  density: ChatDensity;
}

export const ChatListContext = React.createContext<ChatListContextValue | null>(null);
ChatListContext.displayName = 'ChatListContext';

export function useChatListContext(): ChatListContextValue | null {
  return React.useContext(ChatListContext);
}

/** 编写器输入可以注册的聚焦控制；自定义输入实现自己支持的部分。 */
export interface ChatComposerInputControl {
  focus: () => void;
}

export interface ChatComposerContextValue {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (value: string) => void;
  placeholder: string;
  isDisabled: boolean;
  isStopShown: boolean;
  canSend: boolean;
  /** 发送中：body 带 aria-busy，输入禁用，停止按钮仍可点。 */
  isSending: boolean;
  onStop?: () => void;
  /** 输入插槽写入聚焦控制，外壳据此驱动输入，不需要知道它的 DOM 形状。 */
  inputControlRef?: RefObject<ChatComposerInputControl | null>;
}

export const ChatComposerContext = React.createContext<ChatComposerContextValue | null>(null);
ChatComposerContext.displayName = 'ChatComposerContext';

export function useChatComposerContext(): ChatComposerContextValue | null {
  return React.useContext(ChatComposerContext);
}

export interface ChatLayoutContextValue {
  scrollContainerRef: RefObject<HTMLElement | null>;
  contentRef: (element: HTMLElement | null) => void;
}

export const ChatLayoutContext = React.createContext<ChatLayoutContextValue | null>(null);
ChatLayoutContext.displayName = 'ChatLayoutContext';

export function useChatLayoutContext(): ChatLayoutContextValue | null {
  return React.useContext(ChatLayoutContext);
}
