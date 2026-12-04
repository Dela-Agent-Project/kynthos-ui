import { useSyncExternalStore } from 'react';

/**
 * 订阅一条 CSS media query。用于“不仅改样式，还要改渲染结构”的响应式分支：
 * 双份 demo 用 CSS 隐藏仍然会留下重复的 id 和可访问名，必须按视口只挂载一份。
 */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const media = window.matchMedia(query);
      media.addEventListener('change', onChange);
      return () => media.removeEventListener('change', onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}
