import * as React from 'react';
import { cn } from '../../lib/cn';

// 页内目录（Outline）：当前文档的标题锚点列表 + 滑动指示器 + 滚动监听。
//
// 行为：
// - activeId 受控时不做滚动监听；非受控时监听滚动位置，把「最后一个越过
//   激活线的标题」标为当前项，接近文档底部时回退到最后一项；
// - 点击锚点在阻止默认跳转后平滑滚动到目标，并用 replaceState 更新 hash；
// - 程序化滚动期间暂停监听，避免指示器追着滚动跑；
// - 指示器用绝对定位的 2px accent 条，active 变化时用 transform/height 过渡，
//   prefers-reduced-motion 下关闭过渡。
//
// v1 未做（记入 PARITY）：parseOutlineFromMarkdown / useOutlineFromDOM 两个
// 解析/hook 子路径、键盘方向键在目录内移动、多层折叠与 RTL 指示器镜像。

interface OutlineItem {
  /** 与目标标题元素 id 一致。 */
  id: string;
  /** 显示的标题文字。 */
  label: string;
  /** 标题层级 1–6，控制缩进。 */
  level: number;
}

interface OutlineProps extends Omit<React.ComponentProps<'nav'>, 'children'> {
  /** 有序标题项。 */
  items: OutlineItem[];
  /** 受控的当前项；提供后关闭内置滚动监听。 */
  activeId?: string;
  /** 当前项变化（滚动监听或点击）时回调。 */
  onActiveIdChange?: (id: string) => void;
  /** nav 的可访问名，默认 "Table of contents"；调用方 aria-label 优先。 */
  label?: string;
  /** 密度档，默认 default。 */
  density?: 'default' | 'compact';
  /** 固定头部高度（像素），滚动落点与激活线都会让开这段距离。 */
  offset?: number;
  /** 开始导航（点击）时回调，可用于目标标题的到达动效。 */
  onNavigateStart?: (id: string) => void;
  /** 导航滚动结束后回调。 */
  onNavigateEnd?: (id: string) => void;
}

const densityClasses: Record<'default' | 'compact', string> = {
  default: 'k:py-1.5 k:text-sm',
  compact: 'k:py-1 k:text-xs',
};

const levelClasses: Record<number, string> = {
  1: 'k:ps-3',
  2: 'k:ps-5',
  3: 'k:ps-7',
  4: 'k:ps-8',
  5: 'k:ps-9',
  6: 'k:ps-10',
};

function clampLevel(level: number): number {
  return Math.min(6, Math.max(1, Math.trunc(level) || 1));
}

function Outline({
  items,
  activeId,
  onActiveIdChange,
  label = 'Table of contents',
  density = 'default',
  offset = 0,
  onNavigateStart,
  onNavigateEnd,
  className,
  'aria-label': ariaLabel,
  ...props
}: OutlineProps) {
  const rootRef = React.useRef<HTMLElement>(null);
  const listRef = React.useRef<HTMLUListElement>(null);
  const [internalActive, setInternalActive] = React.useState<string | undefined>(items[0]?.id);
  const isControlled = activeId !== undefined;
  const resolvedActive = isControlled ? activeId : internalActive;
  const [indicator, setIndicator] = React.useState<{ height: number; top: number }>({ height: 0, top: 0 });
  const suppressUntil = React.useRef(0);
  const navigateTimeout = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeRef = React.useRef<string | undefined>(resolvedActive);

  React.useEffect(() => {
    activeRef.current = resolvedActive;
  }, [resolvedActive]);

  // 指示器位置：在布局阶段读取当前项的几何，避免先画错再跳。
  React.useLayoutEffect(() => {
    const list = listRef.current;
    if (list == null) return;
    const update = () => {
      const active = list.querySelector<HTMLElement>('[data-active="true"]');
      setIndicator(
        active == null
          ? { height: 0, top: 0 }
          : { height: active.offsetHeight, top: active.offsetTop },
      );
    };
    update();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(update);
    observer.observe(list);
    return () => observer.disconnect();
  }, [resolvedActive, items, density]);

  // 非受控滚动监听：取最后一个越过激活线的标题；接近底部时用最后一项。
  React.useEffect(() => {
    if (isControlled) return;
    if (typeof window === 'undefined') return;
    let frame = 0;
    const read = () => {
      frame = 0;
      if (Date.now() < suppressUntil.current) return;
      const rootTop = rootRef.current?.getBoundingClientRect().top ?? 0;
      const activationLine = rootTop + offset;
      let next: string | undefined;
      for (const item of items) {
        const target = document.getElementById(item.id);
        if (target == null) continue;
        const margin = Number.parseFloat(window.getComputedStyle(target).scrollMarginTop) || 0;
        if (target.getBoundingClientRect().top - margin <= activationLine) next = item.id;
      }
      const nearBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      if (nearBottom && items.length > 0) next = items.at(-1)?.id;
      if (next !== undefined && activeRef.current !== next) {
        activeRef.current = next;
        setInternalActive(next);
        onActiveIdChange?.(next);
      }
    };
    const onScroll = () => {
      if (frame !== 0) return;
      frame = requestAnimationFrame(read);
    };
    read();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      if (frame !== 0) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [isControlled, items, offset, onActiveIdChange]);

  React.useEffect(
    () => () => {
      if (navigateTimeout.current != null) clearTimeout(navigateTimeout.current);
    },
    [],
  );

  const select = (id: string) => {
    activeRef.current = id;
    if (!isControlled) setInternalActive(id);
    onActiveIdChange?.(id);
  };

  const navigate = (event: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    const target = document.getElementById(id);
    if (target == null) return;
    event.preventDefault();
    select(id);
    onNavigateStart?.(id);
    suppressUntil.current = Date.now() + 1000;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
    target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', `#${id}`);
    }
    if (navigateTimeout.current != null) clearTimeout(navigateTimeout.current);
    navigateTimeout.current = setTimeout(() => onNavigateEnd?.(id), 400);
  };

  return (
    <nav
      aria-label={ariaLabel ?? label}
      className={cn('kynthos-outline k:relative', className)}
      data-density={density}
      data-slot="outline"
      ref={rootRef}
      {...props}
    >
      <span
        aria-hidden="true"
        className="k:absolute k:inset-y-0 k:start-0 k:w-px k:bg-line"
        data-slot="outline-track"
      />
      <span
        aria-hidden="true"
        className="k:absolute k:start-0 k:w-0.5 k:rounded-full k:bg-accent k:transition-all k:duration-base k:ease-out-strong k:motion-reduce:transition-none"
        data-slot="outline-indicator"
        style={{ height: indicator.height, top: indicator.top }}
      />
      <ul className="k:m-0 k:list-none k:p-0" data-slot="outline-list" ref={listRef}>
        {items.map((item) => {
          const level = clampLevel(item.level);
          const active = item.id === resolvedActive;
          return (
            <li
              className="k:m-0 k:p-0"
              data-active={active || undefined}
              data-level={level}
              data-slot="outline-item"
              key={item.id}
            >
              <a
                aria-current={active ? 'location' : undefined}
                className={cn(
                  'k:flex k:min-h-control-xs k:items-center k:rounded-chip k:pe-2 k:transition-colors k:duration-base k:motion-reduce:transition-none',
                  levelClasses[level],
                  densityClasses[density],
                  active
                    ? 'k:font-medium k:text-accent-ink'
                    : 'k:text-ink-2 k:hover:text-ink',
                )}
                data-slot="outline-link"
                href={`#${item.id}`}
                onClick={(event) => navigate(event, item.id)}
              >
                {item.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

Outline.displayName = 'Outline';

export { Outline };
export type { OutlineItem, OutlineProps };
