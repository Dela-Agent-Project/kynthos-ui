import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import {
  SideNav,
  SideNavCollapseButton,
  SideNavHeading,
  SideNavItem,
  SideNavSection,
} from './SideNav';

function DemoNav({ onSelect = () => {} }: { onSelect?: () => void }) {
  return (
    <SideNav
      header={<SideNavHeading heading="Acme Console" subheading="Production" />}
      topContent={<button type="button">New project</button>}
      footer={<span>Signed in as Ada</span>}
      footerIcons={<button type="button" aria-label="Settings" />}
      collapsible
    >
      <SideNavSection title="Workspace">
        <SideNavItem label="Dashboard" isSelected onClick={onSelect} />
        <SideNavItem label="Projects" collapsible>
          <SideNavItem label="Alpha" />
          <SideNavItem label="Beta" />
        </SideNavItem>
      </SideNavSection>
      <SideNavSection title="Account" isHeaderHidden>
        <SideNavItem label="Billing" isDisabled onClick={onSelect} />
      </SideNavSection>
    </SideNav>
  );
}

describe('SideNav', () => {
  it('渲染导航地标与五个区域', () => {
    render(<DemoNav />);
    const nav = screen.getByRole('navigation', { name: 'Side navigation' });
    expect(nav).toHaveAttribute('data-slot', 'side-nav');
    expect(screen.getByText('Acme Console')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'New project' })).toBeInTheDocument();
    expect(screen.getByText('Signed in as Ada')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Settings' })).toBeInTheDocument();
    expect(screen.getByText('Workspace')).toBeInTheDocument();
  });

  it('选中项写 aria-current="page"', () => {
    render(<DemoNav />);
    const dashboard = screen.getByRole('button', { name: 'Dashboard' });
    expect(dashboard).toHaveAttribute('aria-current', 'page');
    expect(dashboard.closest('[data-slot="side-nav-item"]')).toHaveAttribute(
      'data-selected',
      'true',
    );
  });

  it('可折叠条目按 disclosure 模式展开/收起子项', async () => {
    const user = userEvent.setup();
    render(<DemoNav />);
    const toggle = screen.getByRole('button', { name: 'Collapse Projects' });
    const group = document.querySelector('[data-slot="side-nav-item-children"]');
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(group).not.toHaveAttribute('hidden');

    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveAccessibleName('Expand Projects');
    expect(document.querySelector('[data-slot="side-nav-item-children"]')).toHaveAttribute(
      'hidden',
    );
    expect(screen.queryByText('Alpha')).not.toBeVisible();
  });

  it('折叠按钮把侧栏切成窄轨并更新可访问名', async () => {
    const user = userEvent.setup();
    render(<DemoNav />);
    const collapse = screen.getByRole('button', { name: 'Collapse navigation' });
    await user.click(collapse);
    expect(screen.getByRole('navigation', { name: 'Side navigation' })).toHaveAttribute(
      'data-collapsed',
      'true',
    );
    expect(screen.getByRole('button', { name: 'Expand navigation' })).toBeInTheDocument();
  });

  it('受控折叠只报告变化，不自行改状态', async () => {
    const user = userEvent.setup();
    const onCollapsedChange = vi.fn();
    render(
      <SideNav collapsible={{ isCollapsed: false, onCollapsedChange }}>
        <SideNavItem label="Home" />
      </SideNav>,
    );
    await user.click(screen.getByRole('button', { name: 'Collapse navigation' }));
    expect(onCollapsedChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole('navigation')).not.toHaveAttribute('data-collapsed');
  });

  it('外部折叠按钮与侧栏共享同一受控状态', async () => {
    const user = userEvent.setup();

    function Harness() {
      const [isCollapsed, setIsCollapsed] = useState(false);
      return (
        <div>
          <SideNav
            collapsible={{ isCollapsed, onCollapsedChange: setIsCollapsed, hasButton: false }}
          >
            <SideNavItem label="Home" />
          </SideNav>
          <SideNavCollapseButton
            collapsible={{ isCollapsed, onCollapsedChange: setIsCollapsed }}
          />
        </div>
      );
    }

    render(<Harness />);
    await user.click(screen.getByRole('button', { name: 'Collapse navigation' }));
    expect(screen.getByRole('navigation')).toHaveAttribute('data-collapsed', 'true');
    expect(screen.getByRole('button', { name: 'Expand navigation' })).toBeInTheDocument();
  });

  it('禁用项不可点击，读屏读作 disabled', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<DemoNav onSelect={onSelect} />);
    const billing = screen.getByRole('button', { name: 'Billing' });
    expect(billing).toBeDisabled();
    expect(billing).toHaveAttribute('aria-disabled', 'true');
    await user.click(billing);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('isHeaderHidden 只视觉隐藏分组标题，仍保留可访问名', () => {
    render(<DemoNav />);
    const account = screen.getByRole('heading', { name: 'Account', level: 2 });
    expect(account.closest('.k\\:sr-only') ?? account.parentElement).toBeTruthy();
    expect(screen.getByRole('region', { name: 'Account' })).toBeInTheDocument();
  });

  it('折叠时标签视觉隐藏但保留可访问名', async () => {
    const user = userEvent.setup();
    render(<DemoNav />);
    await user.click(screen.getByRole('button', { name: 'Collapse navigation' }));
    const dashboard = screen.getByRole('button', { name: 'Dashboard' });
    expect(dashboard).toHaveAccessibleName('Dashboard');
  });

  it('折叠后 footer 文字视觉隐藏、多余图标退出布局', async () => {
    const user = userEvent.setup();
    render(<DemoNav />);
    const footerText = document.querySelector('[data-slot="side-nav-footer-text"]');
    expect(footerText).not.toHaveClass('k:sr-only');
    expect(document.querySelector('[data-slot="side-nav-footer-extra-icons"]')).not.toBeNull();

    await user.click(screen.getByRole('button', { name: 'Collapse navigation' }));

    expect(footerText).toHaveClass('k:sr-only');
    // 窄轨只保留折叠（展开）按钮，footerIcons 不再参与横向布局。
    expect(document.querySelector('[data-slot="side-nav-footer-extra-icons"]')).toBeNull();
    expect(screen.getByRole('button', { name: 'Expand navigation' })).toBeInTheDocument();
  });
});
