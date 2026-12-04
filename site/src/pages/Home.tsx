import { ArrowRight } from 'lucide-react';
import { Suspense, type ComponentType, type ReactNode } from 'react';
import { Button, Spinner } from '@kynthos/ui';
import { CopyableCode } from '@/docs/code';
import { BrandButtonGroup } from '@/docs/BrandPicker';
import { getComponentDocMeta, useComponentDemo } from '@/docs/registry';
import { TableBentoDemo } from '@/components/Table/Table.bento';
import { cn } from '@/lib/cn';
import { Link } from '@/lib/router';

interface BentoItem {
  slug: string;
  demo?: string;
  render?: ComponentType;
  className?: string;
  align?: 'center' | 'start';
  centerX?: boolean;
}

/**
 * 首屏拼贴：只取 registry 里的真实 demo，不手写假组件。
 * xl 以上是 6 列 × 3 行的不等宽 bento；中小屏退化成单列，卡片按内容自然撑高。
 * Table 例外：文档页的 demo 按整页宽度设计，卡片里会截断关键列，因此改用
 * 同目录下 Table.bento.tsx 的窄卡片版本（仍是真实 Table，不进文档示例列表）。
 */
const BENTO: ReadonlyArray<BentoItem> = [
  {
    slug: 'calendar',
    demo: 'session-date',
    className: 'k:xl:col-span-2 k:xl:row-span-2',
    align: 'center',
    centerX: true,
  },
  {
    slug: 'chat',
    demo: 'anatomy',
    className: 'k:xl:col-span-2 k:xl:row-span-2',
    align: 'start',
  },
  { slug: 'button', demo: 'variants', className: 'k:xl:col-span-2' },
  { slug: 'select', demo: 'trigger-states', className: 'k:xl:col-span-2' },
  {
    slug: 'table',
    render: TableBentoDemo,
    className: 'k:xl:col-span-2',
    align: 'start',
  },
  { slug: 'avatar', demo: 'avatar-group', className: 'k:xl:col-span-2' },
  { slug: 'progress-bar', demo: 'value-text', className: 'k:xl:col-span-1' },
  { slug: 'badge', demo: 'tones', className: 'k:xl:col-span-1' },
];

const CARD_CLASS =
  'k:flex k:flex-col k:overflow-hidden k:rounded-window k:border k:border-line k:bg-surface k:shadow-hairline k:transition-colors k:duration-fast k:motion-reduce:transition-none k:hover:border-line-strong';

function BentoHeader({ slug, title }: { slug: string; title: string }) {
  return (
    <div className="k:flex k:h-9 k:shrink-0 k:items-center k:justify-between k:gap-2 k:border-b k:border-line k:px-3">
      <Link
        to={`/components/${slug}`}
        // 文字只有 19px 高；min-h-10 把链接命中区撑到 40px，页头条本身不变。
        className="k:inline-flex k:min-h-10 k:min-w-0 k:items-center k:gap-1 k:text-xs k:font-medium k:text-ink-2 k:transition-colors k:duration-fast k:motion-reduce:transition-none k:hover:text-ink k:lg:min-h-0"
      >
        <span className="k:truncate">{title}</span>
        <ArrowRight className="k:size-3 k:shrink-0 k:text-ink-3" aria-hidden="true" />
      </Link>
    </div>
  );
}

function BentoShell({
  slug,
  title,
  className,
  align = 'center',
  centerX = false,
  children,
}: {
  slug: string;
  title: string;
  className?: string;
  align?: 'center' | 'start';
  centerX?: boolean;
  children: ReactNode;
}) {
  return (
    <li className={cn(CARD_CLASS, className)}>
      <BentoHeader slug={slug} title={title} />
      <div
        className={cn(
          'k:min-h-0 k:flex-1 k:overflow-hidden k:p-4',
          align === 'center' && 'k:flex k:flex-col k:justify-center',
          centerX && 'k:items-center',
        )}
      >
        {children}
      </div>
    </li>
  );
}

/** 示例加载中的占位：保持同一个网格跨度，避免布局在加载完成时跳动。 */
function BentoLoading({ className }: { className?: string }) {
  return (
    <li className={cn(CARD_CLASS, 'k:items-center k:justify-center k:p-6', className)}>
      <Spinner label="Loading preview" />
    </li>
  );
}

/**
 * registry 里解析不到这个 demo 时不静默丢格：留一个可见的占位卡，
 * 说明原因并给出组件页入口。空网格比一句说明更难排查。
 */
function BentoUnavailable({ slug, className }: { slug: string; className?: string }) {
  const doc = getComponentDocMeta(slug);
  return (
    <li className={cn(CARD_CLASS, 'k:justify-between k:gap-3 k:p-4', className)}>
      <p className="k:text-sm k:font-medium k:text-ink">{doc ? doc.title : slug}</p>
      <p className="k:text-xs k:leading-relaxed k:text-ink-3">
        {doc
          ? 'This live preview could not be resolved. The component page still lists every working example.'
          : 'This component is not in the registry.'}
      </p>
      {doc ? (
        <Link
          to={`/components/${slug}`}
          className="k:inline-flex k:min-h-10 k:items-center k:gap-1 k:text-xs k:font-medium k:text-accent-ink k:hover:underline"
        >
          Open {doc.title}
          <ArrowRight className="k:size-3 k:shrink-0" aria-hidden="true" />
        </Link>
      ) : null}
    </li>
  );
}

function BentoDemoCard({ item }: { item: BentoItem }) {
  const doc = getComponentDocMeta(item.slug);
  const demo = useComponentDemo(item.slug, item.demo ?? '');
  const Demo = demo?.render;
  if (!doc || Demo == null) return <BentoUnavailable slug={item.slug} className={item.className} />;
  return (
    <BentoShell
      slug={item.slug}
      title={doc.title}
      className={item.className}
      align={item.align}
      centerX={item.centerX}
    >
      <Demo />
    </BentoShell>
  );
}

function BentoCard({ item }: { item: BentoItem }) {
  if (item.render != null) {
    const doc = getComponentDocMeta(item.slug);
    if (!doc) return <BentoUnavailable slug={item.slug} className={item.className} />;
    const Demo = item.render;
    return (
      <BentoShell
        slug={item.slug}
        title={doc.title}
        className={item.className}
        align={item.align}
        centerX={item.centerX}
      >
        <Demo />
      </BentoShell>
    );
  }

  return (
    <Suspense fallback={<BentoLoading className={item.className} />}>
      <BentoDemoCard item={item} />
    </Suspense>
  );
}

function BrandStrip() {
  return (
    <section aria-labelledby="brands-heading" className="k:border-t k:border-line">
      <div className="k:mx-auto k:max-w-7xl k:px-4 k:py-12 k:sm:px-6">
        <h2
          id="brands-heading"
          className="k:text-2xl k:font-semibold k:leading-8 k:tracking-tight"
        >
          Seven brands, one token set.
        </h2>
        <BrandButtonGroup className="k:mt-5" />
      </div>
    </section>
  );
}

export function HomePage() {
  return (
    <div>
      <section className="k:mx-auto k:max-w-7xl k:px-4 k:pt-14 k:pb-12 k:text-center k:sm:px-6 k:sm:pt-20">
        <h1 className="k:mx-auto k:max-w-3xl k:text-6xl k:font-semibold k:leading-none k:tracking-tight k:text-ink k:sm:text-7xl">
          Kynthos
        </h1>
        <p className="k:mx-auto k:mt-4 k:max-w-2xl k:text-lg k:leading-relaxed k:text-ink-2 k:sm:text-xl">
          A design system for React.
        </p>
        <div className="k:mt-8 k:flex k:flex-wrap k:items-center k:justify-center k:gap-3">
          <Button asChild size="lg" variant="primary">
            <Link to="/components">
              Browse components
              <ArrowRight className="k:size-4" aria-hidden="true" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to="/foundations">How it works</Link>
          </Button>
        </div>
        <div className="k:mt-6 k:flex k:flex-col k:items-center k:gap-1">
          <CopyableCode
            code="npm install @kynthos/ui"
            label="install command"
            className="k:text-left"
          />
          <Link
            to="/installation"
            className="k:inline-flex k:min-h-10 k:items-center k:text-sm k:text-accent-ink k:hover:underline"
          >
            Installation guide
          </Link>
        </div>
      </section>

      <section aria-labelledby="live-heading" className="k:mx-auto k:max-w-7xl k:px-4 k:pb-16 k:sm:px-6">
        <h2 id="live-heading" className="k:sr-only">
          Live components
        </h2>
        <ul className="k:grid k:grid-cols-1 k:gap-3 k:lg:grid-cols-2 k:xl:auto-rows-64 k:xl:grid-cols-6">
          {BENTO.map((item) => (
            <BentoCard key={`${item.slug}-${item.demo ?? 'bento'}`} item={item} />
          ))}
        </ul>
      </section>

      <BrandStrip />
    </div>
  );
}
