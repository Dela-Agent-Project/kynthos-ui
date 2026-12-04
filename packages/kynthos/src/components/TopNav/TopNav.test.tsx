import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TopNav, TopNavHeading, TopNavItem } from './TopNav';

function DemoNav({ onSelect = () => {} }: { onSelect?: () => void }) {
  return (
    <TopNav
      heading={<TopNavHeading heading="Acme" superheading="Suite" subheading="Production" />}
      endContent={<button type="button">Account</button>}
    >
      <TopNavItem label="Home" isSelected onClick={onSelect} />
      <TopNavItem label="Projects" href="/projects" />
      <TopNavItem label="Archive" isDisabled onClick={onSelect} />
    </TopNav>
  );
}

describe('TopNav', () => {
  it('渲染导航地标、标题与各区域', () => {
    render(<DemoNav />);
    const nav = screen.getByRole('navigation', { name: 'Top navigation' });
    expect(nav).toHaveAttribute('data-slot', 'top-nav');
    expect(screen.getByText('Acme')).toBeInTheDocument();
    expect(screen.getByText('Suite')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Account' })).toBeInTheDocument();
  });

  it('选中项写 aria-current="page"', () => {
    render(<DemoNav />);
    expect(screen.getByRole('button', { name: 'Home' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('link', { name: 'Projects' })).not.toHaveAttribute(
      'aria-current',
    );
  });

  it('有 href 时渲染链接，无 href 时渲染按钮', () => {
    render(<DemoNav />);
    expect(screen.getByRole('link', { name: 'Projects' })).toHaveAttribute(
      'href',
      '/projects',
    );
    expect(screen.getByRole('button', { name: 'Home' })).toBeInTheDocument();
  });

  it('禁用链接丢掉 href 且不触发回调', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<DemoNav onSelect={onSelect} />);
    const archive = screen.getByRole('button', { name: 'Archive' });
    expect(archive).toBeDisabled();
    expect(archive).toHaveAttribute('aria-disabled', 'true');
    await user.click(archive);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('isIconOnly 用 label 作为可访问名', () => {
    render(
      <TopNav>
        <TopNavItem label="Search" isIconOnly icon={<span />} />
      </TopNav>,
    );
    expect(screen.getByRole('button', { name: 'Search' })).toBeInTheDocument();
    expect(screen.queryByText('Search')).not.toBeInTheDocument();
  });

  it('centerContent 切换三区布局', () => {
    render(
      <TopNav centerContent={<span>Search</span>}>
        <TopNavItem label="Home" />
      </TopNav>,
    );
    expect(screen.getByRole('navigation')).toHaveAttribute('data-layout', 'three-region');
    expect(screen.getByText('Search')).toBeInTheDocument();
    // start 区不能被压到接近 0：min-w-fit 让中间/末尾区先换行。
    const start = document.querySelector('[data-slot="top-nav-start"]');
    expect(start).toHaveClass('k:min-w-fit');
    expect(start).not.toHaveClass('k:min-w-0');
  });

  it('标题链接独立渲染', () => {
    render(<TopNav heading={<TopNavHeading heading="Acme" headingHref="/home" />} />);
    expect(screen.getByRole('link', { name: 'Acme' })).toHaveAttribute('href', '/home');
  });
});
