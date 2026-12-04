import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Tab, Tabs } from './Tabs';

function Controlled({ initial = 'overview' }: { initial?: string }) {
  const [value, setValue] = useState(initial);
  return (
    <Tabs value={value} onValueChange={setValue} aria-label="Workspace views">
      <Tab value="overview" label="Overview" panelId="panel-overview" />
      <Tab value="activity" label="Activity" panelId="panel-activity" />
      <Tab value="settings" label="Settings" panelId="panel-settings" />
    </Tabs>
  );
}

describe('Tabs', () => {
  it('渲染 tablist，只有选中标签 aria-selected=true 且进入 Tab 顺序', () => {
    render(<Controlled />);
    expect(screen.getByRole('tablist', { name: 'Workspace views' })).toBeInTheDocument();
    const overview = screen.getByRole('tab', { name: 'Overview' });
    const activity = screen.getByRole('tab', { name: 'Activity' });
    expect(overview).toHaveAttribute('aria-selected', 'true');
    expect(overview).toHaveAttribute('tabindex', '0');
    expect(activity).toHaveAttribute('aria-selected', 'false');
    expect(activity).toHaveAttribute('tabindex', '-1');
  });

  it('点击标签报告新值', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Tabs value="overview" onValueChange={onValueChange} aria-label="Views">
        <Tab value="overview" label="Overview" />
        <Tab value="activity" label="Activity" />
      </Tabs>,
    );
    await user.click(screen.getByRole('tab', { name: 'Activity' }));
    expect(onValueChange).toHaveBeenCalledWith('activity');
  });

  it('方向键自动激活并循环，Home/End 到两端', async () => {
    const user = userEvent.setup();
    render(<Controlled />);
    screen.getByRole('tab', { name: 'Overview' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Activity' })).toHaveFocus();
    expect(screen.getByRole('tab', { name: 'Activity' })).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{End}');
    expect(screen.getByRole('tab', { name: 'Settings' })).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Overview' })).toHaveFocus();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('tab', { name: 'Settings' })).toHaveFocus();
    await user.keyboard('{Home}');
    expect(screen.getByRole('tab', { name: 'Overview' })).toHaveFocus();
  });

  it('方向键跳过禁用标签，禁用标签点击不报告', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Tabs value="a" onValueChange={onValueChange} aria-label="Views">
        <Tab value="a" label="Alpha" />
        <Tab value="b" label="Beta" isDisabled />
        <Tab value="c" label="Gamma" />
      </Tabs>,
    );
    const beta = screen.getByRole('tab', { name: 'Beta' });
    expect(beta).toBeDisabled();
    await user.click(beta);
    expect(onValueChange).not.toHaveBeenCalled();
    screen.getByRole('tab', { name: 'Alpha' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Gamma' })).toHaveFocus();
  });

  it('panelId 写入 aria-controls', () => {
    render(<Controlled />);
    expect(screen.getByRole('tab', { name: 'Overview' })).toHaveAttribute(
      'aria-controls',
      'panel-overview',
    );
  });

  it('焦点环内缩，不会被 hug 布局的横向滚动容器裁切', () => {
    render(<Controlled />);
    const tab = screen.getByRole('tab', { name: 'Overview' });
    expect(tab).toHaveClass('k:focus-visible:-outline-offset-2');
    expect(tab).not.toHaveClass('k:focus-visible:outline-offset-2');
  });

  it('isLabelHidden 用标签作为可访问名，图标装饰性隐藏', () => {
    render(
      <Tabs value="grid" onValueChange={() => {}} aria-label="Layout">
        <Tab
          value="grid"
          label="Grid layout"
          isLabelHidden
          icon={<span data-testid="grid-icon">G</span>}
        />
      </Tabs>,
    );
    const tab = screen.getByRole('tab', { name: 'Grid layout' });
    expect(tab).toHaveAttribute('aria-label', 'Grid layout');
    expect(screen.getByTestId('grid-icon').parentElement).toHaveAttribute('aria-hidden', 'true');
  });

  it('挂载时只滚标签条自身，不调用 scrollIntoView 带动整页', () => {
    const scrollIntoView = vi.fn();
    Object.defineProperty(Element.prototype, 'scrollIntoView', {
      configurable: true,
      writable: true,
      value: scrollIntoView,
    });
    render(<Controlled />);
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it('href 渲染链接标签，点击报告选中', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Tabs value="a" onValueChange={onValueChange} aria-label="Views">
        <Tab value="a" label="Alpha" />
        <Tab value="b" label="Beta" href="#beta" />
      </Tabs>,
    );
    const beta = screen.getByRole('tab', { name: 'Beta' });
    expect(beta.tagName).toBe('A');
    expect(beta).toHaveAttribute('href', '#beta');
    await user.click(beta);
    expect(onValueChange).toHaveBeenCalledWith('b');
  });
});
