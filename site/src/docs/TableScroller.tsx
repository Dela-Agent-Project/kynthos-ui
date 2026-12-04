import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

/**
 * 参考表格的横向滚动容器。表格本身按容器宽度排版、文字照常折行；
 * 只有内容真的比容器宽时才把容器放进 Tab 序（axe scrollable-region-focusable），
 * 否则不产生多余的 tab 停靠点，也不占用地标。
 */
export function TableScroller({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [isOverflowing, setIsOverflowing] = useState(false);

  const check = useCallback(() => {
    const element = ref.current;
    if (element == null) return;
    setIsOverflowing(element.scrollWidth > element.clientWidth + 1);
  }, []);

  useEffect(() => {
    check();
  });

  useEffect(() => {
    const element = ref.current;
    if (element == null || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(check);
    observer.observe(element);
    return () => observer.disconnect();
  }, [check]);

  return (
    <div
      ref={ref}
      role={isOverflowing ? 'region' : undefined}
      aria-label={isOverflowing ? label : undefined}
      tabIndex={isOverflowing ? 0 : undefined}
      data-overflowing={isOverflowing || undefined}
      className={cn(
        'k:overflow-x-auto',
        isOverflowing &&
          'k:outline-none k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent',
        className,
      )}
    >
      {children}
    </div>
  );
}
