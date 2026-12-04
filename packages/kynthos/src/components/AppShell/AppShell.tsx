import { Menu } from 'lucide-react';
import * as React from 'react';
import { cn } from '../../lib/cn';
import { Button } from '../Button/Button';
import { MobileNav } from '../MobileNav/MobileNav';

// 应用外壳（AppShell）：跳过链接 + banner + topNav + sideNav + main + mobileNav。
//
// 桌面结构（LTR）：
//   [skip link] [banner] [topNav]
//   [sideNav | main]
// main 是滚动容器（height=fill）并带条件 Tab 停靠：只有内容真的溢出时
// tabIndex 才是 0；否则为 -1，仍然可以作为跳过链接的程序化焦点目标。
//
// 移动端（断点默认 md，相等时用更宽布局）：
// - mobileNav 省略时自动把 sideNav 放进 MobileNav 抽屉，并在顶部条显示开关；
// - 传 false 关闭移动层；传 ReactNode 完全自定义；传配置对象可控制开关、
//   打开状态、内容、断点与 defaultIsMobile。
// 断点只做一次 matchMedia 判断，不做 SSR 快照；defaultIsMobile 用于测试/嵌入。
//
// v1 未做（记录在 PARITY）：height=auto 时导航的 sticky 粘性、移动端滚动位置
// 与焦点在断点切换时的保持、多断点分级（只支持单断点）、AppShell 与 SideNav
// 折叠状态的联动。

type AppShellBreakpoint = 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'none';
type AppShellHeight = 'fill' | 'auto';
type AppShellVariant = 'wash' | 'surface' | 'section' | 'elevated';
type AppShellPadding = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

interface AppShellMobileNavConfig {
  /** 是否显示内置开关按钮，默认 true。 */
  hasToggle?: boolean;
  /** 受控打开状态。 */
  isOpen?: boolean;
  /** 打开状态变化回调，受控/非受控都会调用。 */
  onOpenChange?: (open: boolean) => void;
  /** 抽屉内容；省略时用 sideNav。 */
  content?: React.ReactNode;
  /** 切换断点，默认 md；none 表示永不切换到移动布局。 */
  breakpoint?: AppShellBreakpoint;
  /** 直接指定移动/桌面布局，跳过 matchMedia。 */
  defaultIsMobile?: boolean;
  /** 抽屉标题。 */
  header?: React.ReactNode;
  /** 抽屉的可访问名。 */
  label?: string;
}

type AppShellMobileNav = false | AppShellMobileNavConfig | React.ReactNode;

interface AppShellProps extends Omit<React.ComponentProps<'div'>, 'children'> {
  /** 主内容，渲染在 <main>。 */
  children?: React.ReactNode;
  /** main 的内边距，默认 0；表单/设置常用 4，表格/地图常用 0。 */
  contentPadding?: AppShellPadding;
  /** 顶部导航槽。 */
  topNav?: React.ReactNode;
  /** 侧导航槽；移动端会移入抽屉。 */
  sideNav?: React.ReactNode;
  /** 系统公告，位于 topNav 上方，作为命名 region。 */
  banner?: React.ReactNode;
  /** 公告 region 的可访问名，默认 "Announcement"；换成产品名或公告标题更具体。 */
  bannerLabel?: string;
  /** 移动导航：false 关闭、配置对象内置、ReactNode 完全自定义；省略时自动。 */
  mobileNav?: AppShellMobileNav;
  /** fill 填满视口并让 main 独立滚动；auto 随内容增长。 */
  height?: AppShellHeight;
  /** 导航背景对比方式，默认 elevated。 */
  variant?: AppShellVariant;
  /** main 的 id，默认 useId 生成；跳过链接指向它。 */
  mainId?: string;
  /** 跳过链接文案，默认 "Skip to content"。 */
  skipLinkLabel?: string;
  /** main 的地标名，可选。 */
  mainLabel?: string;
}

const breakpointPixels: Record<Exclude<AppShellBreakpoint, 'none'>, number> = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
};

const variantRootClasses: Record<AppShellVariant, string> = {
  wash: 'k:bg-inset',
  surface: 'k:bg-surface',
  section: 'k:bg-page k:border k:border-line',
  elevated: 'k:bg-inset',
};

const variantMainClasses: Record<AppShellVariant, string> = {
  wash: '',
  surface: '',
  section: '',
  elevated: 'k:m-2 k:rounded-card k:border k:border-line k:bg-surface k:shadow-card',
};

const paddingClasses: Record<AppShellPadding, string> = {
  0: 'k:p-0',
  1: 'k:p-1',
  2: 'k:p-2',
  3: 'k:p-3',
  4: 'k:p-4',
  5: 'k:p-5',
  6: 'k:p-6',
  7: 'k:p-7',
  8: 'k:p-8',
  9: 'k:p-9',
  10: 'k:p-10',
};

function useMediaQuery(breakpoint: AppShellBreakpoint): boolean {
  const query =
    breakpoint === 'none'
      ? null
      : `(max-width: ${breakpointPixels[breakpoint] - 0.02}px)`;
  const subscribe = React.useCallback(
    (onChange: () => void) => {
      if (query == null || typeof window === 'undefined' || !window.matchMedia) {
        return () => {};
      }
      const media = window.matchMedia(query);
      media.addEventListener('change', onChange);
      return () => media.removeEventListener('change', onChange);
    },
    [query],
  );
  const getSnapshot = React.useCallback(() => {
    if (query == null || typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia(query).matches;
  }, [query]);
  return React.useSyncExternalStore(subscribe, getSnapshot, () => false);
}

function isMobileNavConfig(value: unknown): value is AppShellMobileNavConfig {
  return value != null && typeof value === 'object' && !React.isValidElement(value);
}

function AppShell({
  children,
  contentPadding = 0,
  topNav,
  sideNav,
  banner,
  bannerLabel = 'Announcement',
  mobileNav,
  height = 'fill',
  variant = 'elevated',
  mainId,
  skipLinkLabel = 'Skip to content',
  mainLabel,
  className,
  ...props
}: AppShellProps) {
  const generatedId = React.useId();
  const idSuffix = generatedId.replace(/[^a-zA-Z0-9_-]/g, '');
  const resolvedMainId = mainId ?? `appshell-main-${idSuffix}`;
  const mobileNavId = `appshell-mobile-nav-${idSuffix}`;

  const customMobile =
    mobileNav !== false && mobileNav != null && !isMobileNavConfig(mobileNav) ? mobileNav : null;
  const config: AppShellMobileNavConfig | null =
    mobileNav === false
      ? null
      : isMobileNavConfig(mobileNav)
        ? mobileNav
        : mobileNav == null && sideNav != null
          ? {}
          : null;

  const mediaIsMobile = useMediaQuery(config?.breakpoint ?? 'md');
  const isMobile = config?.defaultIsMobile ?? mediaIsMobile;
  const drawerContent = config?.content ?? sideNav;
  const showToggle = config != null && config.hasToggle !== false && drawerContent != null;
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(false);
  const isOpen = config?.isOpen ?? uncontrolledOpen;

  const setOpen = React.useCallback(
    (open: boolean) => {
      config?.onOpenChange?.(open);
      if (config?.isOpen === undefined) setUncontrolledOpen(open);
    },
    [config],
  );

  React.useEffect(() => {
    if (!isMobile && isOpen) setOpen(false);
  }, [isMobile, isOpen, setOpen]);

  const mainRef = React.useRef<HTMLElement>(null);
  const [isMainScrollable, setIsMainScrollable] = React.useState(false);
  React.useEffect(() => {
    const main = mainRef.current;
    if (main == null || typeof ResizeObserver === 'undefined') return;
    const update = () => setIsMainScrollable(main.scrollHeight > main.clientHeight + 1);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(main);
    if (main.firstElementChild != null) observer.observe(main.firstElementChild);
    return () => observer.disconnect();
  }, []);

  const isDesktopNavVisible = !isMobile || (config == null && customMobile == null);

  return (
    <div
      className={cn(
        'kynthos-app-shell k:flex k:min-w-0 k:flex-col',
        height === 'fill' && 'k:h-dvh k:overflow-hidden',
        variantRootClasses[variant],
        className,
      )}
      data-height={height}
      data-slot="app-shell"
      data-variant={variant}
      {...props}
    >
      <a
        className="kynthos-app-shell-skip k:sr-only k:focus:not-sr-only k:focus:absolute k:focus:start-2 k:focus:top-2 k:focus:z-overlay k:focus:rounded-control k:focus:bg-surface k:focus:px-3 k:focus:py-2 k:focus:text-sm k:focus:font-medium k:focus:text-ink k:focus:shadow-btn k:focus:outline-2 k:focus:outline-solid k:focus:outline-accent"
        data-slot="app-shell-skip-link"
        href={`#${resolvedMainId}`}
        onClick={(event) => {
          event.preventDefault();
          const main = mainRef.current;
          if (main == null) return;
          main.focus();
          main.scrollIntoView({ block: 'start' });
        }}
      >
        {skipLinkLabel}
      </a>

      {banner != null ? (
        <div aria-label={bannerLabel} className="k:shrink-0" data-slot="app-shell-banner" role="region">
          {banner}
        </div>
      ) : null}

      {isMobile && customMobile != null ? (
        <div className="k:shrink-0" data-slot="app-shell-mobile-nav">
          {customMobile}
        </div>
      ) : null}

      {isMobile && customMobile == null && showToggle ? (
        <div
          className="kynthos-app-shell-mobile-bar k:flex k:shrink-0 k:items-center k:gap-2 k:border-b k:border-line k:bg-surface k:px-2 k:py-1.5"
          data-slot="app-shell-mobile-bar"
        >
          <Button
            aria-controls={isOpen ? mobileNavId : undefined}
            aria-expanded={isOpen}
            aria-haspopup="dialog"
            aria-label="Open navigation"
            size="icon-sm"
            variant="ghost"
            onClick={() => setOpen(true)}
          >
            <Menu aria-hidden="true" className="k:size-4" />
          </Button>
          <div className="k:min-w-0 k:flex-1">{topNav}</div>
        </div>
      ) : (
        topNav != null && <div className="k:shrink-0" data-slot="app-shell-top-nav">{topNav}</div>
      )}

      <div className="k:flex k:min-h-0 k:min-w-0 k:flex-1">
        {sideNav != null && isDesktopNavVisible ? (
          <div className="k:shrink-0" data-slot="app-shell-side-nav">
            {sideNav}
          </div>
        ) : null}
        <main
          aria-label={mainLabel}
          className={cn(
            'kynthos-app-shell-main k:min-h-0 k:min-w-0 k:flex-1',
            height === 'fill' && 'k:overflow-auto',
            variantMainClasses[variant],
            isMainScrollable &&
              'k:outline-none k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:-outline-offset-2 k:focus-visible:outline-accent',
          )}
          data-slot="app-shell-main"
          id={resolvedMainId}
          ref={mainRef}
          tabIndex={isMainScrollable ? 0 : -1}
        >
          <div className={cn('k:min-h-full', paddingClasses[contentPadding])} data-slot="app-shell-content">
            {children}
          </div>
        </main>
      </div>

      {isMobile && config != null && drawerContent != null ? (
        <MobileNav
          header={config.header ?? 'Navigation'}
          id={mobileNavId}
          label={config.label}
          open={isOpen}
          onOpenChange={setOpen}
        >
          {drawerContent}
        </MobileNav>
      ) : null}
    </div>
  );
}

export { AppShell };
export type {
  AppShellBreakpoint,
  AppShellHeight,
  AppShellMobileNav,
  AppShellMobileNavConfig,
  AppShellPadding,
  AppShellProps,
  AppShellVariant,
};
