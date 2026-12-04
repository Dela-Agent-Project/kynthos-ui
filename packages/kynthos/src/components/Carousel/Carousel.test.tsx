import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Carousel } from './Carousel';
import type { CarouselHandle } from './Carousel';

function renderCarousel(ui?: React.ReactElement) {
  return render(
    ui ?? (
      <Carousel label="Featured models">
        <div>One</div>
        <div>Two</div>
        <div>Three</div>
      </Carousel>
    ),
  );
}

function getScroller(): HTMLDivElement {
  return document.querySelector('[data-slot="carousel-scroller"]') as HTMLDivElement;
}

function makeOverflowing(scroller: HTMLElement, scrollWidth = 900, clientWidth = 300) {
  Object.defineProperty(scroller, 'scrollWidth', { configurable: true, value: scrollWidth });
  Object.defineProperty(scroller, 'clientWidth', { configurable: true, value: clientWidth });
  fireEvent.scroll(scroller);
}

describe('Carousel', () => {
  it('根是命名 carousel region，每个子项包一层 slide 语义', () => {
    renderCarousel();

    const region = screen.getByRole('region', { name: 'Featured models' });
    expect(region).toHaveClass('kynthos-carousel');
    expect(region).toHaveAttribute('aria-roledescription', 'carousel');
    expect(region).toHaveAttribute('data-slot', 'carousel');

    const scroller = getScroller();
    expect(scroller).toHaveAttribute('role', 'group');
    expect(scroller).toHaveAttribute('aria-label', 'Featured models');

    const slides = document.querySelectorAll('[data-slot="carousel-slide"]');
    expect(slides).toHaveLength(3);
    expect(slides[0]).toHaveAttribute('aria-roledescription', 'slide');
    expect(slides[0]).toHaveAttribute('aria-label', 'Slide 1 of 3');
    expect(slides[2]).toHaveAttribute('aria-label', 'Slide 3 of 3');
    expect(slides[0]).toHaveAttribute('role', 'group');
  });

  it('slide 保持内容宽度并禁止收缩，溢出交给滚动容器', () => {
    renderCarousel();
    const slide = document.querySelector('[data-slot="carousel-slide"]') as HTMLElement;
    expect(slide).toHaveClass('k:shrink-0');
    expect(slide).not.toHaveClass('k:min-w-0');
    expect(getScroller()).toHaveClass('k:overflow-x-auto');
  });

  it('默认标签是 Carousel；gap 与 hasSnap 落到滚动容器，吸附为强制且每次停一张', () => {
    renderCarousel(
      <Carousel gap={2} hasSnap>
        <div>One</div>
        <div>Two</div>
      </Carousel>,
    );
    expect(screen.getByRole('region', { name: 'Carousel' })).toBeInTheDocument();
    const scroller = getScroller();
    expect(scroller).toHaveClass(
      'k:gap-2',
      'k:snap-x',
      'k:snap-mandatory',
      'k:scroll-smooth',
    );
    const firstSlide = document.querySelectorAll('[data-slot="carousel-slide"]')[0];
    expect(firstSlide).toHaveClass('k:snap-start', 'k:snap-always');
  });

  it('hasSnap 关闭时不做强制吸附', () => {
    renderCarousel();
    const scroller = getScroller();
    expect(scroller).not.toHaveClass('k:snap-x', 'k:snap-mandatory');
    expect(document.querySelector('[data-slot="carousel-slide"]')).not.toHaveClass(
      'k:snap-start',
      'k:snap-always',
    );
  });

  it('不溢出时滚动容器不占 Tab 序，也不显示按钮与渐隐', () => {
    renderCarousel();
    expect(getScroller()).toHaveAttribute('tabindex', '-1');
    expect(screen.queryByRole('button', { name: 'Next slide' })).toBeNull();
    expect(document.querySelector('[data-slot="carousel-fade-start"]')).toBeNull();
    expect(document.querySelector('[data-slot="carousel-fade-end"]')).toBeNull();
  });

  it('溢出时滚动容器进入 Tab 序，边缘按钮 aria-disabled 且 inert，渐隐随位置切换', () => {
    renderCarousel();
    const scroller = getScroller();
    makeOverflowing(scroller);

    expect(scroller).toHaveAttribute('tabindex', '0');
    expect(document.querySelector('[data-slot="carousel-fade-start"]')).toBeNull();
    expect(document.querySelector('[data-slot="carousel-fade-end"]')).not.toBeNull();

    const previous = document.querySelector('[aria-label="Previous slide"]') as HTMLElement;
    const next = document.querySelector('[aria-label="Next slide"]') as HTMLElement;
    const previousWrap = previous.closest('span') as HTMLElement;
    const nextWrap = next.closest('span') as HTMLElement;
    expect(previousWrap).toHaveAttribute('aria-disabled', 'true');
    expect(previousWrap).toHaveAttribute('inert');
    expect(nextWrap).not.toHaveAttribute('aria-disabled');
    expect(nextWrap).not.toHaveAttribute('inert');

    scroller.scrollLeft = 600;
    fireEvent.scroll(scroller);

    expect(document.querySelector('[data-slot="carousel-fade-start"]')).not.toBeNull();
    expect(document.querySelector('[data-slot="carousel-fade-end"]')).toBeNull();
    expect(nextWrap).toHaveAttribute('aria-disabled', 'true');
    expect(nextWrap).toHaveAttribute('inert');
  });

  it('溢出时箭头在轨道上方的独立控制行里，不绝对定位覆盖 slide', () => {
    renderCarousel();
    makeOverflowing(getScroller());

    const controls = document.querySelector('[data-slot="carousel-controls"]');
    expect(controls).not.toBeNull();
    const previous = document.querySelector('[aria-label="Previous slide"]') as HTMLElement;
    const next = document.querySelector('[aria-label="Next slide"]') as HTMLElement;
    expect(controls).toContainElement(previous);
    expect(controls).toContainElement(next);
    expect(getScroller()).not.toContainElement(previous);
    expect(previous.closest('span')).not.toHaveClass('k:absolute');
    expect(next.closest('span')).not.toHaveClass('k:absolute');
  });

  it('hasLoop 时两端按钮保持可用', () => {
    renderCarousel(
      <Carousel hasLoop label="Looping">
        <div>One</div>
        <div>Two</div>
        <div>Three</div>
      </Carousel>,
    );
    const scroller = getScroller();
    makeOverflowing(scroller);

    const previous = document.querySelector('[aria-label="Previous slide"]') as HTMLElement;
    const next = document.querySelector('[aria-label="Next slide"]') as HTMLElement;
    expect(previous.closest('span')).not.toHaveAttribute('aria-disabled');
    expect(previous.closest('span')).not.toHaveAttribute('inert');
    expect(next.closest('span')).not.toHaveAttribute('aria-disabled');
    expect(next.closest('span')).not.toHaveAttribute('inert');

    scroller.scrollLeft = 600;
    fireEvent.scroll(scroller);
    expect(previous.closest('span')).not.toHaveAttribute('aria-disabled');
    expect(next.closest('span')).not.toHaveAttribute('aria-disabled');
  });

  it('点击下一页调用 scrollBy 并报告可滚动方向', async () => {
    const user = userEvent.setup();
    renderCarousel();
    const scroller = getScroller();
    makeOverflowing(scroller);
    const scrollBy = vi.fn();
    scroller.scrollBy = scrollBy;

    await user.click(document.querySelector('[aria-label="Next slide"]') as HTMLElement);
    expect(scrollBy).toHaveBeenCalledTimes(1);
    expect(scrollBy.mock.calls[0]?.[0]).toMatchObject({ left: 270 });
  });

  it('handleRef 提供 scrollNext/scrollPrev/scrollTo 与边界查询', () => {
    const handle = React.createRef<CarouselHandle>();
    renderCarousel(
      <Carousel handleRef={handle} label="Controlled">
        <div>One</div>
        <div>Two</div>
        <div>Three</div>
      </Carousel>,
    );
    const scroller = getScroller();
    expect(handle.current?.canScrollNext()).toBe(false);
    expect(handle.current?.canScrollPrev()).toBe(false);

    makeOverflowing(scroller);
    expect(handle.current?.canScrollNext()).toBe(true);
    expect(handle.current?.canScrollPrev()).toBe(false);

    const scrollTo = vi.fn();
    scroller.scrollTo = scrollTo;
    handle.current?.scrollTo(2);
    expect(scrollTo).toHaveBeenCalledTimes(1);
    expect(scrollTo.mock.calls[0]?.[0]).toMatchObject({ behavior: 'smooth' });
  });

  it('prefers-reduced-motion 时翻页与 scrollTo 直接跳转，不做平滑滚动', async () => {
    const user = userEvent.setup();
    const matchMedia = vi.spyOn(window, 'matchMedia').mockImplementation(
      (query: string) =>
        ({
          matches: query === '(prefers-reduced-motion: reduce)',
          media: query,
          onchange: null,
          addListener: () => {},
          removeListener: () => {},
          addEventListener: () => {},
          removeEventListener: () => {},
          dispatchEvent: () => false,
        }) as MediaQueryList,
    );

    try {
      const handle = React.createRef<CarouselHandle>();
      renderCarousel(
        <Carousel handleRef={handle} hasSnap label="Reduced">
          <div>One</div>
          <div>Two</div>
          <div>Three</div>
        </Carousel>,
      );
      const scroller = getScroller();
      makeOverflowing(scroller);
      const scrollBy = vi.fn();
      const scrollTo = vi.fn();
      scroller.scrollBy = scrollBy;
      scroller.scrollTo = scrollTo;

      await user.click(document.querySelector('[aria-label="Next slide"]') as HTMLElement);
      expect(scrollBy).toHaveBeenCalledTimes(1);
      expect(scrollBy.mock.calls[0]?.[0]).toMatchObject({ behavior: 'auto' });

      handle.current?.scrollTo(2);
      expect(scrollTo).toHaveBeenCalledTimes(1);
      expect(scrollTo.mock.calls[0]?.[0]).toMatchObject({ behavior: 'auto' });

      // CSS 侧的平滑滚动也要一起关掉。
      expect(scroller).toHaveClass('k:motion-reduce:scroll-auto');
    } finally {
      matchMedia.mockRestore();
    }
  });
});
