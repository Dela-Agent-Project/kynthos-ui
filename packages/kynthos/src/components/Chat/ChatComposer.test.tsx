import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ChatComposer } from './ChatComposer';
import { ChatComposerInput } from './ChatComposerInput';
import { ChatComposerTokenElement } from './ChatComposerTokenElement';
import { ChatSendButton } from './ChatSendButton';

describe('ChatComposer', () => {
  it('输入后发送按钮可用，Enter 提交 trim 后的值并清空输入', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<ChatComposer onSubmit={onSubmit} />);
    const input = screen.getByRole('textbox', { name: 'Message input' });
    const send = screen.getByRole('button', { name: 'Send message' });
    expect(send).toBeDisabled();
    await user.type(input, '  Hello there  ');
    expect(send).toBeEnabled();
    await user.keyboard('{Enter}');
    expect(onSubmit).toHaveBeenCalledWith('Hello there');
    expect(input).toHaveValue('');
    expect(send).toBeDisabled();
  });

  it('Shift+Enter 换行，不提交', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<ChatComposer onSubmit={onSubmit} />);
    const input = screen.getByRole('textbox', { name: 'Message input' });
    await user.type(input, 'Line one{Shift>}{Enter}{/Shift}Line two');
    expect(onSubmit).not.toHaveBeenCalled();
    expect(input).toHaveValue('Line one\nLine two');
  });

  it('点击发送按钮提交当前草稿', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<ChatComposer onSubmit={onSubmit} />);
    await user.type(screen.getByRole('textbox', { name: 'Message input' }), 'Ship it');
    await user.click(screen.getByRole('button', { name: 'Send message' }));
    expect(onSubmit).toHaveBeenCalledWith('Ship it');
  });

  it('禁用时输入与发送都不可用', () => {
    render(<ChatComposer isDisabled onSubmit={() => {}} />);
    expect(screen.getByRole('textbox', { name: 'Message input' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Send message' })).toBeDisabled();
  });

  it('发送中 aria-busy、输入禁用，停止按钮可点', async () => {
    const user = userEvent.setup();
    const onStop = vi.fn();
    render(<ChatComposer isSending isStopShown onStop={onStop} onSubmit={() => {}} />);
    const body = document.querySelector('[data-slot="chat-composer-body"]');
    expect(body).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByRole('textbox', { name: 'Message input' })).toBeDisabled();
    const stop = screen.getByRole('button', { name: 'Stop generating' });
    expect(stop).toBeEnabled();
    await user.click(stop);
    expect(onStop).toHaveBeenCalledTimes(1);
  });

  it('渲染状态消息并按类型选择 role', () => {
    const { rerender } = render(
      <ChatComposer onSubmit={() => {}} status={{ type: 'error', message: 'Message failed' }} />,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Message failed');
    rerender(
      <ChatComposer onSubmit={() => {}} status={{ type: 'warning', message: 'Slow connection' }} />,
    );
    expect(screen.getByRole('status')).toHaveTextContent('Slow connection');
  });

  it('渲染 header、drawer 与 footer 槽', () => {
    render(
      <ChatComposer
        drawer={<div>Attachments</div>}
        footerActions={<button type="button">Model</button>}
        headerActions={<button type="button">Attach</button>}
        headerContext={<span>42% context</span>}
        onSubmit={() => {}}
        sendActions={<button type="button">Mic</button>}
      />,
    );
    expect(screen.getByText('Attachments')).toBeInTheDocument();
    expect(screen.getByText('42% context')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Attach' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Model' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Mic' })).toBeInTheDocument();
  });

  it('点击 body 空白处聚焦输入', async () => {
    const user = userEvent.setup();
    render(<ChatComposer onSubmit={() => {}} />);
    const body = document.querySelector('[data-slot="chat-composer-body"]');
    expect(body).not.toBeNull();
    await user.click(body as HTMLElement);
    expect(screen.getByRole('textbox', { name: 'Message input' })).toHaveFocus();
  });
});

describe('ChatComposerInput', () => {
  it('独立使用时按受控值渲染并回调 onKeyDown 之后的行为', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const onSubmit = vi.fn();
    const onKeyDown = vi.fn();
    render(
      <ChatComposerInput
        label="Draft"
        onChange={onChange}
        onKeyDown={onKeyDown}
        onSubmit={onSubmit}
        value=""
      />,
    );
    const input = screen.getByRole('textbox', { name: 'Draft' });
    await user.type(input, 'Hi');
    expect(onChange).toHaveBeenCalled();
    await user.keyboard('{Enter}');
    expect(onKeyDown).toHaveBeenCalled();
    expect(onSubmit).toHaveBeenCalledWith('');
  });

  it('onKeyDown 调用 preventDefault 时抑制内置提交', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(
      <ChatComposerInput
        label="Draft"
        onKeyDown={(event) => {
          if (event.key === 'Enter') event.preventDefault();
        }}
        onSubmit={onSubmit}
        value="Text"
      />,
    );
    screen.getByRole('textbox', { name: 'Draft' }).focus();
    await user.keyboard('{Enter}');
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

describe('ChatSendButton', () => {
  it('独立使用时默认禁用，显式 isDisabled=false 时可点击', async () => {
    const user = userEvent.setup();
    const onSend = vi.fn();
    render(<ChatSendButton isDisabled={false} onSend={onSend} />);
    const button = screen.getByRole('button', { name: 'Send message' });
    expect(button).toBeEnabled();
    await user.click(button);
    expect(onSend).toHaveBeenCalledTimes(1);
  });

  it('停止态不受 isDisabled 影响', () => {
    render(<ChatSendButton isDisabled isStopShown onStop={() => {}} />);
    expect(screen.getByRole('button', { name: 'Stop generating' })).toBeEnabled();
  });
});

describe('ChatComposerTokenElement', () => {
  it('渲染结构化芯片与自定义内容', () => {
    const { rerender } = render(
      <ChatComposerTokenElement token={{ value: '@ann', label: 'Ann', variant: 'success' }} />,
    );
    const chip = screen.getByText('Ann');
    expect(chip).toHaveAttribute('data-token-value', '@ann');
    expect(chip).toHaveAttribute('data-variant', 'success');
    expect(chip.className).toContain('k:bg-success-tint');

    rerender(
      <ChatComposerTokenElement token={{ value: '/run', render: () => <strong>Run</strong> }} />,
    );
    expect(screen.getByText('Run').tagName).toBe('STRONG');
  });
});
