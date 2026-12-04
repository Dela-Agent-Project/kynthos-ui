import * as React from 'react';
import { cn } from '../../lib/cn';

// 视觉隐藏、但对辅助技术可见。用于纯图标控件的可访问名与 aria-live 区域。
// 没有视觉 props，这是它的全部职责。
interface VisuallyHiddenOwnProps {
  as?: React.ElementType;
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  ref?: React.Ref<HTMLElement>;
}

export type VisuallyHiddenProps = VisuallyHiddenOwnProps &
  Omit<React.HTMLAttributes<HTMLElement>, keyof VisuallyHiddenOwnProps>;

export function VisuallyHidden({
  as,
  children,
  className,
  style,
  ref,
  ...rest
}: VisuallyHiddenProps) {
  return React.createElement(
    as ?? 'span',
    {
      ...rest,
      ref,
      'data-slot': 'visually-hidden',
      className: cn('kynthos-visually-hidden k:sr-only', className),
      style,
    },
    children,
  );
}

VisuallyHidden.displayName = 'VisuallyHidden';
