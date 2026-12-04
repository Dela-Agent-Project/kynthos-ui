import type { LucideIcon } from 'lucide-react';
import * as React from 'react';
import { cn } from '../../lib/cn';

// 图标包装：把 lucide 的组件收进受控 API（尺寸档、语义色、可访问名）。
// 与 astryx 的 Icon 对齐核心面；图标注册表与主题 variant 暂未实现。
export type IconSize = 'xsm' | 'sm' | 'md' | 'lg';
export type IconColor =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'disabled'
  | 'accent'
  | 'info'
  | 'success'
  | 'error'
  | 'warning'
  | 'inherit';

const sizeClasses: Record<IconSize, string> = {
  xsm: 'k:size-3',
  sm: 'k:size-4',
  md: 'k:size-5',
  lg: 'k:size-6',
};

const colorClasses: Record<IconColor, string> = {
  primary: 'k:text-ink',
  secondary: 'k:text-ink-2',
  tertiary: 'k:text-ink-3',
  // 禁用色与 tertiary 同为 ink-3；不再叠 opacity，避免两套禁用观感
  // 并把图标对比度拉到 4.5:1 以下。
  disabled: 'k:text-ink-3',
  accent: 'k:text-accent-ink',
  info: 'k:text-accent-ink',
  success: 'k:text-success-ink',
  error: 'k:text-danger-ink',
  warning: 'k:text-warning-ink',
  inherit: 'k:text-current',
};

interface IconOwnProps {
  icon: LucideIcon;
  size?: IconSize;
  color?: IconColor;
  /** 有 label 时作为 img 暴露；没有时对辅助技术隐藏。 */
  label?: string;
  className?: string;
  style?: React.CSSProperties;
  ref?: React.Ref<SVGSVGElement>;
}

export type IconProps = IconOwnProps &
  Omit<React.ComponentPropsWithoutRef<'svg'>, keyof IconOwnProps>;

export function Icon({
  icon: Glyph,
  size = 'md',
  color = 'inherit',
  label,
  className,
  style,
  ref,
  ...rest
}: IconProps) {
  return (
    <Glyph
      {...rest}
      ref={ref}
      data-slot="icon"
      data-size={size}
      data-color={color}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn('kynthos-icon k:shrink-0', sizeClasses[size], colorClasses[color], className)}
      style={style}
    />
  );
}

Icon.displayName = 'Icon';
