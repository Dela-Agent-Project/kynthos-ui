import * as React from 'react';
import { cn } from '../../lib/cn';

// 链接：视觉变体、外链提示、禁用态与多态 as。
// LinkProvider 让应用把路由 Link 注入到所有消费链接的组件，避免包依赖具体路由。
export type LinkType =
  | 'body'
  | 'large'
  | 'label'
  | 'supporting'
  | 'code'
  | 'display-1'
  | 'display-2'
  | 'display-3'
  | 'inherit';

export type LinkColor = 'primary' | 'secondary' | 'disabled' | 'placeholder' | 'accent' | 'inherit';
export type LinkDisplay = 'inline' | 'block';
export type LinkSize = '4xs' | '3xs' | '2xs' | 'xsm' | 'sm' | 'base' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl';
export type LinkWeight = 'normal' | 'medium' | 'semibold' | 'bold';

const typeClasses: Record<LinkType, string> = {
  body: 'k:text-base k:leading-6',
  large: 'k:text-lg k:leading-7',
  label: 'k:text-sm k:font-medium k:leading-5',
  supporting: 'k:text-sm k:leading-5',
  code: 'k:font-mono k:text-sm',
  'display-1': 'k:text-5xl k:font-semibold k:leading-tight k:tracking-tight',
  'display-2': 'k:text-4xl k:font-semibold k:leading-tight k:tracking-tight',
  'display-3': 'k:text-3xl k:font-semibold k:leading-tight k:tracking-tight',
  inherit: '',
};

const sizeClasses: Record<LinkSize, string> = {
  '4xs': 'k:text-4xs',
  '3xs': 'k:text-3xs',
  '2xs': 'k:text-2xs',
  xsm: 'k:text-xs',
  sm: 'k:text-sm',
  base: 'k:text-base',
  lg: 'k:text-lg',
  xl: 'k:text-xl',
  '2xl': 'k:text-2xl',
  '3xl': 'k:text-3xl',
  '4xl': 'k:text-4xl',
};

const weightClasses: Record<LinkWeight, string> = {
  normal: 'k:font-normal',
  medium: 'k:font-medium',
  semibold: 'k:font-semibold',
  bold: 'k:font-bold',
};

const colorClasses: Record<LinkColor, string> = {
  primary: 'k:text-ink',
  secondary: 'k:text-ink-2',
  disabled: 'k:text-ink-3',
  placeholder: 'k:text-ink-3',
  accent: 'k:text-accent-ink k:hover:text-ink',
  inherit: 'k:text-current',
};

export interface LinkComponentProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href?: string;
}

export type LinkComponent = React.ElementType<LinkComponentProps>;

interface LinkContextValue {
  component: LinkComponent;
}

const LinkContext = React.createContext<LinkContextValue>({ component: 'a' });

export interface LinkProviderProps {
  /** 路由 Link 的实现；它应把 href 渲染成客户端导航。 */
  component: LinkComponent;
  children: React.ReactNode;
}

export function LinkProvider({ component, children }: LinkProviderProps) {
  const value = React.useMemo(() => ({ component }), [component]);
  return <LinkContext.Provider value={value}>{children}</LinkContext.Provider>;
}

LinkProvider.displayName = 'LinkProvider';

interface LinkOwnProps {
  type?: LinkType;
  size?: LinkSize;
  weight?: LinkWeight;
  color?: LinkColor;
  display?: LinkDisplay;
  hasUnderline?: boolean;
  isExternalLink?: boolean;
  /** 外链图标/新窗口提示的读屏文案。 */
  newTabLabel?: string;
  isDisabled?: boolean;
  as?: LinkComponent;
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  ref?: React.Ref<HTMLAnchorElement>;
}

export type LinkProps = LinkOwnProps &
  Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, keyof LinkOwnProps>;

export function Link({
  type = 'body',
  size,
  weight,
  color = 'accent',
  display = 'inline',
  hasUnderline = false,
  isExternalLink = false,
  newTabLabel = '(opens in new tab)',
  isDisabled = false,
  as,
  children,
  className,
  style,
  ref,
  onClick,
  target,
  rel,
  role,
  href,
  ...rest
}: LinkProps) {
  const context = React.useContext(LinkContext);
  const Component = as ?? context.component;

  const externalProps =
    isExternalLink && !isDisabled
      ? { target: target ?? '_blank', rel: rel ?? 'noreferrer noopener' }
      : { target, rel };

  return (
    <Component
      {...rest}
      {...externalProps}
      {...(isDisabled ? {} : { href })}
      ref={ref}
      aria-disabled={isDisabled || undefined}
      // 去掉 href 的 <a> 不再是链接，role 与 Tab 停靠点把它保留为可发现的
      // 禁用链接；不要伪造 disabled 属性（<a> 不支持它）。
      role={isDisabled ? 'link' : role}
      tabIndex={isDisabled ? 0 : rest.tabIndex}
      onClick={isDisabled ? undefined : onClick}
      data-slot="link"
      data-type={type}
      data-color={color}
      data-display={display}
      className={cn(
        'kynthos-link k:rounded-xs k:outline-none k:underline-offset-4',
        'k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent',
        typeClasses[type],
        size != null ? sizeClasses[size] : null,
        weight != null ? weightClasses[weight] : null,
        colorClasses[color],
        display === 'block' ? 'k:block' : 'k:inline',
        hasUnderline
          ? 'k:underline'
          : isDisabled
            ? null
            : 'k:hover:underline',
        isDisabled ? 'k:cursor-not-allowed k:text-ink-3' : null,
        className,
      )}
      style={style}
    >
      {children}
      {isExternalLink ? <span className="k:sr-only"> {newTabLabel}</span> : null}
    </Component>
  );
}

Link.displayName = 'Link';
