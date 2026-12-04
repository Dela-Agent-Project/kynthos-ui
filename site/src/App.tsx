import { Menu, Moon, Monitor, Sun } from 'lucide-react';
import { Suspense, lazy, useEffect, useRef, useState, type ReactNode } from 'react';
import { Button, MobileNav, Spinner } from '@kynthos/ui';
import { cn } from '@/lib/cn';
import { isActive, Link, scrollToHash, usePathname } from '@/lib/router';
import { applyAppearance, setThemeMode, useAppearance } from '@/lib/theme';
import type { ThemeMode } from '@/lib/theme';
import { getComponentDocMeta } from '@/docs/registry';
import { SectionErrorBoundary } from '@/docs/ui';
import { DOCS_VERSION } from '@/docs/version';
import { LICENSE_NAME, LICENSE_URL, NPM_URL, REPO_URL } from '@/docs/links';
import { BrandPicker } from '@/docs/BrandPicker';
import { GlobalSearch } from '@/search/GlobalSearch';

// 路由级代码分割：首屏只需要外壳与当前页面，其余页面各自成 chunk。
const HomePage = lazy(() => import('@/pages/Home').then((m) => ({ default: m.HomePage })));
const ComponentsPage = lazy(() =>
  import('@/pages/Components').then((m) => ({ default: m.ComponentsPage })),
);
const ComponentDetailPage = lazy(() =>
  import('@/pages/ComponentDetail').then((m) => ({ default: m.ComponentDetailPage })),
);
const FoundationsPage = lazy(() =>
  import('@/pages/Foundations').then((m) => ({ default: m.FoundationsPage })),
);
const TokensPage = lazy(() => import('@/pages/Tokens').then((m) => ({ default: m.TokensPage })));
const ThemesPage = lazy(() => import('@/pages/Themes').then((m) => ({ default: m.ThemesPage })));
const ChangelogPage = lazy(() =>
  import('@/pages/Changelog').then((m) => ({ default: m.ChangelogPage })),
);
const InstallationPage = lazy(() =>
  import('@/pages/Installation').then((m) => ({ default: m.InstallationPage })),
);
const NotFoundPage = lazy(() =>
  import('@/pages/NotFound').then((m) => ({ default: m.NotFoundPage })),
);

const NAV = [
  { href: '/components', label: 'Components' },
  { href: '/foundations', label: 'Foundations' },
  { href: '/tokens', label: 'Tokens' },
  { href: '/themes', label: 'Themes' },
  { href: '/changelog', label: 'Changelog' },
] as const;

const THEME_MODES: ReadonlyArray<{ id: ThemeMode; label: string; icon: typeof Sun }> = [
  { id: 'light', label: 'Light', icon: Sun },
  { id: 'dark', label: 'Dark', icon: Moon },
  { id: 'system', label: 'System', icon: Monitor },
];

// 五个导航项实测约 429px，加上页面左右内边距至少 32px 后约 461px 就能排成
// 一行。桌面导航从 lg（1024px）开始显示；更窄的窗口把导航和外观控件收进
// 移动抽屉，页头只保留品牌、搜索和菜单按钮。
// Installation 页只在 1024px 的页头放不下第六项，所以它走页脚、首页与搜索入口。
const STATIC_TITLES: Record<string, string> = {
  '/': 'Kynthos — A design system for React',
  '/components': 'Components · Kynthos',
  '/foundations': 'Foundations · Kynthos',
  '/tokens': 'Tokens · Kynthos',
  '/themes': 'Themes · Kynthos',
  '/changelog': 'Changelog · Kynthos',
  '/installation': 'Installation · Kynthos',
};

/** 文档标题：组件页用组件名，其余页面用固定映射；未知路径走 404 文案。 */
function documentTitle(pathname: string): string {
  if (pathname.startsWith('/components/')) {
    const slug = pathname.slice('/components/'.length).replace(/\/+$/, '');
    const doc = getComponentDocMeta(slug);
    return doc ? `${doc.title} · Kynthos` : 'Component not found · Kynthos';
  }
  return STATIC_TITLES[pathname] ?? 'Page not found · Kynthos';
}

function KynthosMark() {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className="k:size-6 k:shrink-0 k:text-accent"
      fill="none"
      stroke="currentColor"
    >
      <circle cx="16" cy="16" r="13" strokeWidth="1.25" opacity="0.4" />
      <circle cx="16" cy="16" r="7.5" strokeWidth="1.25" opacity="0.7" />
      <path d="M16 3v26M3 16h26" strokeWidth="0.75" opacity="0.35" />
      <path d="M16 8.5 20.5 16 16 23.5 11.5 16Z" strokeWidth="1.25" />
      <circle cx="16" cy="16" r="1.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

function Header() {
  const pathname = usePathname();
  const { mode } = useAppearance();
  const [navOpen, setNavOpen] = useState(false);

  // 点击抽屉里的导航后路由变化；抽屉必须收起，否则会盖住刚打开的页面。
  useEffect(() => {
    setNavOpen(false);
  }, [pathname]);

  return (
    <header className="k:sticky k:top-0 k:z-drawer k:border-b k:border-line k:bg-page/85 k:backdrop-blur">
      <div className="kynthos-site-header-inner k:mx-auto k:flex k:max-w-7xl k:items-center k:gap-3 k:px-4 k:py-2 k:sm:px-6 k:lg:h-16 k:lg:gap-6 k:lg:py-0">
        {/* WCAG 2.5.3：aria-label 包含可见文字 Kynthos。 */}
        <Link to="/" className="k:flex k:min-h-11 k:items-center k:gap-2.5 k:py-1" aria-label="Kynthos home">
          <KynthosMark />
          <span className="k:text-base k:font-semibold k:tracking-tight k:text-ink">Kynthos</span>
        </Link>
        <nav aria-label="Main" className="k:hidden k:items-center k:gap-1 k:lg:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              aria-current={isActive(pathname, item.href) ? 'page' : undefined}
              className={cn(
                'k:shrink-0 k:rounded-chip k:px-2.5 k:py-1.5 k:text-sm k:whitespace-nowrap k:transition-colors k:duration-fast k:motion-reduce:transition-none',
                isActive(pathname, item.href)
                  ? 'k:bg-hover-strong k:font-medium k:text-ink'
                  : 'k:text-ink-2 k:hover:text-ink',
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="k:ml-auto k:flex k:items-center k:gap-1.5">
          <GlobalSearch className="k:shrink-0" />
          {/* 外观控件在桌面页头直接展开；窄屏收进下方的导航抽屉。 */}
          <div className="k:hidden k:items-center k:gap-1.5 k:lg:flex">
            <div className="k:w-28">
              <BrandPicker id="brand-select" size="sm" />
            </div>
            <div role="group" aria-label="Color mode" className="k:flex k:items-center k:gap-0.5">
              {THEME_MODES.map((item) => {
                const Icon = item.icon;
                const active = mode === item.id;
                return (
                  <Button
                    key={item.id}
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    title={item.label}
                    aria-label={item.label}
                    aria-pressed={active}
                    onClick={() => setThemeMode(item.id)}
                  >
                    <Icon className="k:size-4" aria-hidden="true" />
                  </Button>
                );
              })}
            </div>
          </div>
          {/* 44px 触控目标（icon-lg = 40px + 页头内边距）。 */}
          <Button
            type="button"
            size="icon-lg"
            variant="outline"
            className="k:min-h-11 k:min-w-11 k:lg:hidden"
            aria-label="Open navigation menu"
            aria-haspopup="dialog"
            aria-expanded={navOpen}
            onClick={() => setNavOpen(true)}
          >
            <Menu className="k:size-4" aria-hidden="true" />
          </Button>
        </div>
      </div>

      <MobileNav
        open={navOpen}
        onOpenChange={setNavOpen}
        header="Kynthos"
        label="Site navigation"
      >
        <div className="k:grid k:gap-7 k:p-4">
          <nav aria-label="Mobile" className="k:grid k:gap-0.5">
            {NAV.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'k:flex k:min-h-11 k:items-center k:rounded-control k:px-3 k:text-sm k:transition-colors k:duration-fast k:motion-reduce:transition-none',
                    active
                      ? 'k:bg-hover-strong k:font-medium k:text-ink'
                      : 'k:text-ink-2 k:hover:text-ink',
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="k:grid k:gap-2">
            <label htmlFor="brand-select-mobile" className="k:text-xs k:font-medium k:text-ink-3">
              Brand theme
            </label>
            <BrandPicker id="brand-select-mobile" size="md" className="k:min-h-11 k:w-full" />
          </div>

          <div role="group" aria-label="Color mode" className="k:grid k:grid-cols-3 k:gap-1.5">
            {THEME_MODES.map((item) => {
              const Icon = item.icon;
              const active = mode === item.id;
              return (
                <Button
                  key={item.id}
                  type="button"
                  size="md"
                  variant={active ? 'secondary' : 'outline'}
                  className="k:min-h-11"
                  aria-pressed={active}
                  onClick={() => setThemeMode(item.id)}
                >
                  <Icon className="k:size-4" aria-hidden="true" />
                  {item.label}
                </Button>
              );
            })}
          </div>
        </div>
      </MobileNav>
    </header>
  );
}

const FOOTER_LINK_CLASS =
  'k:inline-flex k:min-h-11 k:items-center k:rounded-chip k:px-2 k:text-accent-ink k:hover:underline';

function Footer() {
  return (
    <footer className="kynthos-site-footer k:mt-auto k:border-t k:border-line">
      <div className="k:mx-auto k:flex k:max-w-7xl k:flex-wrap k:items-center k:justify-between k:gap-3 k:px-4 k:py-6 k:text-xs k:text-ink-3 k:sm:px-6">
        <span data-slot="docs-version" className="k:font-mono k:text-ink-2">
          Docs v{DOCS_VERSION}
        </span>
        <nav aria-label="Footer" className="k:flex k:flex-wrap k:items-center k:gap-x-1">
          <Link to="/installation" className={FOOTER_LINK_CLASS}>
            Get started
          </Link>
          <Link to="/changelog" className={FOOTER_LINK_CLASS}>
            Changelog
          </Link>
          <a href={REPO_URL} target="_blank" rel="noreferrer" className={FOOTER_LINK_CLASS}>
            Repository
          </a>
          <a href={LICENSE_URL} target="_blank" rel="noreferrer" className={FOOTER_LINK_CLASS}>
            {LICENSE_NAME} license
          </a>
          <a href={NPM_URL} target="_blank" rel="noreferrer" className={FOOTER_LINK_CLASS}>
            npm
          </a>
        </nav>
      </div>
    </footer>
  );
}

function resolveRoute(pathname: string): ReactNode {
  if (pathname === '/') return <HomePage />;
  if (pathname === '/components') return <ComponentsPage />;
  if (pathname.startsWith('/components/')) {
    const slug = pathname.slice('/components/'.length).replace(/\/+$/, '');
    // key 让组件页在切换组件时重置本地状态（参考区标签、示例视图）。
    return <ComponentDetailPage key={slug} slug={slug} />;
  }
  if (pathname === '/foundations') return <FoundationsPage />;
  if (pathname === '/tokens') return <TokensPage />;
  if (pathname === '/themes') return <ThemesPage />;
  if (pathname === '/changelog') return <ChangelogPage />;
  if (pathname === '/installation') return <InstallationPage />;
  return <NotFoundPage />;
}

function RouteFallback() {
  return (
    <div className="k:flex k:min-h-64 k:items-center k:justify-center k:p-8">
      <Spinner label="Loading page" />
    </div>
  );
}

/**
 * 路由提交后把焦点移到主内容标题。放在 Suspense 边界里，页面 chunk 加载完成
 * 之后才会执行；从搜索面板跳转时 Radix 会在 setTimeout(0) 里把焦点还给触发
 * 按钮，所以标题聚焦再放晚一点。
 */
function RouteFocus({ pathname }: { pathname: string }) {
  const focusTimer = useRef<number | null>(null);

  useEffect(() => {
    const heading = document.querySelector<HTMLElement>('main h1');
    if (heading == null) return;
    heading.tabIndex = -1;
    focusTimer.current = window.setTimeout(() => {
      focusTimer.current = null;
      heading.focus({ preventScroll: true });
    }, 50);
    return () => {
      if (focusTimer.current != null) window.clearTimeout(focusTimer.current);
      focusTimer.current = null;
    };
  }, [pathname]);

  return null;
}

function App() {
  const pathname = usePathname();

  // 九条路由共用 index.html 的标题会让书签和标签页无法区分；标题随路由更新。
  useEffect(() => {
    document.title = documentTitle(pathname);
  }, [pathname]);

  // 带 hash 的深链：目标章节可能还在按需加载的示例里，交给 scrollToHash 重试。
  useEffect(() => {
    scrollToHash(window.location.hash.replace(/^#/, ''));
  }, []);

  return (
    <div className="k:flex k:min-h-dvh k:flex-col k:bg-page k:text-ink">
      <a
        href="#content"
        className="k:sr-only k:focus:not-sr-only k:focus:absolute k:focus:top-2 k:focus:left-2 k:focus:z-toast k:focus:rounded-control k:focus:bg-surface k:focus:px-3 k:focus:py-2 k:focus:text-sm k:focus:shadow-overlay"
      >
        Skip to content
      </a>
      <Header />
      <main
        id="content"
        tabIndex={-1}
        className="k:flex-1 k:scroll-mt-15 k:outline-none k:lg:scroll-mt-16"
      >
        <SectionErrorBoundary key={pathname} label="this page">
          <Suspense fallback={<RouteFallback />}>
            <RouteFocus key={pathname} pathname={pathname} />
            {resolveRoute(pathname)}
          </Suspense>
        </SectionErrorBoundary>
      </main>
      <Footer />
    </div>
  );
}

applyAppearance();

export { App };
