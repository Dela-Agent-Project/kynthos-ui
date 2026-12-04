import { Check, Copy, Maximize2, Minimize2, Moon, Sun } from 'lucide-react';
import { useEffect, useId, useState, type ReactNode } from 'react';
import { Button, Spinner, Tab, Tabs } from '@kynthos/ui';
import { highlightCode } from '@/docs/highlight';
import { loadDemoSources } from '@/docs/registry';
import type { DemoEntry } from '@/docs/types';
import { DemoBoundary } from '@/docs/ui';
import { cn } from '@/lib/cn';
import { copyText } from '@/lib/clipboard';
import type { BrandId } from '@/lib/theme';

type View = 'preview' | 'code';

function DemoFrame({
  theme,
  brand,
  label,
  live = false,
  divider = false,
  children,
}: {
  theme: 'light' | 'dark';
  brand: BrandId;
  /** 读屏用：同一 demo 的两帧内容相同，用 “Light/Dark preview” 区分上下文。 */
  label?: string;
  live?: boolean;
  divider?: boolean;
  children: ReactNode;
}) {
  // 局部帧重新声明 token 会覆盖 html 上的品牌；必须同时下发当前品牌，
  // 否则切到 Graphite 时 demo 仍显示 Dela 蓝。
  return (
    <div
      {...(live ? {} : { 'data-kynthos-theme': theme })}
      data-kynthos-brand={brand}
      data-demo-frame
      role={label == null ? undefined : 'group'}
      aria-label={label}
      className={cn(
        // 双列 demo 网格的子项默认 min-width:auto，宽内容会把整帧撑出视口；
        // 约束在帧内，内部组件（Table、CodeBlock 等）自己的滚动容器才会生效。
        // 手机 375px 下边框内的可用宽度只有 341px；p-8 再吃掉 64px 只剩 277px，
        // 表格与日历只能横向滚动。手机改用 p-4、最小高度 160px，lg 恢复原值。
        'kynthos-demo-canvas k:relative k:flex k:min-h-40 k:min-w-0 k:flex-col k:items-center k:justify-center k:overflow-hidden k:bg-surface k:p-4 k:text-ink k:lg:min-h-56 k:lg:p-8',
        divider && 'k:border-t k:border-line k:lg:border-t-0 k:lg:border-l',
      )}
    >
      {live ? null : (
        <span
          className="k:pointer-events-none k:absolute k:top-3 k:right-3 k:text-ink-3"
          aria-hidden="true"
        >
          {theme === 'light' ? (
            <Sun className="k:size-3.5" aria-hidden="true" />
          ) : (
            <Moon className="k:size-3.5" aria-hidden="true" />
          )}
        </span>
      )}
      <DemoBoundary>{children}</DemoBoundary>
    </div>
  );
}

/**
 * 一个示例一张卡：标题与说明在卡外，卡内是 Preview / Code 两个标签页。
 * 代码只包含这个示例自己用到的 import 与模块级声明（构建期按引用闭包拆好），
 * 不再把整个 demo 文件铺出来。
 */
export function ExampleCard({
  demo,
  slug,
  fileName,
  brand,
  resolved,
  desktop,
}: {
  demo: DemoEntry;
  slug: string;
  /** 代码面板顶部显示的来源文件名，例如 Pagination.demo.tsx。 */
  fileName: string;
  brand: BrandId;
  resolved: 'light' | 'dark';
  desktop: boolean;
}) {
  const baseId = useId();
  const [view, setView] = useState<View>('preview');
  const [codeOpened, setCodeOpened] = useState(false);
  const [source, setSource] = useState<string | null>(null);
  const [html, setHtml] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const previewTabId = `${baseId}-preview-tab`;
  const previewPanelId = `${baseId}-preview-panel`;
  const codeTabId = `${baseId}-code-tab`;
  const codePanelId = `${baseId}-code-panel`;

  useEffect(() => {
    if (view === 'code') setCodeOpened(true);
  }, [view]);

  useEffect(() => {
    if (!codeOpened) return;
    let live = true;
    setError(null);
    loadDemoSources(slug)
      .then((sources) => {
        const code = sources[demo.id];
        if (code == null) throw new Error(`No source for demo "${demo.id}".`);
        return highlightCode(code, 'tsx').then((markup) => ({ code, markup }));
      })
      .then(({ code, markup }) => {
        if (!live) return;
        setSource(code);
        setHtml(markup);
      })
      .catch((reason: unknown) => {
        console.error('[kynthos] example code failed to load', reason);
        if (live) setError(reason instanceof Error ? reason.message : String(reason));
      });
    return () => {
      live = false;
    };
  }, [codeOpened, slug, demo.id]);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const Demo = demo.render;

  return (
    <section
      id={demo.id}
      data-demo={demo.id}
      data-demo-open-via={demo.openVia}
      className="k:scroll-mt-24"
    >
      <div className="k:mb-3">
        <h3 className="k:text-lg k:font-semibold k:tracking-tight">{demo.title}</h3>
        {demo.description != null ? (
          <p className="k:mt-1 k:max-w-2xl k:text-sm k:leading-relaxed k:text-ink-2">
            {demo.description}
          </p>
        ) : null}
      </div>

      <div className="k:overflow-hidden k:rounded-card k:border k:border-line k:bg-surface">
        <div className="k:flex k:items-center k:justify-between k:gap-2 k:border-b k:border-line k:px-2 k:py-1.5">
          <Tabs
            value={view}
            onValueChange={(value) => setView(value as View)}
            size="sm"
            aria-label={`${demo.title} view`}
            className="k:w-auto"
          >
            <Tab
              value="preview"
              label="Preview"
              id={previewTabId}
              panelId={previewPanelId}
              className="k:min-h-10 k:lg:min-h-0"
            />
            <Tab
              value="code"
              label="Code"
              id={codeTabId}
              panelId={codePanelId}
              className="k:min-h-10 k:lg:min-h-0"
            />
          </Tabs>

          {view === 'code' ? (
            <div className="k:flex k:items-center k:gap-1">
              <Button
                size="icon-sm"
                variant="ghost"
                className="k:min-h-10 k:min-w-10 k:lg:min-h-0 k:lg:min-w-0"
                aria-label={expanded ? 'Collapse code' : 'Expand code'}
                aria-expanded={expanded}
                disabled={html === null}
                onClick={() => setExpanded((value) => !value)}
              >
                {expanded ? (
                  <Minimize2 className="k:size-3.5" aria-hidden="true" />
                ) : (
                  <Maximize2 className="k:size-3.5" aria-hidden="true" />
                )}
              </Button>
              <Button
                size="icon-sm"
                variant="ghost"
                className="k:min-h-10 k:min-w-10 k:lg:min-h-0 k:lg:min-w-0"
                aria-label="Copy code"
                disabled={source === null}
                onClick={async () => {
                  if (source !== null) setCopied(await copyText(source));
                }}
              >
                {copied ? (
                  <Check className="k:size-3.5" aria-hidden="true" />
                ) : (
                  <Copy className="k:size-3.5" aria-hidden="true" />
                )}
              </Button>
              <span role="status" className="k:sr-only">
                {copied ? 'Copied' : ''}
              </span>
            </div>
          ) : null}
        </div>

        {/* 预览面板保持挂载：切到代码再切回来，demo 的交互状态不丢。 */}
        <div
          role="tabpanel"
          id={previewPanelId}
          aria-labelledby={previewTabId}
          hidden={view !== 'preview'}
        >
          {demo.portal ? (
            <DemoFrame theme="light" brand={brand} label={`${demo.title} preview`} live>
              <Demo />
            </DemoFrame>
          ) : desktop ? (
            <div className="k:grid k:lg:grid-cols-2">
              <DemoFrame theme="light" brand={brand} label={`${demo.title} — light preview`}>
                <Demo />
              </DemoFrame>
              <DemoFrame theme="dark" brand={brand} label={`${demo.title} — dark preview`} divider>
                <Demo />
              </DemoFrame>
            </div>
          ) : (
            <DemoFrame theme={resolved} brand={brand} label={`${demo.title} preview`}>
              <Demo />
            </DemoFrame>
          )}
        </div>

        <div
          role="tabpanel"
          id={codePanelId}
          aria-labelledby={codeTabId}
          hidden={view !== 'code'}
          aria-busy={codeOpened && html === null && error === null ? true : undefined}
          data-slot="demo-source"
          className="k:bg-code"
        >
          {codeOpened ? (
            error !== null ? (
              <p role="alert" className="k:p-4 k:text-sm k:text-danger-ink">
                {error}
              </p>
            ) : html === null ? (
              <div className="k:flex k:min-h-40 k:items-center k:justify-center k:p-8">
                <Spinner label="Loading example code" />
              </div>
            ) : (
              <>
                <p className="k:border-b k:border-line k:px-4 k:py-2 k:font-mono k:text-2xs k:text-ink-3">
                  {fileName}
                </p>
                <div
                  className="kynthos-demo-code k:text-ink"
                  data-expanded={expanded || undefined}
                  dangerouslySetInnerHTML={{ __html: html }}
                />
              </>
            )
          ) : null}
        </div>
      </div>
    </section>
  );
}
