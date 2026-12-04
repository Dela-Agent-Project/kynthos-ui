import { Outline } from '@kynthos/ui';
import { cn } from '@/lib/cn';

export interface OnThisPageItem {
  id: string;
  label: string;
  level: number;
}

/**
 * 页内目录的两个形态。桌面版放进右侧吸顶列（aside），移动版是页面顶部默认
 * 折叠的 details；两者不会同时可见，读屏只会遇到一个 nav。
 * 锚点由 Outline 自己写进 URL（history.replaceState），章节可以直接深链。
 */
export function OnThisPage({
  items,
  className,
}: {
  items: OnThisPageItem[];
  className?: string;
}) {
  if (items.length === 0) return null;

  return (
    <div
      className={cn(
        // 与左侧组件导航同一套吸顶参数；max-h + overflow 让长目录在侧栏内独立滚动。
        'k:hidden k:xl:sticky k:xl:top-24 k:xl:block k:xl:max-h-dvh k:xl:overflow-y-auto k:xl:pb-24',
        className,
      )}
    >
      <p className="k:mb-2 k:px-3 k:text-xs k:font-semibold k:text-ink">On this page</p>
      <Outline items={items} density="compact" offset={96} label="On this page" />
    </div>
  );
}

export function OnThisPageMobile({
  items,
  className,
}: {
  items: OnThisPageItem[];
  className?: string;
}) {
  if (items.length === 0) return null;

  return (
    <details
      className={cn(
        'k:mb-6 k:min-w-0 k:rounded-card k:border k:border-line k:bg-surface k:xl:hidden',
        className,
      )}
    >
      <summary className="k:flex k:min-h-11 k:cursor-pointer k:list-none k:items-center k:px-4 k:text-sm k:font-medium k:text-ink">
        On this page
      </summary>
      <div className="k:min-w-0 k:border-t k:border-line k:px-2 k:py-3">
        <Outline items={items} density="compact" offset={96} label="Page sections" />
      </div>
    </details>
  );
}
