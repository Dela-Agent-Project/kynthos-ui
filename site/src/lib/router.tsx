// 极简 History 路由：没有第三方依赖，足够支撑文档站的静态栏目。
// 路由表在 App.tsx 里集中声明；组件只负责渲染。
import {
  useSyncExternalStore,
  type AnchorHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';

const listeners = new Set<() => void>();
let currentPath = typeof window === 'undefined' ? '/' : window.location.pathname;

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function emit() {
  for (const listener of listeners) listener();
}

function handlePopState() {
  currentPath = window.location.pathname;
  emit();
}

if (typeof window !== 'undefined') {
  window.addEventListener('popstate', handlePopState);
}

export function navigate(to: string, options: { replace?: boolean } = {}) {
  if (to === currentPath) return;
  if (options.replace) window.history.replaceState(null, '', to);
  else window.history.pushState(null, '', to);
  currentPath = to;
  emit();
  window.scrollTo({ top: 0, behavior: 'auto' });
}

/**
 * 带 hash 的深链：目标章节可能在按需加载的示例里，所以重试几次再放弃。
 * 找不到目标时什么都不做，浏览器保持原位。
 */
export function scrollToHash(hash: string): void {
  if (hash === '') return;
  let attempts = 0;
  const tryScroll = () => {
    const target = document.getElementById(hash);
    if (target != null) {
      target.scrollIntoView?.({ block: 'start', behavior: 'auto' });
      return;
    }
    if (attempts < 20) {
      attempts += 1;
      window.setTimeout(tryScroll, 50);
    }
  };
  window.requestAnimationFrame?.(tryScroll);
}

export function usePathname(): string {
  return useSyncExternalStore(
    subscribe,
    () => currentPath,
    () => '/',
  );
}

interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  to: string;
  children: ReactNode;
}

function isModifiedClick(event: MouseEvent<HTMLAnchorElement>): boolean {
  return event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0;
}

export function Link({ to, children, onClick, ...props }: LinkProps) {
  return (
    <a
      href={to}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented || isModifiedClick(event)) return;
        event.preventDefault();
        navigate(to);
      }}
      {...props}
    >
      {children}
    </a>
  );
}

/** 当前路径是否命中某个前缀（用于导航高亮）。 */
export function isActive(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}
