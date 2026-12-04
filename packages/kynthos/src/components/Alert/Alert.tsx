import { cva, type VariantProps } from 'class-variance-authority';
import type * as React from 'react';
import { cn } from '../../lib/cn';

// 语气只取现有弱底与对应文字角色，不引入强填充：强填充会把整块提示
// 压成主色按钮，弱底更适合常驻在正文流里。
// 稳定类名与 data-* 反射是主题覆盖钩子（AGENTS.md 第 5 节）。
const alertVariants = cva(
  'kynthos-alert k:flex k:items-start k:gap-2 k:rounded-card k:border k:border-line k:px-3 k:py-2.5 k:text-sm',
  {
    variants: {
      tone: {
        neutral: 'k:bg-inset k:text-ink-2',
        info: 'k:bg-accent-tint k:text-accent-ink',
        success: 'k:bg-success-tint k:text-success-ink',
        warning: 'k:bg-warning-tint k:text-warning-ink',
        danger: 'k:bg-danger-tint k:text-danger-ink',
      },
    },
    defaultVariants: {
      tone: 'neutral',
    },
  },
);

type AlertTone = NonNullable<VariantProps<typeof alertVariants>['tone']>;

// 原生 HTML 也有 title 属性（悬停提示）；这里用同名 prop 承载可见标题，
// 因此从 div 属性里去掉它，避免一个名字两种含义。
type AlertBaseProps = Omit<React.ComponentProps<'div'>, 'title'>;

interface AlertProps extends AlertBaseProps {
  /** 语气：决定弱底与文字角色；danger 默认升级为 role="alert"。 */
  tone?: AlertTone;
  /** 可见标题，渲染在正文顶部；单行提示可以省略。 */
  title?: React.ReactNode;
  /** 前置装饰图标，由调用方提供；组件包在 aria-hidden 里，不承担语义。 */
  icon?: React.ReactNode;
  /** 行末操作区，通常放 Button；保持自身宽度，不挤压正文。 */
  action?: React.ReactNode;
  /** 正文内容；长 token 会换行，不撑出横向滚动。 */
  children?: React.ReactNode;
}

function Alert({
  tone = 'neutral',
  title,
  icon,
  action,
  children,
  className,
  role,
  ...rest
}: AlertProps) {
  // danger 是需要立刻打断用户的消息：默认用 role="alert"（assertive），
  // 其余语气保持礼貌播报的 role="status"；显式传入的 role 始终优先。
  const resolvedRole = role ?? (tone === 'danger' ? 'alert' : 'status');

  return (
    <div
      role={resolvedRole}
      className={cn(alertVariants({ tone }), className)}
      data-slot="alert"
      data-tone={tone}
      {...rest}
    >
      {icon != null ? (
        <span
          className="k:mt-0.5 k:inline-flex k:shrink-0"
          data-slot="alert-icon"
          aria-hidden="true"
        >
          {icon}
        </span>
      ) : null}
      {/* 正文始终是 flex-1：即使只有 action，也会把操作区推到行末。 */}
      <div
        className="k:flex k:min-w-0 k:flex-1 k:flex-col k:gap-1 k:wrap-anywhere"
        data-slot="alert-content"
      >
        {title != null ? (
          <div className="k:font-medium k:text-ink" data-slot="alert-title">
            {title}
          </div>
        ) : null}
        {children != null ? <div data-slot="alert-body">{children}</div> : null}
      </div>
      {action != null ? (
        <span className="k:shrink-0" data-slot="alert-action">
          {action}
        </span>
      ) : null}
    </div>
  );
}

export { Alert, alertVariants };
export type { AlertProps, AlertTone };
