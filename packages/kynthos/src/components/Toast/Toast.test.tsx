import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Toast, ToastAction, ToastProvider, ToastViewport } from './Toast';

// 基础渲染：Provider + Viewport 是 Radix 的必需组合；duration 用 Infinity
// 关掉自动关闭计时器，测试不依赖真实时间。
function ToastFixture({
  tone = 'success',
  title = 'Grades synced',
  description = 'All 24 references are verified.',
  onOpenChange,
  duration = Infinity,
  actionable = false,
  onAction,
  closeLabel,
}: {
  tone?: 'neutral' | 'success' | 'danger';
  title?: string;
  description?: string;
  onOpenChange?: (open: boolean) => void;
  duration?: number;
  actionable?: boolean;
  onAction?: () => void;
  closeLabel?: string;
}) {
  return (
    <ToastProvider>
      <ToastViewport />
      <Toast
        tone={tone}
        title={title}
        description={description}
        duration={duration}
        onOpenChange={onOpenChange}
        closeLabel={closeLabel}
      >
        {actionable ? (
          <ToastAction altText="Undo the draft deletion" onClick={onAction}>
            Undo
          </ToastAction>
        ) : null}
      </Toast>
    </ToastProvider>
  );
}

describe('Toast', () => {
  it('渲染标题与描述，根节点带稳定类名、data-slot 与 data-tone', async () => {
    render(<ToastFixture tone="neutral" />);

    const title = await screen.findByText('Grades synced');
    const toast = title.closest('[data-slot="toast"]') as HTMLElement;
    expect(toast).toHaveClass('kynthos-toast', 'k:bg-surface', 'k:rounded-card', 'k:shadow-overlay');
    expect(toast).toHaveAttribute('data-tone', 'neutral');
    expect(toast.querySelector('[data-slot="toast-icon"]')).toHaveClass(
      'k:bg-inset',
      'k:text-ink-2',
    );
    expect(screen.getByText('All 24 references are verified.')).toHaveAttribute(
      'data-slot',
      'toast-description',
    );
  });

  it('标题与描述通过 aria-labelledby / aria-describedby 关联到卡片', async () => {
    render(<ToastFixture />);

    const title = await screen.findByText('Grades synced');
    const toast = title.closest('[data-slot="toast"]') as HTMLElement;
    const description = screen.getByText('All 24 references are verified.');

    expect(toast.getAttribute('aria-labelledby')).toBe(title.id);
    expect(toast.getAttribute('aria-describedby')).toBe(description.id);
    expect(title).toHaveAttribute('data-slot', 'toast-title');
  });

  it('success 用 background 类型：隐藏播报器 role=status 且 aria-live=polite', async () => {
    render(<ToastFixture tone="success" />);
    await screen.findByText('Grades synced');

    const announcer = screen.getByRole('status');
    expect(announcer).toHaveAttribute('aria-live', 'polite');
    // Radix 把 Provider label 与标题拼成播报文本；文本在下一帧渲染。
    await waitFor(() => expect(announcer).toHaveTextContent(/^Notifications\s+Grades synced/));
  });

  // 实测：Radix 的播报器始终是 role="status"；foreground 只把 aria-live 换成
  // assertive，并不会生成 role="alert" 节点。这里断言真实行为，也为避免在
  // 卡片上另加 live role 造成同一条消息播报两次。
  it('danger 用 foreground 类型：同一个播报器改为 assertive', async () => {
    render(<ToastFixture tone="danger" title="Upload failed" />);
    await screen.findByText('Upload failed');

    const announcer = screen.getByRole('status');
    expect(announcer).toHaveAttribute('aria-live', 'assertive');
    await waitFor(() => expect(announcer).toHaveTextContent(/^Notifications\s+Upload failed/));
  });

  it('tone 只改变图标底色与图标色', async () => {
    render(<ToastFixture tone="danger" title="Upload failed" />);
    const icon = (await screen.findByText('Upload failed')).closest('[data-slot="toast"]')!
      .querySelector('[data-slot="toast-icon"]') as HTMLElement;

    expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect(icon).toHaveClass('k:bg-danger-tint', 'k:text-danger-ink');
  });

  it('内置关闭按钮有默认可访问名，点击后请求关闭', async () => {
    const onOpenChange = vi.fn();
    render(<ToastFixture onOpenChange={onOpenChange} />);
    await screen.findByText('Grades synced');

    const close = screen.getByRole('button', { name: 'Dismiss notification' });
    await userEvent.click(close);

    expect(onOpenChange).toHaveBeenCalledWith(false);
    await waitFor(() => expect(screen.queryByText('Grades synced')).not.toBeInTheDocument());
  });

  it('closeLabel 覆盖关闭按钮的可访问名', async () => {
    render(<ToastFixture closeLabel="Close this notice" />);
    await screen.findByText('Grades synced');
    expect(screen.getByRole('button', { name: 'Close this notice' })).toBeInTheDocument();
  });

  it('Esc 关闭当前卡片并报告 onOpenChange(false)', async () => {
    const onOpenChange = vi.fn();
    render(<ToastFixture onOpenChange={onOpenChange} />);
    const title = await screen.findByText('Grades synced');
    const toast = title.closest('[data-slot="toast"]') as HTMLElement;

    toast.focus();
    await userEvent.keyboard('{Escape}');

    expect(onOpenChange).toHaveBeenCalledWith(false);
    await waitFor(() => expect(screen.queryByText('Grades synced')).not.toBeInTheDocument());
  });

  it('受控 open 为 true 时，Esc 只请求关闭，卡片保持到父组件改状态', async () => {
    const onOpenChange = vi.fn();
    render(
      <ToastProvider>
        <ToastViewport />
        <Toast
          open
          duration={Infinity}
          tone="neutral"
          title="Stays open"
          onOpenChange={onOpenChange}
        />
      </ToastProvider>,
    );
    const title = await screen.findByText('Stays open');
    (title.closest('[data-slot="toast"]') as HTMLElement).focus();

    await userEvent.keyboard('{Escape}');

    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.getByText('Stays open')).toBeInTheDocument();
  });

  it('ToastAction 可点击，并把 altText 放进播报文本', async () => {
    const onAction = vi.fn();
    render(<ToastFixture actionable onAction={onAction} />);
    await screen.findByText('Grades synced');

    // Radix 把 action 的可访问名排除在播报外，用 altText 代替。
    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent('Undo the draft deletion'),
    );
    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));

    expect(onAction).toHaveBeenCalledTimes(1);
    // Radix 的 Action 由 Close 组成：点击后请求关闭。
    await waitFor(() => expect(screen.queryByText('Grades synced')).not.toBeInTheDocument());
  });

  it('Viewport 渲染为命名区域，带 z-toast 与 pointer-events-none', async () => {
    render(<ToastFixture />);
    await screen.findByText('Grades synced');

    const region = screen.getByRole('region', { name: 'Notifications (F8)' });
    const viewport = document.querySelector('[data-slot="toast-viewport"]');
    expect(region).toContainElement(viewport as HTMLElement);
    expect(viewport).toHaveClass('kynthos-toast-viewport', 'k:fixed', 'k:z-toast', 'k:pointer-events-none');
  });

  it('defaultOpen=false 时没有卡片', () => {
    render(
      <ToastProvider>
        <ToastViewport />
        <Toast defaultOpen={false} tone="neutral" title="Hidden" />
      </ToastProvider>,
    );

    expect(screen.queryByText('Hidden')).not.toBeInTheDocument();
  });

  it('description 省略时只渲染标题，且不写 aria-describedby', async () => {
    render(
      <ToastProvider>
        <ToastViewport />
        <Toast title="Only a title" duration={Infinity} />
      </ToastProvider>,
    );

    const title = await screen.findByText('Only a title');
    const toast = title.closest('[data-slot="toast"]') as HTMLElement;
    expect(toast).not.toHaveAttribute('aria-describedby');
    expect(toast.querySelector('[data-slot="toast-description"]')).toBeNull();
  });
});

// 本地状态管理 open 的组合示例，顺带验证多卡片切换不会留下旧卡片。
function SwitchingFixture() {
  const [open, setOpen] = useState<'success' | 'neutral' | null>('success');
  return (
    <ToastProvider>
      <ToastViewport />
      <div className="k:flex k:gap-2">
        <button type="button" onClick={() => setOpen('success')}>
          Show success
        </button>
        <button type="button" onClick={() => setOpen('neutral')}>
          Show neutral
        </button>
      </div>
      <Toast
        open={open === 'success'}
        onOpenChange={(next) => setOpen(next ? 'success' : null)}
        tone="success"
        title="Saved"
        duration={Infinity}
      />
      <Toast
        open={open === 'neutral'}
        onOpenChange={(next) => setOpen(next ? 'neutral' : null)}
        tone="neutral"
        title="Draft stored locally"
        duration={Infinity}
      />
    </ToastProvider>
  );
}

describe('Toast 多卡片', () => {
  it('切换 open 时只显示当前卡片', async () => {
    render(<SwitchingFixture />);
    await screen.findByText('Saved');

    await userEvent.click(screen.getByRole('button', { name: 'Show neutral' }));

    await screen.findByText('Draft stored locally');
    expect(screen.queryByText('Saved')).not.toBeInTheDocument();
  });
});
