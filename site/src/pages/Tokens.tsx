import { useEffect, useState } from 'react';
import { Badge } from '@kynthos/ui';
import { CodeSample } from '@/docs/CodeSample';
import { OnThisPage, OnThisPageMobile, type OnThisPageItem } from '@/docs/OnThisPage';
import { Page, PageTitle, Panel, Section } from '@/docs/ui';
import {
  accentTokens,
  contrastPairs,
  inkTokens,
  lineTokens,
  neutralRoleTokens,
  radiusTokens,
  shadowTokens,
  sizeTokens,
  statusTokens,
  surfaceTokens,
  type ContrastPair,
  type TokenSample,
} from '@/docs/token-data';
import { runContrastChecks, type ContrastCheck } from '@/lib/contrast';
import { cn } from '@/lib/cn';
import { useAppearance } from '@/lib/theme';
import { TOKEN_EXAMPLE } from '@/docs/snippets';

const TOC: OnThisPageItem[] = [
  { id: 'surfaces-and-text', label: 'Surfaces and text', level: 1 },
  { id: 'accent-set', label: 'Accent set', level: 1 },
  { id: 'status-sets', label: 'Status sets', level: 1 },
  { id: 'overlays-and-media', label: 'Overlays and media', level: 1 },
  { id: 'contrast-audit', label: 'Contrast audit', level: 1 },
  { id: 'shadows', label: 'Shadows', level: 1 },
  { id: 'radius-and-control-heights', label: 'Radius and control heights', level: 1 },
  { id: 'authoring', label: 'Authoring', level: 1 },
];

function ColorSwatch({ sample }: { sample: TokenSample }) {
  return (
    <li className="k:overflow-hidden k:rounded-card k:border k:border-line k:bg-surface">
      <div className={cn('k:h-14 k:border-b k:border-line k:sm:h-16', sample.className)} />
      <div className="k:px-3 k:py-2 k:sm:py-2.5">
        <p className="k:text-sm k:text-ink">{sample.label}</p>
        <p className="k:mt-0.5 k:font-mono k:text-xs k:text-ink-3">{sample.token}</p>
      </div>
    </li>
  );
}

function InkSwatch({ sample }: { sample: TokenSample }) {
  return (
    <li className="k:rounded-card k:border k:border-line k:bg-surface k:p-3 k:sm:p-4">
      <p className={cn('k:text-xl', sample.className)}>Aa Text sample</p>
      <p className="k:mt-3 k:text-sm k:text-ink">{sample.label}</p>
      <p className="k:mt-0.5 k:font-mono k:text-xs k:text-ink-3">{sample.token}</p>
    </li>
  );
}

function LineSwatch({ sample }: { sample: TokenSample }) {
  return (
    <li className="k:rounded-card k:border k:border-line k:bg-surface k:p-3 k:sm:p-4">
      <div className={cn('k:h-10 k:rounded-chip k:border-2 k:bg-page', sample.className)} />
      <p className="k:mt-3 k:text-sm k:text-ink">{sample.label}</p>
      <p className="k:mt-0.5 k:font-mono k:text-xs k:text-ink-3">{sample.token}</p>
    </li>
  );
}

function ContrastBadge({ check }: { check: ContrastCheck }) {
  const pass = check.ratio >= check.threshold;
  return (
    <span
      data-slot="contrast-badge"
      className={cn(
        'k:inline-flex k:shrink-0 k:items-center k:rounded-full k:px-2 k:py-0.5 k:font-mono k:text-xs k:whitespace-nowrap',
        pass ? 'k:bg-success-tint k:text-success-ink' : 'k:bg-danger-tint k:text-danger-ink',
      )}
    >
      {check.ratio.toFixed(2)}:1 {pass ? 'Pass' : 'Fail'}
    </span>
  );
}

// 手机端把表格换成紧凑的定义列表：每对的前景/背景、比值、通过状态与下限
// 都在同一行里，不需要横向滚动就能看到 Pass/Fail。
function ContrastRow({ check }: { check: ContrastCheck }) {
  return (
    <li data-slot="contrast-card" className="k:px-3 k:py-2">
      <div className="k:flex k:items-center k:justify-between k:gap-3">
        <p className="k:min-w-0 k:text-sm k:font-medium k:text-ink">{check.label}</p>
        <ContrastBadge check={check} />
      </div>
      <div className="k:mt-0.5 k:flex k:items-baseline k:justify-between k:gap-3">
        <p className="k:min-w-0 k:break-words k:font-mono k:text-xs k:text-ink-3">
          {check.fg.replace('--', '')} / {check.bg.replace('--', '')}
        </p>
        <span className="k:shrink-0 k:font-mono k:text-xs k:text-ink-2">
          Floor {check.threshold}:1
        </span>
      </div>
    </li>
  );
}

function ContrastTable({ checks }: { checks: ContrastCheck[] }) {
  return (
    <>
      <ul
        data-slot="contrast-list"
        className="k:divide-y k:divide-line k:overflow-hidden k:rounded-card k:border k:border-line k:bg-surface k:sm:hidden"
      >
        {checks.map((check) => (
          <ContrastRow key={check.label} check={check} />
        ))}
      </ul>
      {/* 桌面保留表格。表格最小宽度 512px，sm 以上容器至少 592px，永远不会
          横向滚动，所以不设 tabIndex，也不声明可滚动区域。 */}
      <div className="k:hidden k:overflow-x-auto k:rounded-card k:border k:border-line k:bg-surface k:sm:block">
        <table className="k:w-full k:min-w-lg k:border-collapse k:text-sm">
          <thead>
            <tr className="k:border-b k:border-line k:text-left k:text-xs k:text-ink-3">
              <th scope="col" className="k:px-4 k:py-2.5 k:font-medium">
                Foreground / background
              </th>
              <th scope="col" className="k:px-4 k:py-2.5 k:font-medium">
                Token
              </th>
              <th scope="col" className="k:px-4 k:py-2.5 k:font-medium">
                Ratio
              </th>
              <th scope="col" className="k:px-4 k:py-2.5 k:font-medium">
                Floor
              </th>
            </tr>
          </thead>
          <tbody>
            {checks.map((check) => (
              <tr key={check.label} className="k:border-b k:border-line k:last:border-b-0">
                <td className="k:px-4 k:py-2 k:text-ink">{check.label}</td>
                <td className="k:px-4 k:py-2 k:font-mono k:text-xs k:text-ink-3">
                  {check.fg.replace('--', '')} / {check.bg.replace('--', '')}
                </td>
                <td className="k:px-4 k:py-2">
                  <ContrastBadge check={check} />
                </td>
                <td className="k:px-4 k:py-2 k:font-mono k:text-xs k:text-ink-2">{check.threshold}:1</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function StatusBlock() {
  return (
    <div className="k:grid k:gap-4 k:lg:grid-cols-3">
      {statusTokens.map((status) => (
        <Panel key={status.name} className="k:flex k:flex-col k:gap-4">
          <div>
            <div className="k:flex k:items-center k:gap-2">
              <span className={cn('k:size-2.5 k:rounded-full', status.fill.className)} />
              <h3 className="k:text-sm k:font-medium">{status.label}</h3>
              <span className="k:font-mono k:text-xs k:text-ink-3">--{status.name}</span>
            </div>
          </div>
          <div className="k:grid k:gap-2">
            <div
              className={cn(
                'k:flex k:h-control-lg k:items-center k:justify-between k:rounded-control k:px-3',
                status.fill.className,
              )}
            >
              <span className={cn('k:text-sm k:font-medium', status.on.className)}>{status.fill.label}</span>
              <span className={cn('k:font-mono k:text-xs', status.on.className)}>{status.on.token}</span>
            </div>
            <div
              className={cn(
                'k:flex k:h-control-lg k:items-center k:justify-between k:rounded-control k:px-3',
                status.tint.className,
              )}
            >
              <span className={cn('k:text-sm k:font-medium', status.ink.className)}>
                {status.tint.label}
              </span>
              <span className={cn('k:font-mono k:text-xs', status.ink.className)}>{status.ink.token}</span>
            </div>
            <div className="k:flex k:items-center k:justify-between k:rounded-control k:border k:border-line k:px-3 k:py-2">
              <span className={cn('k:text-sm', status.ink.className)}>{status.ink.label}</span>
              <span className={cn('k:font-mono k:text-xs', status.ink.className)}>{status.ink.token}</span>
            </div>
          </div>
        </Panel>
      ))}
    </div>
  );
}

function useChecks(pairs: ContrastPair[]): ContrastCheck[] {
  const { resolved, brand } = useAppearance();
  const [checks, setChecks] = useState<ContrastCheck[]>([]);
  useEffect(() => {
    // 等 data-kynthos-theme / data-kynthos-brand 落到 <html> 之后再读计算色。
    const id = requestAnimationFrame(() => setChecks(runContrastChecks(pairs)));
    return () => cancelAnimationFrame(id);
  }, [pairs, resolved, brand]);
  return checks;
}

export function TokensPage() {
  const checks = useChecks(contrastPairs);

  return (
    <Page toc={<OnThisPage items={TOC} />}>
      <OnThisPageMobile items={TOC} />
      <PageTitle>Design tokens</PageTitle>
      <p className="k:mt-3 k:max-w-2xl k:text-base k:leading-relaxed k:text-ink-2">
        Every token role, resolved live for the current brand and theme. Values come from one
        source — <code className="k:font-mono k:text-xs">tokens.css</code> — and each color is a
        single <code className="k:font-mono k:text-xs">light-dark()</code> value.
      </p>

      <Section title="Surfaces and text" id="surfaces-and-text">
        <ul className="k:grid k:grid-cols-2 k:gap-3 k:sm:grid-cols-3">
          {surfaceTokens.map((sample) => (
            <ColorSwatch key={sample.token} sample={sample} />
          ))}
        </ul>
        <ul className="k:mt-3 k:grid k:grid-cols-2 k:gap-3 k:sm:grid-cols-3">
          {inkTokens.map((sample) => (
            <InkSwatch key={sample.token} sample={sample} />
          ))}
        </ul>
        <ul className="k:mt-3 k:grid k:grid-cols-2 k:gap-3 k:sm:grid-cols-3">
          {lineTokens.map((sample) => (
            <LineSwatch key={sample.token} sample={sample} />
          ))}
        </ul>
      </Section>

      <Section title="Accent set" id="accent-set">
        <div className="k:grid k:grid-cols-2 k:gap-3 k:sm:grid-cols-2 k:lg:grid-cols-4">
          {accentTokens.map((sample) => (
            <div key={sample.token} className="k:overflow-hidden k:rounded-card k:border k:border-line k:bg-surface">
              <div
                className={cn(
                  'k:flex k:h-16 k:items-center k:justify-center k:border-b k:border-line k:text-sm k:font-medium k:sm:h-20',
                  sample.token === '--kynthos-accent' || sample.token === '--kynthos-on-accent'
                    ? 'k:bg-accent k:text-on-accent'
                    : sample.className,
                )}
              >
                {sample.label}
              </div>
              <div className="k:px-3 k:py-2">
                <p className="k:font-mono k:text-xs k:text-ink-3">{sample.token}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Status sets" id="status-sets">
        <StatusBlock />
      </Section>

      <Section title="Overlays and media" id="overlays-and-media">
        <ul className="k:grid k:grid-cols-2 k:gap-3 k:sm:grid-cols-2 k:lg:grid-cols-5">
          {neutralRoleTokens.map((sample) => (
            <li key={sample.token} className="k:rounded-card k:border k:border-line k:bg-surface k:p-3 k:sm:p-4">
              <div
                className={cn(
                  'k:flex k:h-12 k:items-center k:justify-center k:rounded-chip k:border k:border-line k:text-xs',
                  sample.className,
                  sample.token === '--kynthos-tooltip-bg' && 'k:text-tooltip-fg',
                  sample.token === '--kynthos-media' && 'k:text-on-media',
                )}
              >
                {sample.token === '--kynthos-tooltip-fg' || sample.token === '--kynthos-on-media' || sample.token === '--kynthos-scrim'
                  ? null
                  : 'Sample'}
              </div>
              <p className="k:mt-2.5 k:text-sm k:text-ink">{sample.label}</p>
              <p className="k:font-mono k:text-xs k:text-ink-3">{sample.token}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Contrast audit" id="contrast-audit">
        <ContrastTable checks={checks} />
        {checks.length === 0 ? (
          <p className="k:mt-3 k:text-sm k:text-ink-3">Reading computed colors…</p>
        ) : null}
        {checks.some((check) => check.ratio < check.threshold) ? (
          <p className="k:mt-3 k:text-sm k:text-danger-ink">
            One or more pairs are below the floor. Fix the tokens.
          </p>
        ) : null}
      </Section>

      <Section title="Shadows" id="shadows">
        <ul className="k:grid k:grid-cols-2 k:gap-4 k:sm:grid-cols-2 k:lg:grid-cols-4">
          {shadowTokens.map((sample) => (
            <li key={sample.token}>
              <div className={cn('k:flex k:h-16 k:items-center k:justify-center k:rounded-card k:bg-surface k:text-xs k:text-ink-2 k:sm:h-20', sample.className)}>
                {sample.label}
              </div>
              <p className="k:mt-2 k:font-mono k:text-xs k:text-ink-3">{sample.token}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Radius and control heights" id="radius-and-control-heights">
        <div className="k:grid k:gap-6 k:lg:grid-cols-2">
          <ul className="k:grid k:gap-3">
            {radiusTokens.map((sample) => (
              <li key={sample.token} className="k:flex k:items-center k:gap-4">
                <div
                  className={cn(
                    'k:h-12 k:w-24 k:shrink-0 k:border k:border-line-strong k:bg-inset',
                    sample.className,
                  )}
                />
                <div>
                  <p className="k:font-mono k:text-xs k:text-ink-2">{sample.token}</p>
                </div>
              </li>
            ))}
          </ul>
          <ul className="k:grid k:gap-2">
            {sizeTokens.map((sample) => (
              <li key={sample.token} className="k:flex k:items-center k:gap-3">
                <span className="k:w-16 k:font-mono k:text-xs k:text-ink-3">{sample.label}</span>
                <span className={cn('k:flex k:items-center k:rounded-chip k:bg-accent-tint k:px-2', sample.className)}>
                  <span className="k:text-xs k:text-accent-ink">{sample.px}</span>
                </span>
                <span className="k:font-mono k:text-xs k:text-ink-3">{sample.token}</span>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section title="Authoring" id="authoring">
        <CodeSample code={TOKEN_EXAMPLE} lang="css" label="tokens.css" />
        <div className="k:mt-4 k:flex k:flex-wrap k:items-center k:gap-2 k:text-xs k:text-ink-3">
          <Badge tone="accent" size="2xs">
            INV1 · tokens are born only in tokens.css
          </Badge>
          <Badge size="2xs">One light-dark value</Badge>
          <Badge size="2xs">Four roles per status</Badge>
        </div>
      </Section>
    </Page>
  );
}
