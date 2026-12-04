import { useEffect, useRef, useState } from 'react';
import { Button, Input } from '@kynthos/ui';
import { OnThisPage, OnThisPageMobile, type OnThisPageItem } from '@/docs/OnThisPage';
import { Page, PageTitle, Panel, Section } from '@/docs/ui';
import { radiusTokens, sizeTokens } from '@/docs/token-data';
import { MONO_EXAMPLE } from '@/docs/snippets';
import { cn } from '@/lib/cn';

const TOC: OnThisPageItem[] = [
  { id: 'color', label: 'Color', level: 1 },
  { id: 'typography', label: 'Typography', level: 1 },
  { id: 'spacing-and-control-heights', label: 'Spacing and control heights', level: 1 },
  { id: 'motion', label: 'Motion', level: 1 },
  { id: 'stacking', label: 'Stacking', level: 1 },
  { id: 'focus-and-keyboard', label: 'Focus and keyboard', level: 1 },
];

/**
 * 这一页只列「名字 + 用途」，不抄数值：字号、间距、时长、层级全部在运行时
 * 从 CSS 里读回来（tokens.css 是唯一事实源，INV1）。页面里再写一份 12px / 100ms，
 * 就等于给了第二份事实源，早晚和 tokens.css 走岔。
 */
const TYPE_SCALE = [
  { name: 'k:text-xs', className: 'k:text-xs' },
  { name: 'k:text-sm', className: 'k:text-sm' },
  { name: 'k:text-base', className: 'k:text-base' },
  { name: 'k:text-lg', className: 'k:text-lg' },
  { name: 'k:text-xl', className: 'k:text-xl' },
  { name: 'k:text-2xl', className: 'k:text-2xl' },
  { name: 'k:text-3xl', className: 'k:text-3xl' },
  { name: 'k:text-4xl', className: 'k:text-4xl' },
] as const;

const SPACING = [
  { step: '1', className: 'k:w-1' },
  { step: '2', className: 'k:w-2' },
  { step: '3', className: 'k:w-3' },
  { step: '4', className: 'k:w-4' },
  { step: '6', className: 'k:w-6' },
  { step: '8', className: 'k:w-8' },
  { step: '12', className: 'k:w-12' },
  { step: '16', className: 'k:w-16' },
] as const;

const MOTION = [
  { token: '--kynthos-duration-fast', className: 'k:duration-fast', use: 'Hover, color changes' },
  { token: '--kynthos-duration-base', className: 'k:duration-base', use: 'Default transition' },
  { token: '--kynthos-duration-slow', className: 'k:duration-slow', use: 'Overlay enter / exit' },
  {
    token: '--kynthos-duration-slower',
    className: 'k:duration-slower',
    use: 'Large surfaces, drawers',
  },
] as const;

const Z_INDEX = [
  { token: '--kynthos-z-base', use: 'Normal document flow' },
  { token: '--kynthos-z-content', use: 'Sticky content above the flow' },
  { token: '--kynthos-z-top', use: 'Site header and top bars' },
  { token: '--kynthos-z-drawer', use: 'Non-modal side panels' },
  { token: '--kynthos-z-scrim', use: 'Modal scrim' },
  { token: '--kynthos-z-overlay', use: 'Modal content, menus' },
  { token: '--kynthos-z-toast', use: 'Toasts' },
] as const;

const DURATION_TOKENS = MOTION.map((item) => item.token);
const Z_TOKENS = Z_INDEX.map((item) => item.token);

/** 读 :root 上声明的自定义属性；样式还没加载时返回空串，标签随之留空。 */
function useRootTokens(names: readonly string[]): Record<string, string> {
  const [values, setValues] = useState<Record<string, string>>({});
  useEffect(() => {
    const style = getComputedStyle(document.documentElement);
    const next: Record<string, string> = {};
    for (const name of names) next[name] = style.getPropertyValue(name).trim();
    setValues(next);
  }, [names]);
  return values;
}

function TypeScaleRow({ item }: { item: (typeof TYPE_SCALE)[number] }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [px, setPx] = useState('');
  useEffect(() => {
    const el = ref.current;
    if (el == null) return;
    setPx(getComputedStyle(el).fontSize);
  }, []);
  return (
    <div className="k:flex k:flex-wrap k:items-baseline k:gap-x-4 k:gap-y-1 k:border-b k:border-line k:px-4 k:py-3 k:last:border-b-0">
      <span className="k:w-20 k:shrink-0 k:font-mono k:text-xs k:text-ink-3">{item.name}</span>
      <span
        ref={ref}
        className={cn(
          'k:order-3 k:w-full k:min-w-0 k:font-sans k:sm:order-2 k:sm:w-auto k:sm:flex-1',
          item.className,
        )}
      >
        The quick brown fox jumps over the lazy dog · Kynthos
      </span>
      <span className="k:order-2 k:w-14 k:shrink-0 k:text-right k:font-mono k:text-xs k:text-ink-3 k:sm:order-3">
        {px}
      </span>
    </div>
  );
}

function SpacingRow({ item }: { item: (typeof SPACING)[number] }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [width, setWidth] = useState('');
  useEffect(() => {
    const el = ref.current;
    if (el == null) return;
    setWidth(`${Math.round(el.getBoundingClientRect().width)}px`);
  }, []);
  return (
    <li className="k:flex k:items-center k:gap-3">
      <span className="k:w-10 k:font-mono k:text-xs k:text-ink-3">{item.step}</span>
      <span ref={ref} className={cn('k:h-2 k:rounded-full k:bg-accent', item.className)} />
      <span className="k:font-mono k:text-xs k:text-ink-3">{width}</span>
    </li>
  );
}

export function FoundationsPage() {
  const durations = useRootTokens(DURATION_TOKENS);
  const zIndexes = useRootTokens(Z_TOKENS);

  return (
    <Page toc={<OnThisPage items={TOC} />}>
      <OnThisPageMobile items={TOC} />
      <PageTitle>Foundations</PageTitle>
      <p className="k:mt-3 k:max-w-2xl k:text-base k:leading-relaxed k:text-ink-2">
        Every number on this page is read back from the live stylesheet at runtime, so{' '}
        <code className="k:font-mono k:text-xs">tokens.css</code> stays the single source of truth.
      </p>

      <Section title="Color" id="color">
        <div className="k:grid k:gap-4 k:sm:grid-cols-3">
          {[
            {
              title: 'Surfaces',
              tokens: 'page / surface / inset / hover / hover-strong / field',
            },
            {
              title: 'Text and lines',
              tokens: 'ink / ink-2 / ink-3 / line / line-strong / line-control',
            },
            {
              title: 'Status',
              tokens: 'accent / success / warning / danger / -tint / -ink / on-*',
            },
          ].map((item) => (
            <Panel key={item.title}>
              <h3 className="k:text-sm k:font-medium">{item.title}</h3>
              <p className="k:mt-1.5 k:font-mono k:text-xs k:leading-relaxed k:text-ink-2">{item.tokens}</p>
            </Panel>
          ))}
        </div>
      </Section>

      <Section title="Typography" id="typography">
        <div className="k:grid k:gap-4 k:lg:grid-cols-3">
          <Panel>
            <p className="k:font-sans k:text-2xl">Humanist Sans</p>
            <p className="k:mt-2 k:font-mono k:text-xs k:text-ink-3">font-sans</p>
          </Panel>
          <Panel>
            <p className="k:font-sans k:text-2xl k:font-semibold k:tracking-tight">
              Semibold display
            </p>
            <p className="k:mt-2 k:font-mono k:text-xs k:text-ink-3">font-semibold</p>
          </Panel>
          <Panel>
            <p className="k:font-mono k:text-lg">{MONO_EXAMPLE}</p>
            <p className="k:mt-2 k:font-mono k:text-xs k:text-ink-3">font-mono</p>
          </Panel>
        </div>
        <div className="k:mt-6 k:overflow-hidden k:rounded-card k:border k:border-line k:bg-surface">
          {TYPE_SCALE.map((item) => (
            <TypeScaleRow key={item.name} item={item} />
          ))}
        </div>
      </Section>

      <Section title="Spacing and control heights" id="spacing-and-control-heights">
        <div className="k:grid k:gap-8 k:lg:grid-cols-2">
          <div>
            <h3 className="k:text-sm k:font-medium">Spacing steps</h3>
            <ul className="k:mt-3 k:grid k:gap-2">
              {SPACING.map((item) => (
                <SpacingRow key={item.step} item={item} />
              ))}
            </ul>
          </div>
          <div>
            <h3 className="k:text-sm k:font-medium">Control heights</h3>
            <ul className="k:mt-3 k:grid k:gap-2">
              {sizeTokens.map((item) => (
                <li key={item.token} className="k:flex k:items-center k:gap-3">
                  <span className="k:w-10 k:font-mono k:text-xs k:text-ink-3">{item.label}</span>
                  <span className={cn('k:w-20 k:rounded-chip k:bg-inset', item.className)} />
                  <span className="k:font-mono k:text-xs k:text-ink-3">
                    {item.px} · {item.token}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="k:mt-6">
          <h3 className="k:text-sm k:font-medium">Radius</h3>
          <ul className="k:mt-3 k:flex k:flex-wrap k:gap-4">
            {radiusTokens.map((item) => (
              <li key={item.token} className="k:flex k:items-center k:gap-2">
                <span className={cn('k:size-10 k:border k:border-line-strong k:bg-inset', item.className)} />
                <span className="k:font-mono k:text-xs k:text-ink-2">{item.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section title="Motion" id="motion">
        <ul className="k:grid k:gap-3">
          {MOTION.map((item) => (
            <li
              key={item.token}
              className="k:flex k:flex-wrap k:items-center k:gap-x-4 k:gap-y-2 k:rounded-card k:border k:border-line k:bg-surface k:px-4 k:py-3"
            >
              <div className="k:w-48 k:shrink-0">
                <p className="k:font-mono k:text-xs k:text-ink-2">{item.token}</p>
                <p className="k:mt-0.5 k:text-xs k:text-ink-3">{item.use}</p>
              </div>
              <span className="k:min-w-0 k:flex-1">
                <span
                  className={cn(
                    'k:block k:h-6 k:w-10 k:rounded-chip k:bg-accent k:transition-transform k:ease-out-strong k:motion-reduce:transition-none k:hover:translate-x-24',
                    item.className,
                  )}
                />
              </span>
              <span className="k:w-14 k:shrink-0 k:font-mono k:text-xs k:text-ink-3">
                {durations[item.token] ?? ''}
              </span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Stacking" id="stacking">
        <div className="k:overflow-x-auto k:rounded-card k:border k:border-line k:bg-surface">
          <table className="k:w-full k:border-collapse k:text-sm">
            <thead>
              <tr className="k:border-b k:border-line k:text-left k:text-xs k:text-ink-3">
                <th scope="col" className="k:px-4 k:py-2.5 k:font-medium">Token</th>
                <th scope="col" className="k:px-4 k:py-2.5 k:font-medium">Value</th>
                <th scope="col" className="k:px-4 k:py-2.5 k:font-medium">Use</th>
              </tr>
            </thead>
            <tbody>
              {Z_INDEX.map((item) => (
                <tr key={item.token} className="k:border-b k:border-line k:last:border-b-0">
                  <td className="k:px-4 k:py-2 k:font-mono k:text-xs k:text-ink">{item.token}</td>
                  <td className="k:px-4 k:py-2 k:font-mono k:text-xs k:text-ink-2">
                    {zIndexes[item.token] ?? ''}
                  </td>
                  <td className="k:px-4 k:py-2 k:text-ink-2">{item.use}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="Focus and keyboard" id="focus-and-keyboard">
        <Panel className="k:flex k:flex-wrap k:items-center k:gap-4">
          <Input
            type="text"
            aria-label="Focus ring demo input"
            placeholder="Tab here to see the focus ring"
            className="k:w-56"
          />
          <Button type="button">Button</Button>
          <a
            href="#content"
            className="k:inline-flex k:min-h-11 k:items-center k:text-sm k:text-accent-ink k:underline k:underline-offset-4"
          >
            Link
          </a>
        </Panel>
      </Section>
    </Page>
  );
}
