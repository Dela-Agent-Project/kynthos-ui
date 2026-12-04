import { cva, type VariantProps } from 'class-variance-authority';
import type { LucideIcon } from 'lucide-react';
import type * as React from 'react';
import { cn } from '../../lib/cn';

// 两种形态共用圆角、字重与不换行基线：
// - status：弱底 + 文字角色表达状态，圆点只是语义的第二重提示；
// - count：反白胶囊，99 以上折成「99+」，完整含义靠 aria-label 给出。
// 稳定类名与 data-* 反射是主题覆盖钩子（AGENTS.md 第 5 节）。
const badgeVariants = cva(
  'kynthos-badge k:inline-flex k:shrink-0 k:items-center k:whitespace-nowrap k:rounded-full k:font-medium k:leading-none',
  {
    variants: {
      variant: {
        status: 'k:gap-1.5',
        count:
          'k:h-control-2xs k:min-w-control-2xs k:justify-center k:bg-ink k:px-1.5 k:text-xs k:tabular-nums k:text-surface',
      },
      tone: {
        neutral: 'k:bg-inset k:text-ink-2',
        accent: 'k:bg-accent-tint k:text-accent-ink',
        success: 'k:bg-success-tint k:text-success-ink',
        warning: 'k:bg-warning-tint k:text-warning-ink',
        danger: 'k:bg-danger-tint k:text-danger-ink',
      },
      size: {
        '2xs': 'k:h-control-2xs k:px-1.5 k:text-xs',
        xs: 'k:h-control-xs k:px-2 k:text-xs',
      },
    },
    defaultVariants: {
      variant: 'status',
    },
  },
);

type BadgeTone = NonNullable<VariantProps<typeof badgeVariants>['tone']>;
type BadgeSize = NonNullable<VariantProps<typeof badgeVariants>['size']>;

// 圆点用强填充；neutral 没有强填充角色，退到三级文字色，保持可辨识。
const dotTone: Record<BadgeTone, string> = {
  neutral: 'k:bg-ink-3',
  accent: 'k:bg-accent',
  success: 'k:bg-success',
  warning: 'k:bg-warning',
  danger: 'k:bg-danger',
};

type BadgeBaseProps = Omit<React.ComponentProps<'span'>, 'children'>;

interface StatusBadgeProps extends BadgeBaseProps {
  variant?: 'status';
  /** 状态语气。只取弱底与对应文字角色，不使用强填充。 */
  tone?: BadgeTone;
  /** 高度档：2xs = 20px，xs = 24px。 */
  size?: BadgeSize;
  /** 是否显示前置圆点。圆点 aria-hidden，不承担语义。 */
  dot?: boolean;
  /** 可选前置图标（lucide 组件）；装饰性，aria-hidden。 */
  icon?: LucideIcon;
  children: React.ReactNode;
}

interface CountBadgeProps extends BadgeBaseProps {
  variant: 'count';
  /** 计数值；大于 99 时显示「99+」。 */
  count: number;
  /** 完整可访问名，例如「3 条未读通知」。缺省时读屏会只念数字。 */
  label?: string;
}

type BadgeProps = StatusBadgeProps | CountBadgeProps;

function Badge(props: BadgeProps) {
  if (props.variant === 'count') {
    const { variant: _variant, count, label, className, ...rest } = props;
    const display = count > 99 ? '99+' : String(count);

    return (
      <span
        className={cn(badgeVariants({ variant: 'count' }), className)}
        data-slot="badge"
        data-variant="count"
        {...rest}
      >
        {label ? (
          <>
            <span aria-hidden="true">{display}</span>
            <span className="k:sr-only">{label}</span>
          </>
        ) : (
          display
        )}
      </span>
    );
  }

  const {
    variant: _variant,
    tone = 'neutral',
    size = 'xs',
    dot = true,
    icon: Icon,
    children,
    className,
    ...rest
  } = props;

  return (
    <span
      className={cn(badgeVariants({ variant: 'status', tone, size }), className)}
      data-slot="badge"
      data-variant="status"
      data-tone={tone}
      data-size={size}
      data-dot={dot || undefined}
      {...rest}
    >
      {dot ? (
        <span
          className={cn('k:size-1.5 k:shrink-0 k:rounded-full', dotTone[tone])}
          data-slot="badge-dot"
          aria-hidden="true"
        />
      ) : null}
      {Icon ? (
        <Icon
          aria-hidden="true"
          className={size === '2xs' ? 'k:size-3' : 'k:size-3.5'}
          data-slot="badge-icon"
        />
      ) : null}
      {children}
    </span>
  );
}

export { Badge, badgeVariants };
export type { BadgeProps, BadgeSize, BadgeTone };
