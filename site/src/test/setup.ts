import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// CLI 测试使用 @vitest-environment node；那里没有 DOM，跳过我下面的补丁。
// 同一份 setup 文件被两种环境共享，所以每个 DOM API 都要先确认存在。
const hasDom = typeof window !== 'undefined' && typeof document !== 'undefined';

if (hasDom) {
  afterEach(() => {
    cleanup();
  });

  // Radix 浮层依赖的浏览器 API，jsdom 没有实现；缺失时测试会直接抛错。
  if (!globalThis.ResizeObserver) {
    globalThis.ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    } as typeof ResizeObserver;
  }
  if (!Element.prototype.scrollIntoView) {
    Element.prototype.scrollIntoView = () => {};
  }
  if (!Element.prototype.hasPointerCapture) {
    Element.prototype.hasPointerCapture = () => false;
  }
  if (!Element.prototype.setPointerCapture) {
    Element.prototype.setPointerCapture = () => {};
  }
  if (!Element.prototype.releasePointerCapture) {
    Element.prototype.releasePointerCapture = () => {};
  }

  // jsdom 没有 canvas 实现；对比度工具与主题编辑器会调用 getContext。
  // 返回 null 让它们走安全回退，同时避免 jsdom 打印 not-implemented 噪声。
  if (typeof HTMLCanvasElement !== 'undefined') {
    HTMLCanvasElement.prototype.getContext = (() =>
      null) as unknown as typeof HTMLCanvasElement.prototype.getContext;
  }

  // jsdom 没有 matchMedia；主题模块在 import 时就会读它。
  if (!window.matchMedia) {
    window.matchMedia = ((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    })) as typeof window.matchMedia;
  }
}
