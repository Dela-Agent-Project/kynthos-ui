import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Button } from '@kynthos/ui';
import { cn } from '@/lib/cn';

/**
 * 文档站通用版式。页面只组合这些块，不各写一套间距。
 * 传入 toc 时内容列与右侧「On this page」并排（xl 起），窄屏目录收进 toc 组件自己。
 */
export function Page({
  children,
  className,
  toc,
}: {
  children: ReactNode;
  className?: string;
  toc?: ReactNode;
}) {
  return (
    <div className={cn('k:mx-auto k:w-full k:max-w-7xl k:px-4 k:py-10 k:sm:px-6 k:sm:py-12', className)}>
      {toc == null ? (
        children
      ) : (
        <div className="k:flex k:flex-col k:gap-10 k:xl:flex-row k:xl:gap-12">
          <div className="k:min-w-0 k:flex-1">{children}</div>
          <aside className="k:min-w-0 k:xl:w-56 k:xl:shrink-0">{toc}</aside>
        </div>
      )}
    </div>
  );
}

/** 页面标题：无衬线、大字重、负字距，与参考站一致。 */
export function PageTitle({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <h1 id={id} className="k:text-5xl k:font-semibold k:leading-tight k:tracking-tight">
      {children}
    </h1>
  );
}

export function Section({
  title,
  children,
  id,
  className,
}: {
  title: string;
  children: ReactNode;
  id?: string;
  className?: string;
}) {
  return (
    <section id={id} className={cn('k:mt-14 k:scroll-mt-24', className)}>
      <div className="k:border-b k:border-line k:pb-3">
        <h2 className="k:text-2xl k:font-semibold k:leading-8 k:tracking-tight">{title}</h2>
      </div>
      <div className="k:mt-6">{children}</div>
    </section>
  );
}

export function Panel({
  children,
  className,
  as: Tag = 'div',
}: {
  children: ReactNode;
  className?: string;
  as?: 'div' | 'article' | 'li';
}) {
  return (
    <Tag className={cn('k:rounded-card k:border k:border-line k:bg-surface k:p-4 k:sm:p-5', className)}>
      {children}
    </Tag>
  );
}

export function Mono({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <code className={cn('k:font-mono k:text-xs k:text-ink-2', className)}>{children}</code>
  );
}

/**
 * 按需加载的 chunk 失败（网络抖动、站点已更新而页面还开着旧版本）时不能让整页变白。
 * 错误边界必须是 class 组件（React 限制）；用 key 换路由时重置。
 */
export class SectionErrorBoundary extends Component<
  { label: string; children: ReactNode },
  { failed: boolean }
> {
  state: { failed: boolean } = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[kynthos] section failed to load', error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="k:mx-auto k:my-10 k:max-w-xl k:rounded-card k:border k:border-line k:bg-surface k:p-6">
        <p className="k:text-base k:font-medium k:text-ink">Couldn’t load {this.props.label}.</p>
        <p className="k:mt-2 k:text-sm k:leading-relaxed k:text-ink-2">
          The site was probably updated while this page was open. Reloading picks up the new
          version.
        </p>
        <Button
          className="k:mt-4"
          size="sm"
          variant="outline"
          onClick={() => window.location.reload()}
        >
          Reload page
        </Button>
      </div>
    );
  }
}

/** 一个 demo 出错不应带走整页文档。错误边界必须是 class 组件（React 限制）。 */
export class DemoBoundary extends Component<{ children: ReactNode }, { error: string | null }> {
  state: { error: string | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error: error.message };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[kynthos] demo failed to render', error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="k:rounded-card k:border k:border-danger k:bg-danger-tint k:p-4 k:text-sm k:text-danger-ink">
          Demo failed to render: {this.state.error}
        </div>
      );
    }
    return this.props.children;
  }
}
