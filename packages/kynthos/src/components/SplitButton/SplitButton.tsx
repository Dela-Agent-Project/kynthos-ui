import { ChevronDown } from 'lucide-react';
import type * as React from 'react';
import { cn } from '../../lib/cn';
import { Button, type ButtonProps } from '../Button/Button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '../DropdownMenu/DropdownMenu';

// 组合型组件（AGENTS.md 第 2 节已登记）：主操作是 Button，菜单是 DropdownMenu。
// 两个半边共享同一个 variant/size，因此填充、边框、文字与高度天然一致；
// 根元素只负责外轮廓（shadow-btn）与整体按压反馈，避免两个半边各自缩放
// 导致接缝错位。
//
// 分隔线：填充变体用 --on-<填充>（token 层保证 ≥4.5:1 的反差内容色），
// 表面变体用 --line-control（控件边界档，对相邻面 ≥3:1）。不使用裸色值。
//
// data-slot 说明：Button 自身固定写 data-slot="button"，无法被调用方覆盖。
// 为了保留 split-button-action / split-button-menu 这两个结构标记，真实按钮
// 外面套一层 display: contents 的定位壳；壳不产生盒子，不影响布局、焦点与
// 点击。主题要改按钮本身时用 kynthos-split-button-action / -menu 类。
type SplitButtonVariant = Exclude<NonNullable<ButtonProps['variant']>, 'link'>;
type SplitButtonSize = Exclude<NonNullable<ButtonProps['size']>, `icon-${string}`>;
type SplitButtonMenuSize = Extract<NonNullable<ButtonProps['size']>, `icon-${string}`>;

// 菜单触发器用与主按钮同档的方形 icon 尺寸，保证两边高度完全一致。
const menuSizeBySize = {
  '2xs': 'icon-2xs',
  xs: 'icon-xs',
  sm: 'icon-sm',
  md: 'icon-md',
  lg: 'icon-lg',
  xl: 'icon-xl',
} satisfies Record<SplitButtonSize, SplitButtonMenuSize>;

const dividerClassByVariant = {
  primary: 'k:border-on-accent',
  // secondary 的按钮底是 --fill；line-control 在 graphite 亮色下只有
  // 2.92:1，低于 3:1（dela 3.00:1、delight 3.13:1 也只是擦线）。ink-3
  // 对 fill 有 4.33:1 以上，同时仍比正文轻，不会把按钮切成两块。
  secondary: 'k:border-ink-3',
  outline: 'k:border-line-control',
  ghost: 'k:border-line-control',
  danger: 'k:border-on-danger',
} satisfies Record<SplitButtonVariant, string>;

type SplitButtonProps = Omit<React.ComponentProps<'div'>, 'children'> & {
  /** 主按钮的可见文字。 */
  label: string;
  /** 主按钮点击；只对主操作生效，打开菜单不会调用它。 */
  onAction: () => void;
  /** 菜单触发器的可访问名（纯图标按钮，必填）。 */
  menuLabel: string;
  /** 菜单项，通常是 DropdownMenuItem。 */
  children: React.ReactNode;
  /** 视觉变体，词汇与 Button 一致；link 不适用于组合按钮。 */
  variant?: SplitButtonVariant;
  /** 尺寸档，词汇与 Button 一致；默认 md。 */
  size?: SplitButtonSize;
  /** 只禁用主操作；菜单仍可打开。整个控件不可用时同时传 menuDisabled。 */
  disabled?: boolean;
  /** 只禁用菜单触发器；主操作仍可点击。 */
  menuDisabled?: boolean;
  /** 菜单触发器被禁用的原因，交给 Button 的 disabledMessage。 */
  menuDisabledMessage?: string;
};

function SplitButton({
  label,
  onAction,
  menuLabel,
  children,
  variant = 'primary',
  size = 'md',
  disabled = false,
  menuDisabled = false,
  menuDisabledMessage,
  className,
  ...props
}: SplitButtonProps) {
  // outline 的 Button 自带 shadow-btn；根元素已经画了同一枚外轮廓，
  // 内层必须去掉，否则圆角与描边会叠成双层。填充变体的 inset 高光保留。
  const segmentShadow = variant === 'outline' ? 'k:shadow-none' : undefined;

  return (
    <div
      {...props}
      data-slot="split-button"
      data-variant={variant}
      data-size={size}
      className={cn(
        'kynthos-split-button k:inline-flex k:shrink-0 k:rounded-control k:shadow-btn k:transition k:duration-base k:ease-out-strong k:active:scale-95 k:motion-reduce:transition-none',
        className,
      )}
    >
      <span data-slot="split-button-action" className="k:contents">
        <Button
          variant={variant}
          size={size}
          disabled={disabled}
          onClick={onAction}
          className={cn(
            'kynthos-split-button-action k:rounded-l-control k:rounded-r-none k:active:scale-100',
            segmentShadow,
          )}
        >
          {label}
        </Button>
      </span>
      <span data-slot="split-button-menu" className="k:contents">
        <DropdownMenu>
          <DropdownMenuTrigger asChild disabled={menuDisabled}>
            <Button
              variant={variant}
              size={menuSizeBySize[size]}
              disabled={menuDisabled}
              disabledMessage={menuDisabledMessage}
              aria-label={menuLabel}
              className={cn(
                'kynthos-split-button-menu k:rounded-r-control k:rounded-l-none k:border-l k:active:scale-100',
                dividerClassByVariant[variant],
                segmentShadow,
              )}
            >
              <ChevronDown className="k:size-3.5" aria-hidden="true" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">{children}</DropdownMenuContent>
        </DropdownMenu>
      </span>
    </div>
  );
}

export { SplitButton };
export type { SplitButtonProps };
