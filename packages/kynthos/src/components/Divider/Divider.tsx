import * as React from 'react';
import { cn } from '../../lib/cn';

// 分隔线：水平/垂直、subtle/strong 两档、可选标签。
// 与 astryx 对齐除 isFullBleed 外的核心面；full-bleed 需要知道容器内边距，
// 留到后续批次与容器组件一起做。
export type DividerOrientation = 'horizontal' | 'vertical';
export type DividerVariant = 'subtle' | 'strong';

interface DividerOwnProps {
  orientation?: DividerOrientation;
  label?: React.ReactNode;
  variant?: DividerVariant;
  className?: string;
  style?: React.CSSProperties;
  ref?: React.Ref<HTMLDivElement>;
}

export type DividerProps = DividerOwnProps &
  Omit<React.HTMLAttributes<HTMLDivElement>, keyof DividerOwnProps>;

const ruleColor: Record<DividerVariant, string> = {
  subtle: 'k:bg-line',
  strong: 'k:bg-line-strong',
};

export function Divider({
  orientation = 'horizontal',
  label,
  variant = 'subtle',
  className,
  style,
  ref,
  ...rest
}: DividerProps) {
  const horizontal = orientation === 'horizontal';

  if (label == null) {
    return (
      <div
        {...rest}
        ref={ref}
        role="separator"
        aria-orientation={orientation}
        data-slot="divider"
        data-orientation={orientation}
        data-variant={variant}
        className={cn(
          'kynthos-divider',
          horizontal ? 'k:h-px k:w-full' : 'k:w-px k:self-stretch',
          ruleColor[variant],
          className,
        )}
        style={style}
      />
    );
  }

  return (
    <div
      {...rest}
      ref={ref}
      role="separator"
      aria-orientation={orientation}
      data-slot="divider"
      data-orientation={orientation}
      data-variant={variant}
      className={cn(
        // 默认文字色放在根上而不是标签上：调用方用 className 传语义色时，
        // twMerge 会把 k:text-ink-3 合并掉，标签才会真正跟随外层语气。
        'kynthos-divider k:flex k:items-center k:gap-3 k:text-ink-3',
        horizontal ? 'k:w-full' : 'k:h-full k:flex-col',
        className,
      )}
      style={style}
    >
      <span
        aria-hidden="true"
        className={cn(horizontal ? 'k:h-px k:flex-1' : 'k:w-px k:flex-1', ruleColor[variant])}
      />
      <span className="k:text-xs k:whitespace-nowrap">{label}</span>
      <span
        aria-hidden="true"
        className={cn(horizontal ? 'k:h-px k:flex-1' : 'k:w-px k:flex-1', ruleColor[variant])}
      />
    </div>
  );
}

Divider.displayName = 'Divider';
