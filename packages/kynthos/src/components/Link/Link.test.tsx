import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type * as React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Link, LinkProvider } from './Link';

describe('Link', () => {
  it('renders an accent anchor with hover underline by default', () => {
    render(<Link href="/docs">Docs</Link>);
    const link = screen.getByRole('link', { name: 'Docs' });
    expect(link.tagName).toBe('A');
    expect(link).toHaveAttribute('href', '/docs');
    expect(link).toHaveClass('kynthos-link', 'k:text-accent-ink', 'k:hover:text-ink', 'k:hover:underline');
    expect(link).not.toHaveClass('k:underline');
    expect(link).toHaveAttribute('data-slot', 'link');
    expect(link).toHaveAttribute('data-color', 'accent');
  });

  it('supports always-on underline and block display', () => {
    render(
      <Link href="/docs" hasUnderline display="block" type="label">
        Docs
      </Link>,
    );
    const link = screen.getByRole('link');
    expect(link).toHaveClass('k:underline', 'k:block', 'k:text-sm', 'k:font-medium');
  });

  it('adds target, rel and a new-tab label for external links', () => {
    render(
      <Link href="https://example.com" isExternalLink newTabLabel="(new window)">
        Example
      </Link>,
    );
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noreferrer noopener');
    expect(link.textContent).toContain('(new window)');
    expect(link.querySelector('.k\\:sr-only')).toHaveTextContent('(new window)');
  });

  it('renders a disabled link without navigation or click handlers', async () => {
    const onClick = vi.fn();
    render(
      <Link href="/docs" isDisabled onClick={onClick}>
        Docs
      </Link>,
    );
    const link = screen.getByText('Docs').closest('a');
    expect(link).not.toBeNull();
    expect(link).not.toHaveAttribute('href');
    expect(link).toHaveAttribute('aria-disabled', 'true');
    // 没有 href 的锚点不再是链接；role 与 tabIndex 保留可发现性。
    expect(link).toHaveAttribute('role', 'link');
    expect(link).toHaveAttribute('tabindex', '0');
    expect(screen.getByRole('link', { name: 'Docs' })).toBe(link);
    // 禁用态靠 ink-3 降级，不叠 opacity（否则合成对比度低于 4.5:1）。
    expect(link).toHaveClass('k:cursor-not-allowed', 'k:text-ink-3');
    expect(link).not.toHaveClass('k:opacity-60');
    await userEvent.click(link as HTMLElement);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('accent hover 换成与 accent-ink 明显不同的 ink 色，而不是同一个计算色', () => {
    render(<Link href="/docs">Docs</Link>);
    const link = screen.getByRole('link', { name: 'Docs' });
    // text-accent 经 Tailwind 桥接后解析为 accent-ink，与 rest 色相同；
    // hover 必须选另一个 token 才有可见变化。
    expect(link).toHaveClass('k:hover:text-ink');
    expect(link).not.toHaveClass('k:hover:text-accent');
  });

  it('uses the LinkProvider component for client-side routing', () => {
    function RouterLink({
      href,
      children,
      ...rest
    }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href?: string }) {
      return (
        <a {...rest} href={href} data-router="true">
          {children}
        </a>
      );
    }
    render(
      <LinkProvider component={RouterLink}>
        <Link href="/settings">Settings</Link>
      </LinkProvider>,
    );
    const link = screen.getByRole('link', { name: 'Settings' });
    expect(link).toHaveAttribute('data-router', 'true');
    expect(link).toHaveAttribute('href', '/settings');
  });

  it('display 档与 Text 统一为 5xl / 4xl / 3xl', () => {
    const { rerender } = render(
      <Link href="/a" type="display-1">
        One
      </Link>,
    );
    expect(screen.getByRole('link', { name: 'One' })).toHaveClass(
      'k:text-5xl',
      'k:font-semibold',
      'k:leading-tight',
      'k:tracking-tight',
    );

    rerender(
      <Link href="/a" type="display-2">
        Two
      </Link>,
    );
    expect(screen.getByRole('link', { name: 'Two' })).toHaveClass('k:text-4xl', 'k:tracking-tight');

    rerender(
      <Link href="/a" type="display-3">
        Three
      </Link>,
    );
    expect(screen.getByRole('link', { name: 'Three' })).toHaveClass(
      'k:text-3xl',
      'k:leading-tight',
      'k:tracking-tight',
    );
  });
});
