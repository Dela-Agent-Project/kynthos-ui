import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ChatToolCalls, type ChatToolCallItem } from './ChatToolCalls';

const calls: ChatToolCallItem[] = [
  { name: 'read_file', status: 'complete', target: 'Button.tsx', duration: '120ms' },
  { name: 'run_tests', status: 'running', target: 'npm test' },
];

describe('ChatToolCalls', () => {
  it('单个调用直接内联展示，不渲染组摘要', () => {
    render(<ChatToolCalls calls={[calls[0] as ChatToolCallItem]} />);
    expect(screen.getByText('read_file')).toBeInTheDocument();
    expect(screen.getByText('Button.tsx')).toBeInTheDocument();
    expect(screen.getByText('120ms')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /tool calls/i })).toBeNull();
  });

  it('多个调用折叠为摘要并露出最新一项，展开后展示全部', async () => {
    const user = userEvent.setup();
    render(<ChatToolCalls calls={calls} />);
    const summary = screen.getByRole('button', { name: '2 tool calls' });
    expect(summary).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByText('run_tests')).toBeInTheDocument();
    expect(screen.queryByText('read_file')).toBeNull();

    await user.click(summary);
    expect(summary).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('read_file')).toBeInTheDocument();
    expect(screen.getByText('run_tests')).toBeInTheDocument();
  });

  it('受控展开状态与自定义摘要标签', async () => {
    const user = userEvent.setup();
    const onExpandedChange = vi.fn();
    render(
      <ChatToolCalls
        calls={calls}
        isExpanded
        label="Working"
        onExpandedChange={onExpandedChange}
      />,
    );
    const summary = screen.getByRole('button', { name: 'Working' });
    expect(summary).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('read_file')).toBeInTheDocument();
    await user.click(summary);
    expect(onExpandedChange).toHaveBeenCalledWith(false);
  });

  it('调用行允许收缩，长工具名与 target 截断而不越过气泡边界', () => {
    render(
      <ChatToolCalls
        calls={[
          {
            name: 'mcp__filesystem__read_file',
            status: 'complete',
            target: '/a/very/long/path/that/should/not/push/the/row/wider/than/the/bubble.tsx',
            duration: '120ms',
          },
        ]}
      />,
    );
    const root = document.querySelector('[data-slot="chat-tool-calls"]');
    const row = document.querySelector('[data-slot="chat-tool-call"] > div');
    const list = document.querySelector('[data-slot="chat-tool-calls-list"]');
    expect(root).toHaveClass('k:min-w-0', 'k:max-w-full');
    expect(list).toHaveClass('k:min-w-0', 'k:max-w-full');
    expect(row).toHaveClass('k:w-full', 'k:min-w-0', 'k:max-w-full');
    expect(screen.getByText('mcp__filesystem__read_file')).toHaveClass('k:truncate');
    expect(screen.getByText('/a/very/long/path/that/should/not/push/the/row/wider/than/the/bubble.tsx')).toHaveClass(
      'k:truncate',
      'k:min-w-0',
    );
  });

  it('running 状态播报 Running，error 状态显示错误信息', () => {
    render(
      <ChatToolCalls
        calls={[
          { name: 'run_tests', status: 'running' },
          { name: 'edit_file', status: 'error', errorMessage: 'Command exited with code 1' },
        ]}
        defaultIsExpanded
      />,
    );
    expect(screen.getByText('Running')).toBeInTheDocument();
    expect(screen.getByText('Error')).toBeInTheDocument();
    expect(screen.getByText('Command exited with code 1')).toBeInTheDocument();
  });

  it('可折叠 resultDetail，按钮名随状态变化', async () => {
    const user = userEvent.setup();
    render(
      <ChatToolCalls
        calls={[
          {
            name: 'edit_file',
            status: 'complete',
            resultDetail: <pre>+ added line</pre>,
          },
        ]}
      />,
    );
    expect(screen.queryByText('+ added line')).not.toBeVisible();
    const toggle = screen.getByRole('button', { name: 'Show details for edit_file' });
    await user.click(toggle);
    expect(screen.getByText('+ added line')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Hide details for edit_file' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
  });

  it('状态更新不会换掉行的 key：展开的详情与按钮保持不变', async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <ChatToolCalls
        calls={[{ name: 'edit_file', status: 'running', resultDetail: <pre>+ added line</pre> }]}
      />,
    );
    const toggle = screen.getByRole('button', { name: 'Show details for edit_file' });
    await user.click(toggle);
    const detail = document.querySelector('[data-slot="chat-tool-call-detail"]') as HTMLElement;
    const detailId = detail.id;
    expect(detail).toBeVisible();

    // 流式更新：status / target / node 都变了，但行的 key 必须保持稳定。
    rerender(
      <ChatToolCalls
        calls={[
          {
            name: 'edit_file',
            status: 'complete',
            target: 'Button.tsx',
            node: 'sandbox',
            duration: '1.2s',
            resultDetail: <pre>+ added line</pre>,
          },
        ]}
      />,
    );

    expect(document.querySelector('[data-slot="chat-tool-call-detail"]')).toBe(detail);
    expect(detail.id).toBe(detailId);
    expect(detail).toBeVisible();
    expect(screen.getByRole('button', { name: 'Hide details for edit_file' })).toBeInTheDocument();
  });

  it('折叠与展开之间行的 key 与 detail id 不重新编号', async () => {
    const user = userEvent.setup();
    render(
      <ChatToolCalls
        calls={[
          { name: 'read_file', status: 'complete', resultDetail: <pre>first</pre> },
          { name: 'run_tests', status: 'complete', resultDetail: <pre>second</pre> },
        ]}
      />,
    );
    const collapsedDetail = document.querySelector(
      '[data-slot="chat-tool-call-detail"]',
    ) as HTMLElement;
    const collapsedId = collapsedDetail.id;

    await user.click(screen.getByRole('button', { name: '2 tool calls' }));

    const details = document.querySelectorAll('[data-slot="chat-tool-call-detail"]');
    expect(details).toHaveLength(2);
    // 折叠时只渲染最后一条，展开后它必须还是同一个节点、同一个 id。
    expect(details[1]).toBe(collapsedDetail);
    expect(details[1]?.id).toBe(collapsedId);
  });
});
