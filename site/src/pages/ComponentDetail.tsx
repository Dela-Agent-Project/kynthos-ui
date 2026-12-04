import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { Badge, Spinner, Tab, Tabs } from '@kynthos/ui';
import { CopyableCode } from '@/docs/code';
import { ExampleCard } from '@/docs/ExampleCard';
import { TableScroller } from '@/docs/TableScroller';
import { Mono, Page, PageTitle, SectionErrorBoundary } from '@/docs/ui';
import { OnThisPage, OnThisPageMobile, type OnThisPageItem } from '@/docs/OnThisPage';
import { splitSegments } from '@/docs/props-rows';
import { ComponentsLayout, orderedComponentDocMetas } from '@/docs/shell';
import {
  componentDocMetas,
  getComponentDemoMeta,
  getComponentDocMeta,
  useComponentDoc,
  useComponentDemos,
} from '@/docs/registry';
import type { ComponentDoc, ComponentStatus } from '@/docs/types';
import { PropsPlayground } from '@/playground/PropsPlayground';
import { hasPlayground } from '@/playground/availability';
import { Link } from '@/lib/router';
import { useAppearance } from '@/lib/theme';
import type { BrandId } from '@/lib/theme';
import { useMediaQuery } from '@/lib/use-media-query';
import { cn } from '@/lib/cn';

const REFERENCE_TABS = [
  { value: 'props', label: 'Props' },
  { value: 'states', label: 'States' },
  { value: 'accessibility', label: 'Accessibility' },
  { value: 'theming', label: 'Theming' },
] as const;

type ReferenceTab = (typeof REFERENCE_TABS)[number]['value'];

const STATUS_LABELS: Record<ComponentStatus, string> = {
  stable: 'Stable',
  new: 'New',
  experimental: 'Experimental',
};

const STATUS_TONES: Record<ComponentStatus, 'neutral' | 'accent' | 'warning'> = {
  stable: 'neutral',
  new: 'accent',
  experimental: 'warning',
};

/** doc.ts 把多个 prop 打包进一行时，渲染层逐行拆开，不改写任何名字。 */
function Segments({ value, className }: { value: string | undefined; className?: string }) {
  const parts = splitSegments(value);
  if (parts.length === 0) return null;
  return (
    <>
      {parts.map((part, index) => (
        <span key={`${part}-${index}`} className={cn('k:block', className)}>
          {part}
        </span>
      ))}
    </>
  );
}

function ExamplesSection({
  doc,
  brand,
  resolved,
  desktop,
}: {
  doc: ComponentDoc;
  brand: BrandId;
  resolved: 'light' | 'dark';
  desktop: boolean;
}) {
  const demos = useComponentDemos(doc.slug);
  if (demos.length === 0) return null;

  return (
    <section id="examples" className="k:mt-12 k:scroll-mt-24">
      <div className="k:border-b k:border-line k:pb-3">
        <h2 className="k:text-2xl k:font-semibold k:leading-8 k:tracking-tight">Examples</h2>
      </div>
      <div className="k:mt-8 k:space-y-10">
        {demos.map((demo) => (
          <ExampleCard
            key={`${doc.slug}:${demo.id}`}
            demo={demo}
            slug={doc.slug}
            fileName={`${doc.name}.demo.tsx`}
            brand={brand}
            resolved={resolved}
            desktop={desktop}
          />
        ))}
      </div>
    </section>
  );
}

/** 目录用构建期抽出的示例元数据：不需要等示例渲染组件加载完。 */
function buildTocItems(doc: ComponentDoc): OnThisPageItem[] {
  const demos = getComponentDemoMeta(doc.slug);
  const items: OnThisPageItem[] = [{ id: 'overview', label: 'Overview', level: 1 }];
  if (demos.length > 0) {
    items.push({ id: 'examples', label: 'Examples', level: 1 });
    for (const demo of demos) {
      items.push({ id: demo.id, label: demo.title, level: 2 });
    }
  }
  if (hasPlayground(doc)) {
    items.push({ id: 'props-playground', label: 'Props playground', level: 1 });
  }
  items.push({ id: 'reference', label: 'Reference', level: 1 });
  if (doc.related != null && doc.related.length > 0) {
    items.push({ id: 'related', label: 'Related', level: 1 });
  }
  return items;
}

function TableOfContents({ slug }: { slug: string }) {
  const doc = useComponentDoc(slug);
  const items = useMemo(() => buildTocItems(doc), [doc]);
  return <OnThisPage items={items} />;
}

function ComponentNotFound() {
  return (
    <Page>
      <PageTitle>Component not found</PageTitle>
      <Link
        to="/components"
        className="k:mt-6 k:inline-flex k:min-h-11 k:items-center k:gap-1.5 k:text-sm k:text-accent-ink k:hover:underline"
      >
        <ArrowLeft className="k:size-3.5" aria-hidden="true" />
        Back to components
      </Link>
    </Page>
  );
}

function ComponentDetailSkeleton() {
  return (
    <div className="k:mt-12 k:flex k:min-h-40 k:items-center k:justify-center k:rounded-card k:border k:border-line k:bg-surface">
      <Spinner label="Loading component documentation" />
    </div>
  );
}

/** 侧栏常驻：只有正文与目录按需加载完整文档，未知 slug 不发请求。 */
export function ComponentDetailPage({ slug }: { slug: string }) {
  const meta = getComponentDocMeta(slug);
  if (!meta) return <ComponentNotFound />;
  return (
    <ComponentsLayout
      slug={meta.slug}
      aside={
        <SectionErrorBoundary key={`toc-${slug}`} label="the page outline">
          <Suspense fallback={null}>
            <TableOfContents slug={slug} />
          </Suspense>
        </SectionErrorBoundary>
      }
    >
      <SectionErrorBoundary key={`doc-${slug}`} label={`the ${meta.title} documentation`}>
        <Suspense fallback={<ComponentDetailSkeleton />}>
          <ComponentDetailContent slug={slug} />
        </Suspense>
      </SectionErrorBoundary>
    </ComponentsLayout>
  );
}

function ComponentDetailContent({ slug }: { slug: string }) {
  const doc = useComponentDoc(slug);
  const { brand, resolved } = useAppearance();
  // 桌面并排展示明暗两帧；手机只挂载当前站点主题的一帧。不能只用 CSS 隐藏：
  // 两份 demo 同时挂载会留下重复 id、重复可访问名和一倍多的 DOM/滚动高度。
  const desktop = useMediaQuery('(min-width: 64rem)');
  const [tab, setTab] = useState<ReferenceTab>('props');
  const { previous, next } = useMemo(() => {
    const ordered = orderedComponentDocMetas();
    const index = ordered.findIndex((entry) => entry.slug === slug);
    return {
      previous: index > 0 ? ordered[index - 1] : undefined,
      next: index >= 0 && index < ordered.length - 1 ? ordered[index + 1] : undefined,
    };
  }, [slug]);

  const tocItems = useMemo(() => buildTocItems(doc), [doc]);

  // demo 里的 Kynthos Tabs 在挂载时也会 scrollIntoView；有的组件页（Tabs 自身）
  // 因此一进来就滚到演示区。子组件的 effect 先执行，这里在挂载后把页面拉回顶部。
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [slug]);

  return (
    <>
      <OnThisPageMobile items={tocItems} />

      <Link
        to="/components"
        className="k:inline-flex k:min-h-11 k:items-center k:gap-1.5 k:text-sm k:text-ink-2 k:transition-colors k:duration-fast k:motion-reduce:transition-none k:hover:text-ink"
      >
        <ArrowLeft className="k:size-3.5" aria-hidden="true" />
        Components
      </Link>

      <section id="overview" className="k:scroll-mt-24">
        <div className="k:mt-4 k:flex k:flex-wrap k:items-center k:gap-3">
          <h1 className="k:text-4xl k:font-semibold k:leading-tight k:tracking-tight k:sm:text-5xl">
            {doc.title}
          </h1>
          <Badge tone={STATUS_TONES[doc.status]} size="xs">
            {STATUS_LABELS[doc.status]}
          </Badge>
        </div>
        <p className="k:mt-3 k:max-w-2xl k:text-base k:leading-relaxed k:text-ink-2">{doc.summary}</p>

        <div className="k:mt-5">
          <CopyableCode
            code={`import { ${doc.name} } from '@kynthos/ui';`}
            label={`${doc.name} import`}
          />
        </div>
      </section>

      <Suspense
        fallback={
          <div className="k:mt-12 k:flex k:min-h-40 k:items-center k:justify-center k:rounded-card k:border k:border-line k:bg-surface">
            <Spinner label="Loading examples" />
          </div>
        }
      >
        <ExamplesSection doc={doc} brand={brand} resolved={resolved} desktop={desktop} />
      </Suspense>

      <PropsPlayground key={doc.slug} doc={doc} />

      <section id="reference" className="k:mt-14 k:scroll-mt-24">
        <div className="k:border-b k:border-line k:pb-3">
          <h2 className="k:text-2xl k:font-semibold k:leading-8 k:tracking-tight">Reference</h2>
        </div>
        <Tabs value={tab} onValueChange={(value) => setTab(value as ReferenceTab)} aria-label="Reference" hasDivider>
          {REFERENCE_TABS.map((item) => (
            <Tab
              key={item.value}
              value={item.value}
              label={item.label}
              id={`reference-tab-${item.value}`}
              panelId={`reference-panel-${item.value}`}
              // 手机把 32px 的标签抬到 40px 命中区；lg 恢复紧凑的参考区。
              className="k:min-h-10 k:lg:min-h-0"
            />
          ))}
        </Tabs>

        <div
          id="reference-panel-props"
          role="tabpanel"
          aria-labelledby="reference-tab-props"
          hidden={tab !== 'props'}
          className="k:mt-6"
        >
          {/* 桌面宽度用表格；手机和平板上每个 prop 一块：名称、类型、默认值
              一行，描述另起一段。四列表格需要 640px，窄屏会把 Description
              推到屏幕外，所以这里不再要求横向滚动看整张表。
              表格按容器宽度排版、文字照常折行；内容真的比容器宽时，
              TableScroller 才把滚动容器放进 Tab 序，键盘用户能滚到右边的列。 */}
          <TableScroller
            label={`${doc.title} props`}
            className="k:hidden k:rounded-card k:border k:border-line k:bg-surface k:md:block"
          >
            <table className="k:w-full k:min-w-160 k:border-collapse k:text-sm">
              <thead>
                <tr className="k:border-b k:border-line k:text-left k:text-xs k:text-ink-3">
                  <th scope="col" className="k:px-4 k:py-2.5 k:font-medium">Prop</th>
                  <th scope="col" className="k:px-4 k:py-2.5 k:font-medium">Type</th>
                  <th scope="col" className="k:px-4 k:py-2.5 k:font-medium">Default</th>
                  <th scope="col" className="k:px-4 k:py-2.5 k:font-medium">Description</th>
                </tr>
              </thead>
              <tbody>
                {doc.props.map((prop) => (
                  <tr key={prop.name} className="k:border-b k:border-line k:align-top k:last:border-b-0">
                    <td className="k:px-4 k:py-2.5 k:font-mono k:text-xs k:text-ink k:wrap-anywhere">
                      <Segments value={prop.name} />
                    </td>
                    <td className="k:px-4 k:py-2.5 k:font-mono k:text-xs k:text-ink-2 k:wrap-anywhere">
                      <Segments value={prop.type} />
                    </td>
                    <td className="k:px-4 k:py-2.5 k:font-mono k:text-xs k:text-ink-3 k:wrap-anywhere">
                      {prop.defaultValue == null ? '—' : <Segments value={prop.defaultValue} />}
                    </td>
                    <td className="k:px-4 k:py-2.5 k:text-ink-2">{prop.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableScroller>
          <ul data-slot="props-stacked" className="k:grid k:gap-2 k:md:hidden">
            {doc.props.map((prop) => (
              <li
                key={prop.name}
                className="k:min-w-0 k:rounded-card k:border k:border-line k:bg-surface k:px-4 k:py-3"
              >
                <div className="k:flex k:flex-wrap k:items-baseline k:gap-x-3 k:gap-y-1">
                  <code className="k:font-mono k:text-xs k:font-medium k:text-ink">
                    <Segments value={prop.name} />
                  </code>
                  <code className="k:min-w-0 k:font-mono k:text-xs k:text-ink-2 k:wrap-anywhere">
                    <span className="k:sr-only">Type: </span>
                    <Segments value={prop.type} />
                  </code>
                  {prop.defaultValue != null && prop.defaultValue !== '—' ? (
                    <span className="k:min-w-0 k:font-mono k:text-xs k:text-ink-3 k:wrap-anywhere">
                      <span className="k:sr-only">Default: </span>
                      <span aria-hidden="true">default </span>
                      <Segments value={prop.defaultValue} />
                    </span>
                  ) : null}
                </div>
                <p className="k:mt-2 k:text-sm k:leading-relaxed k:text-ink-2 k:wrap-anywhere">
                  {prop.description}
                </p>
              </li>
            ))}
          </ul>
        </div>

        <div
          id="reference-panel-states"
          role="tabpanel"
          aria-labelledby="reference-tab-states"
          hidden={tab !== 'states'}
          className="k:mt-6"
        >
          <ul className="k:grid k:gap-2">
            {doc.states.map((state) => (
              <li
                key={state.state}
                className="k:flex k:flex-col k:gap-1 k:rounded-card k:border k:border-line k:bg-surface k:px-4 k:py-3 k:sm:flex-row k:sm:gap-4"
              >
                <span className="k:text-sm k:font-medium k:text-ink k:sm:w-40 k:sm:shrink-0">{state.state}</span>
                <span className="k:min-w-0 k:flex-1 k:text-sm k:text-ink-2">{state.behavior}</span>
              </li>
            ))}
          </ul>
        </div>

        <div
          id="reference-panel-accessibility"
          role="tabpanel"
          aria-labelledby="reference-tab-accessibility"
          hidden={tab !== 'accessibility'}
          className="k:mt-6"
        >
          <ul className="k:grid k:gap-2">
            {doc.a11y.map((row) => (
              <li
                key={row.criterion}
                className="k:flex k:flex-col k:gap-1 k:rounded-card k:border k:border-line k:bg-surface k:px-4 k:py-3 k:sm:flex-row k:sm:gap-4"
              >
                <span className="k:text-sm k:font-medium k:text-ink k:sm:w-56 k:sm:shrink-0">{row.criterion}</span>
                <span className="k:min-w-0 k:flex-1 k:text-sm k:text-ink-2">{row.implementation}</span>
              </li>
            ))}
          </ul>
        </div>

        <div
          id="reference-panel-theming"
          role="tabpanel"
          aria-labelledby="reference-tab-theming"
          hidden={tab !== 'theming'}
          className="k:mt-6"
        >
          {/* 手机放不下两列 560px 的表格：每个 Hook 一块，说明另起一段。
              桌面仍用表格；内容真的比容器宽时由 TableScroller 提供键盘可达的滚动。 */}
          <TableScroller
            label={`${doc.title} theming hooks`}
            className="k:hidden k:rounded-card k:border k:border-line k:bg-surface k:md:block"
          >
            <table className="k:w-full k:min-w-140 k:border-collapse k:text-sm">
              <thead>
                <tr className="k:border-b k:border-line k:text-left k:text-xs k:text-ink-3">
                  <th scope="col" className="k:px-4 k:py-2.5 k:font-medium">Hook</th>
                  <th scope="col" className="k:px-4 k:py-2.5 k:font-medium">Description</th>
                </tr>
              </thead>
              <tbody>
                {doc.theming.map((row) => (
                  <tr key={row.hook} className="k:border-b k:border-line k:last:border-b-0">
                    <td className="k:px-4 k:py-2.5 k:wrap-anywhere"><Mono>{row.hook}</Mono></td>
                    <td className="k:px-4 k:py-2.5 k:text-ink-2">{row.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableScroller>
          <ul data-slot="theming-stacked" className="k:grid k:gap-2 k:md:hidden">
            {doc.theming.map((row) => (
              <li
                key={row.hook}
                className="k:min-w-0 k:rounded-card k:border k:border-line k:bg-surface k:px-4 k:py-3"
              >
                <Mono className="k:block k:wrap-anywhere">{row.hook}</Mono>
                <p className="k:mt-2 k:text-sm k:leading-relaxed k:text-ink-2 k:wrap-anywhere">
                  {row.description}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {doc.related != null && doc.related.length > 0 ? (
        <section id="related" className="k:mt-14 k:scroll-mt-24">
          <div className="k:border-b k:border-line k:pb-3">
            <h2 className="k:text-2xl k:font-semibold k:leading-8 k:tracking-tight">Related</h2>
          </div>
          <ul className="k:mt-6 k:flex k:flex-wrap k:gap-2">
            {doc.related.map((value) => {
              // doc.ts 里 related 混用了 slug 与导出名两种写法，两种都要能解析。
              const target = componentDocMetas.find(
                (entry) => entry.slug === value || entry.name === value,
              );
              return (
                <li key={value}>
                  {target ? (
                    <Link
                      to={`/components/${target.slug}`}
                      // 单独两字的链接高 19px；用 min-h 撑到 40px，行距不受影响。
                      className="k:inline-flex k:min-h-10 k:items-center k:rounded-control k:border k:border-line k:bg-surface k:px-3 k:text-sm k:text-accent-ink k:transition-colors k:duration-fast k:motion-reduce:transition-none k:hover:border-line-strong"
                    >
                      {target.title}
                    </Link>
                  ) : (
                    <span className="k:inline-flex k:min-h-10 k:items-center k:rounded-control k:border k:border-line k:bg-surface k:px-3 k:text-sm k:text-ink-2">
                      {value}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      <nav
        aria-label="Component pagination"
        className="k:mt-14 k:flex k:flex-col k:gap-3 k:border-t k:border-line k:pt-6 k:sm:flex-row k:sm:items-center k:sm:justify-between"
      >
        {previous != null ? (
          <Link
            to={`/components/${previous.slug}`}
            className="k:inline-flex k:min-h-11 k:items-center k:gap-1.5 k:text-sm k:text-ink-2 k:transition-colors k:duration-fast k:motion-reduce:transition-none k:hover:text-ink"
          >
            <ChevronLeft className="k:size-4" aria-hidden="true" />
            {previous.title}
          </Link>
        ) : (
          <span />
        )}
        {next != null ? (
          <Link
            to={`/components/${next.slug}`}
            className="k:inline-flex k:min-h-11 k:items-center k:gap-1.5 k:text-sm k:text-ink-2 k:transition-colors k:duration-fast k:motion-reduce:transition-none k:hover:text-ink k:sm:ml-auto"
          >
            {next.title}
            <ChevronRight className="k:size-4" aria-hidden="true" />
          </Link>
        ) : null}
      </nav>
    </>
  );
}
