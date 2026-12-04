import { X } from 'lucide-react';
import * as React from 'react';
import { cn } from '../../lib/cn';

// 可移除/可点击的标签（chip）。与 Badge 的分工：Badge 只展示，Token 可交互。
//
// 结构：根为 span（带 href 时是 a）；onClick 用「不可见按钮覆盖层」而不是
// 根上的 onClick，这样内部的移除按钮仍是独立的原生按钮，不产生嵌套按钮。
//
// 颜色词汇沿用 Kynthos 的语义色（default/accent/success/warning/danger），
// 不搬 astryx 的 11 个彩色名（与 Card 彩色 variant 的取舍一致，记入 PARITY）。
//
// v1 未做：11 色板、可访问描述之外的 hover 提示、点击与移除的触屏跟手反馈。

type TokenSize = 'sm' | 'md' | 'lg';
type TokenColor = 'default' | 'accent' | 'success' | 'warning' | 'danger';

interface TokenProps extends Omit<React.ComponentProps<'span'>, 'onClick'> {
  /** 根元素引用（span 或 a）。 */
  ref?: React.Ref<HTMLElement>;
  /** 标签文字，也是默认的可访问名。 */
  label: string;
  /** 尺寸档，默认 md。 */
  size?: TokenSize;
  /** 语义色，默认 default。 */
  color?: TokenColor;
  /** 标签前的图标。 */
  icon?: React.ReactNode;
  /** 是否禁用：降低透明度并阻止交互。 */
  isDisabled?: boolean;
  /** 移除回调；提供时渲染一个 X 按钮。 */
  onRemove?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  /** 点击回调；提供时渲染不可见按钮覆盖层。 */
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  /** 链接地址；提供时根元素渲染为 a。 */
  href?: string;
  /** aria-description，补充说明。 */
  description?: string;
  /** 标签后的自定义内容（计数、状态点等）。 */
  endContent?: React.ReactNode;
  /** 只给屏幕阅读器保留标签文字。 */
  isLabelHidden?: boolean;
}

const sizeClasses: Record<TokenSize, string> = {
  sm: 'k:h-control-xs k:gap-1 k:px-1.5 k:text-xs',
  md: 'k:h-control-sm k:gap-1 k:px-2 k:text-xs',
  lg: 'k:h-control-md k:gap-1.5 k:px-2.5 k:text-sm',
};

const colorClasses: Record<TokenColor, string> = {
  default: 'k:bg-inset k:text-ink',
  accent: 'k:bg-accent-tint k:text-accent-ink',
  success: 'k:bg-success-tint k:text-success-ink',
  warning: 'k:bg-warning-tint k:text-warning-ink',
  danger: 'k:bg-danger-tint k:text-danger-ink',
};

function Token({
  label,
  size = 'md',
  color = 'default',
  icon,
  isDisabled = false,
  onRemove,
  onClick,
  href,
  description,
  endContent,
  isLabelHidden = false,
  className,
  ref,
  ...props
}: TokenProps) {
  const interactive = onClick != null || href != null;
  const external = href != null && /^https?:/i.test(href);
  const rootClassName = cn(
    'kynthos-token k:relative k:inline-flex k:max-w-full k:items-center k:rounded-chip k:font-medium',
    sizeClasses[size],
    colorClasses[color],
    // 禁用态统一走 opacity-50（与 Button/Input/Checkbox 等可交互原语一致），
    // 不再用 60 造成两套禁用观感。
    isDisabled && 'k:cursor-not-allowed k:opacity-50',
    interactive && 'k:transition k:duration-base k:hover:brightness-95 k:motion-reduce:transition-none',
    className,
  );
  const rootData = {
    'aria-description': description,
    'aria-disabled': isDisabled || undefined,
    'data-color': color,
    'data-disabled': isDisabled || undefined,
    'data-size': size,
    'data-slot': 'token',
  } as const;
  const content = (
    <>
      <span className="k:relative k:z-10 k:flex k:min-w-0 k:items-center k:gap-1 k:pointer-events-none">
        {icon != null ? (
          <span aria-hidden="true" className="k:flex k:shrink-0 k:items-center">
            {icon}
          </span>
        ) : null}
        <span className={cn('k:min-w-0 k:truncate', isLabelHidden && 'k:sr-only')}>{label}</span>
        {endContent != null ? (
          <span className="k:flex k:shrink-0 k:items-center">{endContent}</span>
        ) : null}
      </span>
      {onRemove != null ? (
        <button
          aria-label={`Remove ${label}`}
          className="k:relative k:z-20 k:-me-1 k:inline-flex k:size-5 k:shrink-0 k:items-center k:justify-center k:rounded-chip k:pointer-events-auto k:hover:bg-hover k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-accent"
          disabled={isDisabled || undefined}
          onClick={onRemove}
          type="button"
        >
          <X aria-hidden="true" className="k:size-3" />
        </button>
      ) : null}
      {onClick != null ? (
        <button
          aria-disabled={isDisabled || undefined}
          aria-label={label}
          className="k:absolute k:inset-0 k:rounded-chip k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent"
          onClick={(event) => {
            if (isDisabled) {
              event.preventDefault();
              return;
            }
            onClick(event);
          }}
          tabIndex={isDisabled ? -1 : undefined}
          type="button"
        />
      ) : null}
    </>
  );

  if (href != null) {
    return (
      <a
        {...props}
        {...rootData}
        className={rootClassName}
        href={isDisabled ? undefined : href}
        ref={ref as React.Ref<HTMLAnchorElement>}
        rel={external ? 'noreferrer noopener' : undefined}
        // 去掉 href 的 <a> 不再是链接；role 与 Tab 停靠点把它保留为可发现的
        // 禁用链接（与 Link 的处理一致）。不要伪造 disabled 属性（<a> 不支持）。
        role={isDisabled ? 'link' : props.role}
        tabIndex={isDisabled ? 0 : props.tabIndex}
        target={external ? '_blank' : undefined}
      >
        {content}
      </a>
    );
  }

  return (
    <span {...props} {...rootData} className={rootClassName} ref={ref as React.Ref<HTMLSpanElement>}>
      {content}
    </span>
  );
}

Token.displayName = 'Token';

export { Token };
export type { TokenColor, TokenProps, TokenSize };
