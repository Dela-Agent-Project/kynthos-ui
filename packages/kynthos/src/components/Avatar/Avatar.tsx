import { Minus, User } from 'lucide-react';
import * as React from 'react';
import { cn } from '../../lib/cn';
import { Tooltip } from '../Tooltip/Tooltip';

// 头像 Avatar：图片 / 首字母 / 默认人形图标三级回退，可选状态点与链接/按钮语义。
//
// 语义取舍：
// - 非交互头像根节点 role="img" + aria-label（名称或「名称, 状态」）；没有名称
//   时 role="presentation" aria-hidden，不暴露无意义的图片。
// - 有 href 时渲染 <a>，只有 onClick 时渲染 <button type="button">；两者都保留
//   aria-label，不再写 role="img"（否则按钮语义会被覆盖）。
// - role="img" 会剪掉子节点语义，所以 AvatarStatusDot 的 label 由 Avatar 读出并
//   拼进根可访问名。
// - 首字母取首词与末词的首个字符（支持数字与 emoji），统一大写；名称为空时用
//   默认人形图标，不渲染空首字母。
//
// 尺寸全部走 --kynthos-size-avatar-* token（20/24/36/48/60/72/96/144px），
// 组件里不写裸像素；数字尺寸不在公开 API 内。

type AvatarSize = 'xsm' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl';
type AvatarShape = 'circle' | 'rounded' | 'square';
type AvatarStatusVariant = 'success' | 'neutral' | 'error';

const sizeClasses: Record<AvatarSize, string> = {
  xsm: 'k:size-avatar-xsm k:text-2xs',
  sm: 'k:size-avatar-sm k:text-2xs',
  md: 'k:size-avatar-md k:text-xs',
  lg: 'k:size-avatar-lg k:text-sm',
  xl: 'k:size-avatar-xl k:text-lg',
  '2xl': 'k:size-avatar-2xl k:text-xl',
  '3xl': 'k:size-avatar-3xl k:text-2xl',
  '4xl': 'k:size-avatar-4xl k:text-3xl',
};

const shapeClasses: Record<AvatarShape, string> = {
  circle: 'k:rounded-full',
  rounded: 'k:rounded-card',
  square: 'k:rounded-none',
};

const statusDotSize: Record<AvatarSize, string> = {
  xsm: 'k:size-1.5',
  sm: 'k:size-2',
  md: 'k:size-2.5',
  lg: 'k:size-3',
  xl: 'k:size-3',
  '2xl': 'k:size-3.5',
  '3xl': 'k:size-4',
  '4xl': 'k:size-5',
};

// AvatarGroup 通过 context 覆盖子头像的 size/shape（包括组用默认值的情况）。
interface AvatarGroupContextValue {
  size: AvatarSize;
  shape: AvatarShape;
}

const AvatarGroupContext = React.createContext<AvatarGroupContextValue | null>(null);
// Avatar 把当前尺寸对应的 status dot 尺寸类下发给 AvatarStatusDot：
// dot 必须有明确尺寸（早期只有 12×12 包装器，dot 自身 0×0），单独使用时
// 回退到默认档，避免 100% 尺寸在无约束父级里失控。
const AvatarStatusSizeContext = React.createContext<string | null>(null);

type AvatarStatusDotProps = {
  /** 状态语义；不只靠颜色：success 实心、neutral 空心环、error 红点带减号。 */
  variant?: AvatarStatusVariant;
  /** 状态的可访问名；在 Avatar 内会并入头像名。 */
  label?: string;
  /** 替代内置形状的自定义图标。 */
  icon?: React.ReactNode;
  className?: string;
};

function AvatarStatusDot({
  variant = 'success',
  label,
  icon,
  className,
}: AvatarStatusDotProps) {
  const inheritedSize = React.useContext(AvatarStatusSizeContext);
  return (
    <span
      aria-hidden={label == null ? 'true' : undefined}
      aria-label={label}
      className={cn(
        'kynthos-avatar-status-dot k:inline-flex k:items-center k:justify-center k:rounded-full k:ring-2 k:ring-surface',
        inheritedSize ?? 'k:size-2.5',
        variant === 'success' && 'k:bg-success-ink k:text-on-success',
        variant === 'neutral' && 'k:border k:border-ink-3 k:bg-surface k:text-ink-3',
        variant === 'error' && 'k:bg-danger-ink k:text-on-danger',
        className,
      )}
      data-slot="avatar-status-dot"
      data-variant={variant}
      role={label != null ? 'img' : undefined}
    >
      {icon ??
        (variant === 'error' ? (
          <Minus aria-hidden="true" className="k:size-2" strokeWidth={3} />
        ) : null)}
    </span>
  );
}

type AvatarBaseProps = {
  /** 主图地址。 */
  src?: string;
  /** 主图加载失败后的第二张图；再失败才走首字母。 */
  fallbackSrc?: string;
  /** 名称：用于首字母与可访问名。 */
  name?: string;
  /** alt 文本；缺省用 name。 */
  alt?: string;
  /** 尺寸档，默认 md（36px）。 */
  size?: AvatarSize;
  /** 形状：圆形、元素圆角、直角；状态点位置随形状切换。 */
  shape?: AvatarShape;
  /** 状态角标，通常是 <AvatarStatusDot />。 */
  status?: React.ReactNode;
  /** 悬停提示：true 用 name，字符串自定义，false 关闭；没有 name 时不显示。 */
  tooltip?: string | boolean;
  className?: string;
  style?: React.CSSProperties;
};

type AvatarProps = AvatarBaseProps &
  Omit<React.HTMLAttributes<HTMLElement>, 'children' | 'onClick'> & {
    /** 提供时渲染为链接。 */
    href?: string;
    /** 链接目标，默认 _self。 */
    target?: string;
    /** 仅 href 时生效；_blank 自动补 noopener noreferrer。 */
    rel?: string;
    /** 无 href 时渲染为按钮。 */
    onClick?: (event: React.MouseEvent<HTMLElement>) => void;
  };

// 首字母：首词与末词的首个字符，Array.from 保证 emoji 不被截成半个代理对。
function getInitials(name: string | undefined): string | null {
  const trimmed = name?.trim();
  if (trimmed == null || trimmed === '') return null;
  const words = trimmed.split(/\s+/).filter(Boolean);
  const first = Array.from(words[0] ?? '')[0] ?? '';
  const last = words.length > 1 ? (Array.from(words[words.length - 1] ?? '')[0] ?? '') : '';
  const initials = `${first}${last}`.toUpperCase();
  return initials === '' ? null : initials;
}

function getStatusLabel(status: React.ReactNode): string | null {
  if (!React.isValidElement(status)) return null;
  const props = status.props as { label?: string };
  return props.label ?? null;
}

function Avatar({
  src,
  fallbackSrc,
  name,
  alt,
  size,
  shape,
  status,
  tooltip = true,
  href,
  target = '_self',
  rel,
  onClick,
  className,
  style,
  ...props
}: AvatarProps) {
  const group = React.useContext(AvatarGroupContext);
  const resolvedSize = size ?? group?.size ?? 'md';
  const resolvedShape = shape ?? group?.shape ?? 'circle';

  const [sourceIndex, setSourceIndex] = React.useState(0);
  const sources = [src, fallbackSrc].filter((value): value is string => value != null && value !== '');
  const activeSrc = sources[sourceIndex];
  const initials = getInitials(name);
  const statusLabel = getStatusLabel(status);

  const accessibleName = [alt ?? name ?? '', statusLabel ?? ''].filter(Boolean).join(', ');
  const isInteractive = href != null || onClick != null;
  // WCAG 2.5.3：可交互头像的可见文字是首字母，必须出现在可访问名里。
  // 图片态没有可见文字，保持原名；图片失败回退到首字母时名字随之更新。
  const interactiveName =
    activeSrc == null && initials != null
      ? [initials, accessibleName].filter(Boolean).join(', ')
      : accessibleName;

  const rootClasses = cn(
    'kynthos-avatar k:relative k:inline-flex k:shrink-0 k:items-center k:justify-center k:bg-inset k:font-medium k:text-ink-2',
    sizeClasses[resolvedSize],
    shapeClasses[resolvedShape],
    isInteractive &&
      'k:outline-none k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent',
    className,
  );

  const content = (
    <>
      {/* 图片/首字母的圆角裁切放在内层，根节点不再 overflow-hidden，
          否则右下角状态点的 ring 会被裁成半个角标。 */}
      <span
        aria-hidden="true"
        className={cn(
          'k:absolute k:inset-0 k:flex k:items-center k:justify-center k:overflow-hidden',
          shapeClasses[resolvedShape],
        )}
        data-slot="avatar-media"
      >
        {activeSrc != null ? (
          <img
            alt=""
            className="k:size-full k:object-cover"
            data-slot="avatar-image"
            src={activeSrc}
            onError={() => {
              setSourceIndex((index) => index + 1);
            }}
          />
        ) : (
          <span
            aria-hidden="true"
            className="k:flex k:size-full k:items-center k:justify-center k:select-none"
            data-slot="avatar-fallback"
          >
            {initials ?? <User className="k:size-1/2" strokeWidth={1.75} />}
          </span>
        )}
      </span>
      {status != null ? (
        <AvatarStatusSizeContext.Provider value={statusDotSize[resolvedSize]}>
          <span
            className={cn(
              'k:absolute k:bottom-0 k:right-0',
              statusDotSize[resolvedSize],
            )}
            data-slot="avatar-status"
          >
            {status}
          </span>
        </AvatarStatusSizeContext.Provider>
      ) : null}
    </>
  );

  const element = (() => {
    if (href != null) {
      return (
        <a
          aria-label={interactiveName === '' ? undefined : interactiveName}
          className={rootClasses}
          data-shape={resolvedShape}
          data-size={resolvedSize}
          data-slot="avatar"
          href={href}
          rel={target === '_blank' ? ['noopener', 'noreferrer', rel].filter(Boolean).join(' ') : rel}
          style={style}
          target={target}
          onClick={onClick}
          {...props}
        >
          {content}
        </a>
      );
    }
    if (onClick != null) {
      return (
        <button
          aria-label={interactiveName === '' ? undefined : interactiveName}
          className={rootClasses}
          data-shape={resolvedShape}
          data-size={resolvedSize}
          data-slot="avatar"
          style={style}
          type="button"
          onClick={onClick}
          {...props}
        >
          {content}
        </button>
      );
    }
    return (
      <span
        aria-hidden={accessibleName === '' ? 'true' : undefined}
        aria-label={accessibleName === '' ? undefined : accessibleName}
        className={rootClasses}
        data-shape={resolvedShape}
        data-size={resolvedSize}
        data-slot="avatar"
        role={accessibleName === '' ? 'presentation' : 'img'}
        style={style}
        {...props}
      >
        {content}
      </span>
    );
  })();

  const tooltipContent = tooltip === false ? null : typeof tooltip === 'string' ? tooltip : name;
  if (tooltipContent == null || tooltipContent === '') return element;

  return <Tooltip content={tooltipContent}>{element}</Tooltip>;
}

export { Avatar, AvatarGroupContext, AvatarStatusDot };
export type { AvatarGroupContextValue, AvatarProps, AvatarShape, AvatarSize, AvatarStatusDotProps, AvatarStatusVariant };
