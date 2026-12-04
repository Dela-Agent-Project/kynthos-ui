import { ChevronDown } from 'lucide-react';
import { Badge } from '@kynthos/ui';
import { BrandButtonGroup } from '@/docs/BrandPicker';
import { CodeSample } from '@/docs/CodeSample';
import { OnThisPage, OnThisPageMobile, type OnThisPageItem } from '@/docs/OnThisPage';
import { Page, PageTitle, Panel, Section } from '@/docs/ui';
import { BRAND_EXAMPLE } from '@/docs/snippets';
import { BRANDS, useAppearance, type BrandId } from '@/lib/theme';
import { useMediaQuery } from '@/lib/use-media-query';
import { ThemeEditor } from '@/theme/ThemeEditor';

const TOC: OnThisPageItem[] = [
  { id: 'global-selection', label: 'Global selection', level: 1 },
  { id: 'token-editor', label: 'Token editor', level: 1 },
  { id: 'side-by-side', label: 'Side by side', level: 1 },
  { id: 'how-it-works', label: 'How it works', level: 1 },
];

function BrandPreview({ brand, theme }: { brand: BrandId; theme: 'light' | 'dark' }) {
  const brandAttr = brand === 'dela' ? {} : { 'data-kynthos-brand': brand };
  return (
    <div {...brandAttr} data-kynthos-theme={theme} className="k:bg-page k:p-5 k:text-ink">
      <div className="k:flex k:items-center k:justify-between">
        <span className="k:text-sm k:font-semibold k:text-ink">Kynthos</span>
        <span className="k:font-mono k:text-xs k:text-ink-3">{theme === 'light' ? 'Light' : 'Dark'}</span>
      </div>
      <p className="k:mt-4 k:text-xl k:font-semibold k:leading-snug k:tracking-tight k:text-ink">
        Warmth in the hand,
        <br />
        elegance in the thought.
      </p>
      <p className="k:mt-2 k:text-sm k:leading-relaxed k:text-ink-2">
        One token value, resolved by brand and theme from the same semantic roles.
      </p>
      <div className="k:mt-4 k:flex k:flex-wrap k:items-center k:gap-2">
        <span className="k:inline-flex k:h-control-sm k:items-center k:rounded-control k:bg-accent k:px-3 k:text-xs k:font-medium k:text-on-accent">
          Primary
        </span>
        <span className="k:inline-flex k:h-control-sm k:items-center k:rounded-control k:border k:border-line k:bg-surface k:px-3 k:text-xs k:text-ink k:shadow-btn">
          Secondary
        </span>
        <span className="k:inline-flex k:h-control-sm k:items-center k:rounded-control k:bg-accent-tint k:px-3 k:text-xs k:text-accent-ink">
          Tint
        </span>
      </div>
      <div className="k:mt-4 k:grid k:grid-cols-2 k:gap-2">
        <div className="k:rounded-control k:border k:border-line k:bg-surface k:px-3 k:py-2">
          <p className="k:text-xs k:text-ink-3">Input</p>
          <div className="k:mt-1 k:h-control-xs k:rounded-chip k:border k:border-line-control k:bg-field" />
        </div>
        <div className="k:rounded-control k:border k:border-line k:bg-surface k:px-3 k:py-2">
          <p className="k:text-xs k:text-ink-3">Status dots</p>
          <div className="k:mt-2 k:flex k:gap-1.5">
            <span className="k:size-2.5 k:rounded-full k:bg-success" />
            <span className="k:size-2.5 k:rounded-full k:bg-warning" />
            <span className="k:size-2.5 k:rounded-full k:bg-danger" />
            <span className="k:size-2.5 k:rounded-full k:bg-accent" />
          </div>
        </div>
      </div>
    </div>
  );
}

function BrandPanel({
  brand,
  label,
  current,
}: {
  brand: BrandId;
  label: string;
  current: boolean;
}) {
  return (
    <Panel className="k:overflow-hidden k:p-0">
      <div className="k:flex k:flex-wrap k:items-center k:justify-between k:gap-2 k:border-b k:border-line k:px-4 k:py-3">
        <div className="k:flex k:items-center k:gap-2">
          <h3 className="k:text-sm k:font-medium">{label}</h3>
          <span className="k:font-mono k:text-xs k:text-ink-3">data-kynthos-brand=&quot;{brand}&quot;</span>
        </div>
        {current ? <Badge tone="success">Current</Badge> : null}
      </div>
      <div className="k:grid k:divide-y k:divide-line k:sm:grid-cols-2 k:sm:divide-x k:sm:divide-y-0">
        <BrandPreview brand={brand} theme="light" />
        <BrandPreview brand={brand} theme="dark" />
      </div>
    </Panel>
  );
}

export function ThemesPage() {
  const { brand: active } = useAppearance();
  // 桌面保留七个品牌并排；小于 lg 默认只显示当前品牌的一对预览，
  // 其余品牌收进默认关闭的 details，避免单页被重复内容拉长。
  const isDesktop = useMediaQuery('(min-width: 64rem)');
  const currentBrand = BRANDS.find((item) => item.id === active) ?? BRANDS[0];
  const otherBrands = BRANDS.filter((item) => item.id !== currentBrand?.id);

  return (
    <Page toc={<OnThisPage items={TOC} />}>
      <OnThisPageMobile items={TOC} />
      <PageTitle>Brand themes</PageTitle>

      <Section title="Global selection" id="global-selection">
        <BrandButtonGroup label="Global brand selection" />
      </Section>

      <ThemeEditor />

      <Section title="Side by side" id="side-by-side">
        {isDesktop ? (
          <div className="k:space-y-6">
            {BRANDS.map((item) => (
              <BrandPanel
                key={item.id}
                brand={item.id}
                label={item.label}
                current={active === item.id}
              />
            ))}
          </div>
        ) : (
          <div className="k:space-y-4">
            {currentBrand ? (
              <BrandPanel brand={currentBrand.id} label={currentBrand.label} current />
            ) : null}
            <details data-slot="brand-compare" className="k:group">
              <summary className="k:flex k:min-h-11 k:list-none k:cursor-pointer k:items-center k:gap-2 k:rounded-control k:border k:border-line k:bg-surface k:px-4 k:text-sm k:font-medium k:text-ink">
                <ChevronDown
                  className="k:size-4 k:shrink-0 k:text-ink-3 k:transition-transform k:motion-reduce:transition-none k:group-open:rotate-180"
                  aria-hidden="true"
                />
                Compare all brands
                <span className="k:ml-auto k:font-mono k:text-xs k:text-ink-3">
                  {otherBrands.length} more
                </span>
              </summary>
              <div className="k:mt-3 k:space-y-4">
                {otherBrands.map((item) => (
                  <BrandPanel key={item.id} brand={item.id} label={item.label} current={false} />
                ))}
              </div>
            </details>
          </div>
        )}
      </Section>

      <Section title="How it works" id="how-it-works">
        <CodeSample code={BRAND_EXAMPLE} lang="css" label="brand.css" />
      </Section>
    </Page>
  );
}
