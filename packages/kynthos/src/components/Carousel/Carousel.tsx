import { ChevronLeft, ChevronRight } from 'lucide-react';
import * as React from 'react';
import { cn } from '../../lib/cn';
import { Button } from '../Button/Button';

// 横向轮播：原生横向滚动 + 可选 scroll-snap，不接管浏览器手势。
//
// 键盘与无障碍（对齐 astryx）：
// - 根 role="region" + aria-roledescription="carousel" + aria-label；
// - 滚动容器 role="group" + 同名 label；内容溢出时进入 Tab 序（tabIndex=0），
//   不溢出时 -1，仍可被程序聚焦用于按钮交接；
// - 每个 slide 包 role="group" + aria-roledescription="slide" +
//   aria-label="Slide N of M"；
// - 到达边缘时按钮 aria-disabled 且 inert（不可聚焦、不进无障碍树），
//   若焦点正在按钮上则交给滚动容器；hasLoop 时两端保持可用。
//
// v1 未做（记录在 PARITY）：useSnapPaging 的 iOS 分页手势、拖拽/自动播放、
// 分页圆点、垂直方向、RTL（scrollLeft 语义不同，暂不支持）。

type CarouselGap = 0 | 0.5 | 1 | 1.5 | 2 | 3 | 4;
type CarouselPadding = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

interface CarouselHandle {
  scrollNext: () => void;
  scrollPrev: () => void;
  /** 滚到第 index 个 slide（0 基）。 */
  scrollTo: (index: number) => void;
  canScrollNext: () => boolean;
  canScrollPrev: () => boolean;
}

interface CarouselProps {
  /** 横向滚动项，每一项包一层 slide 语义的 div。 */
  children: React.ReactNode;
  /** 项间距，默认 1。 */
  gap?: CarouselGap;
  /** 溢出时显示前后按钮，默认 true。 */
  hasButtons?: boolean;
  /** 溢出时显示边缘渐隐，默认 true。 */
  hasEdgeFade?: boolean;
  /** 到末尾后下一张回到开头；只在溢出时生效。 */
  hasLoop?: boolean;
  /** 启用原生 CSS scroll-snap，默认 false。 */
  hasSnap?: boolean;
  /** 滚动容器内边距，并同步 scroll-padding 让 snap 对齐。 */
  padding?: CarouselPadding;
  /** 区域名，默认 "Carousel"。 */
  label?: string;
  /** 命令式滚动与边界查询。 */
  handleRef?: React.Ref<CarouselHandle>;
  className?: string;
}

const gapClasses: Record<CarouselGap, string> = {
  0: 'k:gap-0',
  0.5: 'k:gap-0.5',
  1: 'k:gap-1',
  1.5: 'k:gap-1.5',
  2: 'k:gap-2',
  3: 'k:gap-3',
  4: 'k:gap-4',
};

const paddingClasses: Record<CarouselPadding, string> = {
  0: 'k:p-0 k:scroll-p-0',
  1: 'k:p-1 k:scroll-p-1',
  2: 'k:p-2 k:scroll-p-2',
  3: 'k:p-3 k:scroll-p-3',
  4: 'k:p-4 k:scroll-p-4',
  5: 'k:p-5 k:scroll-p-5',
  6: 'k:p-6 k:scroll-p-6',
  7: 'k:p-7 k:scroll-p-7',
  8: 'k:p-8 k:scroll-p-8',
  9: 'k:p-9 k:scroll-p-9',
  10: 'k:p-10 k:scroll-p-10',
};

const fadeStyle = (direction: 'start' | 'end'): React.CSSProperties => ({
  backgroundImage: `linear-gradient(to ${direction === 'start' ? 'right' : 'left'}, var(--kynthos-carousel-fade, var(--kynthos-surface)) 0%, transparent 100%)`,
});

// 系统要求减少动效时，按钮翻页直接跳到目标位置，不做平滑滚动（CSS 侧由
// k:motion-reduce:scroll-auto 兜底）。每次滚动都重新读一次媒体查询，
// 这样用户中途改系统设置也能立即生效。
function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function scrollBehavior(): ScrollBehavior {
  return prefersReducedMotion() ? 'auto' : 'smooth';
}

function Carousel({
  children,
  gap = 1,
  hasButtons = true,
  hasEdgeFade = true,
  hasLoop = false,
  hasSnap = false,
  padding,
  label = 'Carousel',
  handleRef,
  className,
}: CarouselProps) {
  const scrollerRef = React.useRef<HTMLDivElement>(null);
  const slideRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const previousButtonRef = React.useRef<HTMLButtonElement>(null);
  const nextButtonRef = React.useRef<HTMLButtonElement>(null);
  const [metrics, setMetrics] = React.useState({ atEnd: true, atStart: true, overflow: false });

  const slideCount = React.Children.count(children);

  const updateMetrics = React.useCallback(() => {
    const element = scrollerRef.current;
    if (element == null) return;
    const maxScroll = element.scrollWidth - element.clientWidth;
    const next = {
      overflow: maxScroll > 1,
      atStart: element.scrollLeft <= 1,
      atEnd: element.scrollLeft >= maxScroll - 1,
    };
    setMetrics((previous) =>
      previous.overflow === next.overflow && previous.atStart === next.atStart && previous.atEnd === next.atEnd
        ? previous
        : next,
    );
  }, []);

  React.useEffect(() => {
    const element = scrollerRef.current;
    if (element == null || typeof ResizeObserver === 'undefined') return;
    updateMetrics();
    const observer = new ResizeObserver(updateMetrics);
    observer.observe(element);
    slideRefs.current.forEach((slide) => {
      if (slide != null) observer.observe(slide);
    });
    element.addEventListener('scroll', updateMetrics, { passive: true });
    return () => {
      observer.disconnect();
      element.removeEventListener('scroll', updateMetrics);
    };
  }, [slideCount, updateMetrics]);

  // 按钮因到达边缘变为 inert 时，把焦点交给滚动容器，避免焦点掉到 body。
  React.useEffect(() => {
    const active = document.activeElement;
    if (!metrics.overflow) return;
    if (metrics.atEnd && active === nextButtonRef.current) {
      scrollerRef.current?.focus();
    } else if (metrics.atStart && active === previousButtonRef.current) {
      scrollerRef.current?.focus();
    }
  }, [metrics]);

  const scrollByPage = React.useCallback((direction: 1 | -1) => {
    const element = scrollerRef.current;
    if (element == null) return;
    const behavior = scrollBehavior();
    const maxScroll = element.scrollWidth - element.clientWidth;
    if (hasLoop) {
      if (direction === 1 && element.scrollLeft >= maxScroll - 1) {
        element.scrollTo({ behavior, left: 0 });
        return;
      }
      if (direction === -1 && element.scrollLeft <= 1) {
        element.scrollTo({ behavior, left: maxScroll });
        return;
      }
    }
    element.scrollBy({ behavior, left: direction * Math.max(element.clientWidth * 0.9, 1) });
  }, [hasLoop]);

  React.useImperativeHandle(
    handleRef,
    () => ({
      scrollNext: () => scrollByPage(1),
      scrollPrev: () => scrollByPage(-1),
      scrollTo: (index: number) => {
        const slide = slideRefs.current[index];
        const element = scrollerRef.current;
        if (slide == null || element == null) return;
        element.scrollTo({ behavior: scrollBehavior(), left: slide.offsetLeft - element.offsetLeft });
      },
      canScrollNext: () => metrics.overflow && (hasLoop || !metrics.atEnd),
      canScrollPrev: () => metrics.overflow && (hasLoop || !metrics.atStart),
    }),
    [metrics, hasLoop, scrollByPage],
  );

  const isPreviousDisabled = metrics.overflow && !hasLoop && metrics.atStart;
  const isNextDisabled = metrics.overflow && !hasLoop && metrics.atEnd;
  const showButtons = hasButtons && metrics.overflow;

  return (
    <div
      aria-label={label}
      aria-roledescription="carousel"
      className={cn('kynthos-carousel k:relative k:min-w-0', className)}
      data-slot="carousel"
      role="region"
    >
      {/* 卡片轨道与渐隐共用一个相对定位包装：渐隐只盖住轨道边缘，不会盖住
          下方的控制行。 */}
      <div className="kynthos-carousel-viewport k:relative k:min-w-0" data-slot="carousel-viewport">
        <div
          aria-label={label}
          className={cn(
            'kynthos-carousel-scroller k:flex k:min-w-0 k:overflow-x-auto k:overscroll-x-contain',
            gapClasses[gap],
            padding != null && paddingClasses[padding],
            // 强制吸附：每次手势最多停在一张卡片的起点，不漂移到相邻卡片。
            // 系统要求减少动效时同时关掉 CSS 平滑滚动，与 JS 侧的 scrollBehavior 一致。
            hasSnap && 'k:snap-x k:snap-mandatory k:scroll-smooth k:motion-reduce:scroll-auto',
          )}
          data-slot="carousel-scroller"
          ref={scrollerRef}
          role="group"
          tabIndex={metrics.overflow ? 0 : -1}
        >
          {/* slide 必须保持子项自身的宽度并让轨道横向溢出；min-w-0 会把
              flex 子项压到最小内容宽，卡片互相覆盖且无法滚动到完整卡片。 */}
          {React.Children.map(children, (child, index) => (
            <div
              aria-label={`Slide ${index + 1} of ${slideCount}`}
              aria-roledescription="slide"
              className={cn(
                'kynthos-carousel-slide k:shrink-0',
                hasSnap && 'k:snap-start k:snap-always',
              )}
              data-slot="carousel-slide"
              key={index}
              ref={(node) => {
                slideRefs.current[index] = node;
              }}
              role="group"
            >
              {child}
            </div>
          ))}
        </div>

        {hasEdgeFade && metrics.overflow && !metrics.atStart ? (
          <div
            aria-hidden="true"
            className="kynthos-carousel-fade k:pointer-events-none k:absolute k:inset-y-0 k:left-0 k:w-10"
            data-slot="carousel-fade-start"
            style={fadeStyle('start')}
          />
        ) : null}
        {hasEdgeFade && metrics.overflow && !metrics.atEnd ? (
          <div
            aria-hidden="true"
            className="kynthos-carousel-fade k:pointer-events-none k:absolute k:inset-y-0 k:right-0 k:w-10"
            data-slot="carousel-fade-end"
            style={fadeStyle('end')}
          />
        ) : null}
      </div>

      {/* 箭头放在轨道下方的独立控制行：不再绝对定位覆盖 slide 文字；
          按钮出现/消失仍由溢出状态驱动，API 不变。 */}
      {showButtons ? (
        <div
          className="kynthos-carousel-controls k:flex k:items-center k:justify-end k:gap-2 k:pt-2"
          data-slot="carousel-controls"
        >
          <span
            aria-disabled={isPreviousDisabled || undefined}
            inert={isPreviousDisabled || undefined}
          >
            <Button
              aria-disabled={isPreviousDisabled || undefined}
              aria-label="Previous slide"
              className="k:rounded-full"
              onClick={() => scrollByPage(-1)}
              ref={previousButtonRef}
              size="icon-sm"
              variant="outline"
            >
              <ChevronLeft aria-hidden="true" className="k:size-4" />
            </Button>
          </span>
          <span
            aria-disabled={isNextDisabled || undefined}
            inert={isNextDisabled || undefined}
          >
            <Button
              aria-disabled={isNextDisabled || undefined}
              aria-label="Next slide"
              className="k:rounded-full"
              onClick={() => scrollByPage(1)}
              ref={nextButtonRef}
              size="icon-sm"
              variant="outline"
            >
              <ChevronRight aria-hidden="true" className="k:size-4" />
            </Button>
          </span>
        </div>
      ) : null}
    </div>
  );
}

export { Carousel };
export type { CarouselGap, CarouselHandle, CarouselPadding, CarouselProps };
