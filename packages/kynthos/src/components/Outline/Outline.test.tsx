import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Outline } from './Outline';

const items = [
  { id: 'overview', label: 'Overview', level: 2 },
  { id: 'install', label: 'Installation', level: 2 },
  { id: 'config', label: 'Configuration', level: 3 },
];

function setupTargets(ids: string[]) {
  for (const id of ids) {
    const heading = document.createElement('h2');
    heading.id = id;
    document.body.append(heading);
  }
}

describe('Outline', () => {
  it('渲染命名 nav、锚点与层级缩进', () => {
    const { container } = render(<Outline items={items} />);
    const nav = screen.getByRole('navigation', { name: 'Table of contents' });
    expect(nav).toHaveAttribute('data-slot', 'outline');
    const links = Array.from(container.querySelectorAll('[data-slot="outline-link"]'));
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '#overview',
      '#install',
      '#config',
    ]);
    expect(links[0]).toHaveClass('k:ps-5');
    expect(links[2]).toHaveClass('k:ps-7');
  });

  it('受控 activeId 标 aria-current 且不触发内部切换', () => {
    const onActiveIdChange = vi.fn();
    const { container } = render(
      <Outline activeId="install" items={items} onActiveIdChange={onActiveIdChange} />,
    );
    const links = Array.from(container.querySelectorAll('[data-slot="outline-link"]'));
    expect(links[1]).toHaveAttribute('aria-current', 'location');
    expect(links[0]).not.toHaveAttribute('aria-current');
    expect(links[1]).toHaveClass('k:text-accent-ink', 'k:font-medium');
    expect(onActiveIdChange).not.toHaveBeenCalled();
  });

  it('点击锚点阻止默认跳转、滚动目标并回调', async () => {
    const user = userEvent.setup();
    setupTargets(['overview', 'install', 'config']);
    const scrolled = vi.fn();
    const original = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = scrolled;
    const onNavigateStart = vi.fn();
    const onNavigateEnd = vi.fn();
    const onActiveIdChange = vi.fn();
    render(
      <Outline
        items={items}
        onActiveIdChange={onActiveIdChange}
        onNavigateEnd={onNavigateEnd}
        onNavigateStart={onNavigateStart}
      />,
    );
    await user.click(screen.getByRole('link', { name: 'Installation' }));
    expect(scrolled).toHaveBeenCalledTimes(1);
    expect(onNavigateStart).toHaveBeenCalledWith('install');
    expect(onActiveIdChange).toHaveBeenCalledWith('install');
    expect(window.location.hash).toBe('#install');
    expect(screen.getByRole('link', { name: 'Installation' })).toHaveAttribute(
      'aria-current',
      'location',
    );
    await vi.waitFor(() => expect(onNavigateEnd).toHaveBeenCalledWith('install'));
    Element.prototype.scrollIntoView = original;
  });

  it('label 与调用方 aria-label 的优先级、density 反射', () => {
    const { container, rerender } = render(<Outline density="compact" items={items} label="On this page" />);
    expect(screen.getByRole('navigation', { name: 'On this page' })).toBeInTheDocument();
    const link = container.querySelector('[data-slot="outline-link"]');
    expect(link).toHaveClass('k:py-1', 'k:text-xs');

    rerender(<Outline aria-label="Contents" items={items} label="On this page" />);
    expect(screen.getByRole('navigation', { name: 'Contents' })).toBeInTheDocument();
  });

  it('滚动监听按越过激活线的最后一项更新 active', async () => {
    setupTargets(['overview', 'install', 'config']);
    const onActiveIdChange = vi.fn();
    render(<Outline items={items} onActiveIdChange={onActiveIdChange} />);
    // jsdom 的几何全为 0，所有标题都被视为已越过激活线 → 最后一项。
    await vi.waitFor(() => expect(onActiveIdChange).toHaveBeenCalledWith('config'));
    expect(screen.getByRole('link', { name: 'Configuration' })).toHaveAttribute(
      'aria-current',
      'location',
    );
  });
});
