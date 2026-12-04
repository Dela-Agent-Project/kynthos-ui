import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// 自定义的圆角、阴影、缓动、层级与时长 token 要登记进来，否则 twMerge 认不出类别，
// 会把同类的两个类名都留下。新增 token 时同步这里（主控文件）。
// k: 是库的 Tailwind 工具类前缀；twMerge 需要知道它，才会按同类合并。
const twMerge = extendTailwindMerge({
  prefix: 'k',
  extend: {
    theme: {
      radius: ['xs', 'chip', 'control', 'card', 'window', 'full'],
      shadow: [
        'hairline',
        'hairline-strong',
        'focus',
        'invalid',
        'tooltip',
        'inset-highlight',
        'btn',
        'card',
        'raised',
        'overlay',
      ],
      ease: ['standard', 'out-strong'],
    },
    classGroups: {
      // 与 tokens.css 的层级档位一一对应；takeover 已删除，不要再登记。
      z: [{ z: ['base', 'drawer', 'scrim', 'overlay', 'toast'] }],
      duration: [{ duration: ['fast', 'base', 'slow', 'slower'] }],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
