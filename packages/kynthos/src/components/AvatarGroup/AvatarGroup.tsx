import * as React from 'react';
import { cn } from '../../lib/cn';
import { AvatarGroupContext, type AvatarShape, type AvatarSize } from '../Avatar/Avatar';

// 头像组 AvatarGroup：重叠排列的一组头像，可选一个溢出计数（+N）。
// size/shape 由组统一下发给子头像（通过 context），包括组使用默认值时。
//
// 语义：根是 role="group"，可用 label 命名；溢出计数是 role="img" 的 +N，
// 调用方给了 aria-label 时以调用方为准。静态头像堆不进入 Tab 顺序；交互头像
// （href/onClick）各自保留自己的焦点，组内 roving tabindex 未做（记录在 PARITY）。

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

type AvatarGroupProps = {
  /** Avatar 与可选的 AvatarGroupOverflow。 */
  children: React.ReactNode;
  /** 覆盖所有子头像的尺寸，默认 md。 */
  size?: AvatarSize;
  /** 覆盖所有子头像的形状，默认 circle。 */
  shape?: AvatarShape;
  /** 组的可访问名。 */
  label?: string;
  className?: string;
};

function AvatarGroup({ children, size = 'md', shape = 'circle', label, className }: AvatarGroupProps) {
  return (
    <AvatarGroupContext.Provider value={{ size, shape }}>
      <div
        aria-label={label}
        className={cn(
          'kynthos-avatar-group k:flex k:items-center k:-space-x-2 k:*:ring-2 k:*:ring-surface',
          className,
        )}
        data-shape={shape}
        data-size={size}
        data-slot="avatar-group"
        role="group"
      >
        {children}
      </div>
    </AvatarGroupContext.Provider>
  );
}

type AvatarGroupOverflowProps = {
  /** 被折叠的头像数量，用于 +N 与可访问名。 */
  count: number;
  /** 自定义计数内容；缺省显示 +count。 */
  children?: React.ReactNode;
  /** 提供时渲染为可聚焦按钮（例如打开完整成员列表）。 */
  onClick?: () => void;
  /** 可访问名；缺省 "+N more"。 */
  label?: string;
  className?: string;
};

function AvatarGroupOverflow({
  count,
  children,
  onClick,
  label,
  className,
}: AvatarGroupOverflowProps) {
  const group = React.useContext(AvatarGroupContext);
  const resolvedSize: AvatarSize = group?.size ?? 'md';
  const resolvedShape: AvatarShape = group?.shape ?? 'circle';
  const accessibleName = label ?? `+${count} more`;
  // WCAG 2.5.3：可点击时的可见文字是 "+N"，自定义 label 必须把计数带进名字。
  const interactiveName =
    label != null && children == null ? `${label}, +${count}` : accessibleName;

  const classes = cn(
    'kynthos-avatar kynthos-avatar-overflow k:relative k:inline-flex k:shrink-0 k:items-center k:justify-center k:bg-inset k:font-medium k:text-ink-2',
    sizeClasses[resolvedSize],
    resolvedShape === 'circle'
      ? 'k:rounded-full'
      : resolvedShape === 'rounded'
        ? 'k:rounded-card'
        : 'k:rounded-none',
    onClick != null &&
      'k:outline-none k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent',
    className,
  );

  if (onClick != null) {
    return (
      <button
        aria-label={interactiveName}
        className={classes}
        data-shape={resolvedShape}
        data-size={resolvedSize}
        data-slot="avatar-group-overflow"
        type="button"
        onClick={onClick}
      >
        {children ?? `+${count}`}
      </button>
    );
  }

  return (
    <span
      aria-label={accessibleName}
      className={classes}
      data-shape={resolvedShape}
      data-size={resolvedSize}
      data-slot="avatar-group-overflow"
      role="img"
    >
      {children ?? `+${count}`}
    </span>
  );
}

export { AvatarGroup, AvatarGroupOverflow };
export type { AvatarGroupOverflowProps, AvatarGroupProps };
