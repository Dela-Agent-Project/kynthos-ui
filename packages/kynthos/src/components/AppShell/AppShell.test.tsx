import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppShell } from './AppShell';

const originalMatchMedia = window.matchMedia;

function setMediaMatches(matches: boolean) {
  window.matchMedia = ((query: string) => ({
    matches,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as typeof window.matchMedia;
}

afterEach(() => {
  window.matchMedia = originalMatchMedia;
});

function installResizeObserver() {
  const original = globalThis.ResizeObserver;
  let callback: (() => void) | null = null;
  globalThis.ResizeObserver = class {
    constructor(next: () => void) {
      callback = next;
    }
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  return {
    trigger: () => {
      act(() => {
        callback?.();
      });
    },
    restore: () => {
      globalThis.ResizeObserver = original;
    },
  };
}

describe('AppShell', () => {
  it('桌面结构包含跳过链接、banner、topNav、sideNav 与 main', () => {
    render(
      <AppShell
        banner={<p>Maintenance window</p>}
        contentPadding={4}
        mainLabel="Workspace"
        sideNav={<nav aria-label="Sections">Side</nav>}
        topNav={<header>Top bar</header>}
      >
        <p>Canvas</p>
      </AppShell>,
    );

    const main = screen.getByRole('main', { name: 'Workspace' });
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute(
      'href',
      `#${main.id}`,
    );
    expect(screen.getByRole('region', { name: 'Announcement' })).toHaveTextContent(
      'Maintenance window',
    );
    expect(screen.getByText('Top bar')).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Sections' })).toBeInTheDocument();
    expect(main).toHaveTextContent('Canvas');
    expect(main).toHaveAttribute('tabindex', '-1');
    expect(main.querySelector('[data-slot="app-shell-content"]')).toHaveClass('k:p-4');
  });

  it('支持自定义 mainId、跳过链接文案与空高度模式', () => {
    const { container } = render(
      <AppShell height="auto" mainId="content" skipLinkLabel="Jump to content">
        Body
      </AppShell>,
    );
    expect(screen.getByRole('link', { name: 'Jump to content' })).toHaveAttribute('href', '#content');
    expect(screen.getByRole('main')).toHaveAttribute('id', 'content');
    expect(container.querySelector('[data-slot="app-shell"]')).toHaveAttribute('data-height', 'auto');
    expect(container.querySelector('[data-slot="app-shell-main"]')).not.toHaveClass('k:overflow-auto');
  });

  it('点击跳过链接把焦点移到 main 并阻止地址栏跳转', async () => {
    const user = userEvent.setup();
    render(
      <AppShell mainId="workspace" skipLinkLabel="Jump to workspace">
        Body
      </AppShell>,
    );
    await user.click(screen.getByRole('link', { name: 'Jump to workspace' }));
    expect(screen.getByRole('main')).toHaveFocus();
    expect(window.location.hash).toBe('');
  });

  it('main 内容溢出时才进入 Tab 序并显示焦点环', () => {
    const observer = installResizeObserver();
    try {
      render(<AppShell>Body</AppShell>);
      const main = screen.getByRole('main');
      Object.defineProperty(main, 'scrollHeight', { configurable: true, value: 800 });
      Object.defineProperty(main, 'clientHeight', { configurable: true, value: 200 });
      observer.trigger();
      expect(main).toHaveAttribute('tabindex', '0');
      expect(main).toHaveClass('k:focus-visible:outline-2');

      Object.defineProperty(main, 'clientHeight', { configurable: true, value: 800 });
      observer.trigger();
      expect(main).toHaveAttribute('tabindex', '-1');
    } finally {
      observer.restore();
    }
  });

  it('移动端自动把 sideNav 放进抽屉，由顶部开关打开', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <AppShell
        mobileNav={{ defaultIsMobile: true, onOpenChange }}
        sideNav={
          <nav aria-label="Sections">
            <a href="#inbox">Inbox</a>
          </nav>
        }
        topNav={<span>Top bar</span>}
      >
        Body
      </AppShell>,
    );

    const toggle = screen.getByRole('button', { name: 'Open navigation' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    // 关闭时不指向不存在的对话框；打开后 aria-controls 必须等于抽屉的 id。
    expect(toggle).toHaveAttribute('aria-haspopup', 'dialog');
    expect(toggle).not.toHaveAttribute('aria-controls');
    expect(screen.queryByRole('navigation', { name: 'Sections' })).toBeNull();
    expect(screen.getByText('Top bar')).toBeInTheDocument();

    await user.click(toggle);
    expect(onOpenChange).toHaveBeenCalledWith(true);
    const dialog = await screen.findByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(toggle).toHaveAttribute('aria-controls', dialog.id);
    expect(screen.getByRole('link', { name: 'Inbox' })).toBeInTheDocument();
  });

  it('bannerLabel 覆盖公告 region 的可访问名', () => {
    render(
      <AppShell banner={<p>Scheduled downtime</p>} bannerLabel="Service status">
        Body
      </AppShell>,
    );
    expect(screen.getByRole('region', { name: 'Service status' })).toHaveTextContent(
      'Scheduled downtime',
    );
    expect(screen.queryByRole('region', { name: 'Announcement' })).toBeNull();
  });

  it('移动端自定义导航节点替换内置抽屉并隐藏桌面侧栏', () => {
    setMediaMatches(true);
    render(
      <AppShell mobileNav={<div>Custom mobile navigation</div>} sideNav={<nav>Desktop nav</nav>}>
        Body
      </AppShell>,
    );
    expect(screen.getByText('Custom mobile navigation')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Open navigation' })).toBeNull();
    expect(screen.queryByText('Desktop nav')).toBeNull();
  });

  it('mobileNav=false 时不渲染移动层，小屏回退到桌面侧栏', () => {
    setMediaMatches(true);
    render(
      <AppShell mobileNav={false} sideNav={<nav>Desktop nav</nav>}>
        Body
      </AppShell>,
    );
    expect(screen.getByText('Desktop nav')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Open navigation' })).toBeNull();
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
