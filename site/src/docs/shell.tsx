import { ChevronDown } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import { componentDocMetas } from '@/docs/registry';
import { CATEGORY_LABELS, type ComponentCategory, type DocMeta } from '@/docs/types';
import { cn } from '@/lib/cn';
import { Link } from '@/lib/router';

const CATEGORY_ORDER: ComponentCategory[] = [
  'controls',
  'forms',
  'overlays',
  'feedback',
  'display',
  'layout',
];

/** 侧栏与上一页/下一页共用的顺序：按分类分组，组内按标题字母序。 */
export function orderedComponentDocMetas(): DocMeta[] {
  return CATEGORY_ORDER.flatMap((category) =>
    componentDocMetas
      .filter((doc) => doc.category === category)
      .sort((a, b) => a.title.localeCompare(b.title, 'en')),
  );
}

function ComponentNavList({ slug }: { slug?: string }) {
  return (
    <div className="k:grid k:gap-6">
      {CATEGORY_ORDER.map((category) => {
        const docs = orderedComponentDocMetas().filter((doc) => doc.category === category);
        if (docs.length === 0) return null;
        return (
          <div key={category}>
            <p className="k:px-2.5 k:text-sm k:font-semibold k:text-ink">
              {CATEGORY_LABELS[category]}
            </p>
            <ul className="k:mt-1 k:grid">
              {docs.map((doc) => {
                const active = doc.slug === slug;
                return (
                  <li key={doc.slug}>
                    <Link
                      to={`/components/${doc.slug}`}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        // 手机/平板的折叠面板里用 44px 行高；桌面侧栏回到 32px，
                        // 否则 105 项会把侧栏拉长近一倍。
                        'k:flex k:h-11 k:items-center k:rounded-control k:px-2.5 k:text-sm k:transition-colors k:duration-fast k:motion-reduce:transition-none k:lg:h-8',
                        active
                          ? 'k:bg-hover-strong k:font-medium k:text-ink'
                          : 'k:text-ink-2 k:hover:bg-hover k:hover:text-ink',
                      )}
                    >
                      {doc.title}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

/** 只滚动导航容器自身，不动页面，避免 scrollIntoView 把窗口一起带走。 */
function revealActive(nav: HTMLElement | null): void {
  if (nav == null) return;
  const active = nav.querySelector<HTMLElement>('[aria-current="page"]');
  if (active == null) return;
  const navRect = nav.getBoundingClientRect();
  if (navRect.height === 0) return;
  const activeRect = active.getBoundingClientRect();
  const visibleBottom = Math.min(navRect.bottom, window.innerHeight);
  if (activeRect.top < navRect.top) {
    nav.scrollTop -= navRect.top - activeRect.top + 8;
  } else if (activeRect.bottom > visibleBottom) {
    nav.scrollTop += activeRect.bottom - visibleBottom + 8;
  }
}

/**
 * 组件文档的三段式骨架：左侧 256px 组件导航、中间内容列、右侧页内目录（xl 起）。
 * 移动端左栏收成 “All components” 折叠面板，右侧目录由调用方自己给。
 */
export function ComponentsLayout({
  slug,
  children,
  aside,
}: {
  slug?: string;
  children: ReactNode;
  aside?: ReactNode;
}) {
  const current = slug ? componentDocMetas.find((doc) => doc.slug === slug) : undefined;
  const desktopNav = useRef<HTMLElement | null>(null);
  const mobileNav = useRef<HTMLElement | null>(null);

  // 侧栏列表比视口长（105 个组件），当前项往往在首屏外；挂载后先把当前项
  // 滚进侧栏可视区。
  useEffect(() => {
    revealActive(desktopNav.current);
  }, [slug]);

  return (
    <div className="k:mx-auto k:w-full k:max-w-7xl k:px-4 k:sm:px-6">
      {/* 索引页本身已经列出全部组件，这个折叠面板只在组件详情页出现；
          否则它会挡住标题，并与页面内容重复。 */}
      {slug == null ? null : (
        <details
          key={slug}
          className="k:group k:mt-5 k:rounded-card k:border k:border-line k:bg-surface k:lg:hidden"
          onToggle={(event) => {
            if (!event.currentTarget.open) return;
            // 展开动画/布局完成后再滚动，保证量到的是展开后的位置。
            window.requestAnimationFrame(() => revealActive(mobileNav.current));
          }}
        >
          <summary className="k:flex k:cursor-pointer k:list-none k:items-center k:justify-between k:gap-3 k:px-4 k:py-3 k:text-sm k:font-medium k:text-ink">
            <span className="k:min-w-0 k:truncate">
              {current ? `${current.title} · All components` : 'All components'}
            </span>
            <ChevronDown
              className="k:size-4 k:shrink-0 k:text-ink-3 k:transition-transform k:duration-base k:motion-reduce:transition-none k:group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <nav
            ref={mobileNav}
            aria-label="All components"
            className="kynthos-site-mobile-nav k:overflow-y-auto k:border-t k:border-line k:px-3 k:py-4"
          >
            <ComponentNavList slug={slug} />
          </nav>
        </details>
      )}

      <div className="k:flex k:flex-col k:gap-10 k:py-8 k:lg:flex-row k:lg:gap-12 k:lg:py-12">
        <aside className="k:hidden k:lg:block k:lg:w-64 k:lg:shrink-0">
          <nav
            ref={desktopNav}
            aria-label="Component docs"
            className="k:sticky k:top-20 k:max-h-dvh k:overflow-y-auto k:pb-24"
          >
            <ComponentNavList slug={slug} />
          </nav>
        </aside>

        <div className="k:min-w-0 k:flex-1">{children}</div>

        {aside != null ? (
          <aside className="k:min-w-0 k:xl:w-56 k:xl:shrink-0">{aside}</aside>
        ) : null}
      </div>
    </div>
  );
}
