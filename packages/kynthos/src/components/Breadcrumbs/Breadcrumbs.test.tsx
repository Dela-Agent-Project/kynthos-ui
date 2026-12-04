import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { BreadcrumbItem, Breadcrumbs } from './Breadcrumbs';

describe('Breadcrumbs', () => {
  it('渲染 nav 地标与有序列表，最后一项自动成为当前页', () => {
    render(
      <Breadcrumbs>
        <BreadcrumbItem href="/">Home</BreadcrumbItem>
        <BreadcrumbItem href="/projects">Projects</BreadcrumbItem>
        <BreadcrumbItem>Kynthos</BreadcrumbItem>
      </Breadcrumbs>,
    );
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(3); // 装饰性分隔符 li 带 aria-hidden
    expect(document.querySelectorAll('[data-slot="breadcrumb-separator"]')).toHaveLength(2);
    expect(screen.getByText('Kynthos').closest('[data-slot="breadcrumb-item"]')).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
  });

  it('显式 isCurrent 时不再自动标记最后一项', () => {
    render(
      <Breadcrumbs>
        <BreadcrumbItem href="/">Home</BreadcrumbItem>
        <BreadcrumbItem isCurrent>Projects</BreadcrumbItem>
        <BreadcrumbItem href="/projects/kynthos">Kynthos</BreadcrumbItem>
      </Breadcrumbs>,
    );
    expect(screen.getByText('Projects').closest('[data-slot="breadcrumb-item"]')).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(
      screen.getByText('Kynthos').closest('[data-slot="breadcrumb-item"]'),
    ).not.toHaveAttribute('aria-current');
  });

  it('分隔符默认是斜杠且对读屏隐藏，可自定义', () => {
    const { container } = render(
      <Breadcrumbs separator="›">
        <BreadcrumbItem href="/">Home</BreadcrumbItem>
        <BreadcrumbItem>Library</BreadcrumbItem>
      </Breadcrumbs>,
    );
    const separators = container.querySelectorAll('[data-slot="breadcrumb-separator"]');
    expect(separators).toHaveLength(1);
    expect(separators[0]).toHaveTextContent('›');
    expect(separators[0]?.closest('li')).toHaveAttribute('aria-hidden', 'true');
  });

  it('无 href 但有 onClick 时渲染为按钮', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Breadcrumbs label="Files">
        <BreadcrumbItem onClick={onClick}>Root</BreadcrumbItem>
        <BreadcrumbItem>File</BreadcrumbItem>
      </Breadcrumbs>,
    );
    await user.click(screen.getByRole('button', { name: 'Root' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('supporting 变体写 data-variant 并使用小字号', () => {
    const { container } = render(
      <Breadcrumbs variant="supporting" label="Settings path">
        <BreadcrumbItem href="/settings">Settings</BreadcrumbItem>
        <BreadcrumbItem>Profile</BreadcrumbItem>
      </Breadcrumbs>,
    );
    const nav = screen.getByRole('navigation', { name: 'Settings path' });
    expect(nav).toHaveAttribute('data-variant', 'supporting');
    const item = container.querySelector('[data-slot="breadcrumb-item"]');
    expect(item?.className).toContain('k:text-xs');
  });
});
