import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import * as React from 'react';
import { cn } from '../../lib/cn';

// 三种形态对齐 Dela：outline 只描边并裁掉溢出内容，surface 带面底与默认内边距，
// inset 用凹陷底做次级分组。不提供 header/footer 子组件，组合留给调用方。
// 稳定类名与 data-* 反射是主题覆盖钩子（AGENTS.md 第 5 节）。
//
// 深度（W4 批 B）：
// - 尺寸四项：数字按 px，字符串原样，写到内联 style；
// - padding 0–10 步进覆盖形态默认内边距；省略时保留原形态默认；
// - elevation 映射到既有阴影 token：low=shadow-btn，med=shadow-card，
//   high=shadow-raised；none 不加阴影；
// - isInteractive 只负责悬停/指针样式与 data-interactive；要整卡可点，
//   再给 href 或 onClick，组件会铺一层透明链接/按钮覆盖层（与 Item 同一模型），
//   内容包在 pointer-events-none 的层里让点击穿透；嵌套控件需自己加
//   pointer-events-auto 浮到覆盖层之上（contentClassName 可接管）；
// - isSelected 画 accent 环并写 data-selected；链接覆盖层写 aria-current="true"，
//   按钮覆盖层写 aria-pressed。非交互卡片不写 aria-selected（div 上无效），
//   选中语义由卡片内的 Checkbox/Radio 或父级 listbox 提供。
// - asChild 时覆盖层不渲染：href/onClick 直接合入子元素，语义由子元素承担。

const cardVariants = cva('kynthos-card k:rounded-card', {
  variants: {
    variant: {
      outline: 'k:overflow-hidden k:border k:border-line',
      surface: 'k:border k:border-line k:bg-surface',
      inset: 'k:bg-inset',
    },
    elevation: {
      none: '',
      low: 'k:shadow-btn',
      med: 'k:shadow-card',
      high: 'k:shadow-raised',
    },
  },
  defaultVariants: {
    variant: 'outline',
    elevation: 'none',
  },
});

const paddingClasses: Record<number, string> = {
  0: 'k:p-0',
  1: 'k:p-1',
  2: 'k:p-2',
  3: 'k:p-3',
  4: 'k:p-4',
  5: 'k:p-5',
  6: 'k:p-6',
  7: 'k:p-7',
  8: 'k:p-8',
  9: 'k:p-9',
  10: 'k:p-10',
};

const defaultPaddingClasses: Record<NonNullable<CardProps['variant']>, string> = {
  outline: '',
  surface: 'k:p-4',
  inset: 'k:px-4 k:py-3',
};

type CardPadding = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
type CardSize = number | string;

type CardActionProps =
  | {
      /** 整卡链接地址。提供时渲染透明链接覆盖层。 */
      href?: undefined;
      /** 整卡点击回调。提供时渲染透明按钮覆盖层。 */
      onClick?: undefined;
      /** 覆盖层的可访问名；有 href/onClick 时必填。 */
      label?: string;
      isDisabled?: boolean;
      target?: undefined;
      rel?: undefined;
    }
  | {
      href: string;
      onClick?: (event: React.MouseEvent<HTMLElement>) => void;
      label: string;
      isDisabled?: boolean;
      target?: string;
      rel?: string;
    }
  | {
      href?: undefined;
      onClick: (event: React.MouseEvent<HTMLElement>) => void;
      label: string;
      isDisabled?: boolean;
      target?: undefined;
      rel?: undefined;
    };

type CardProps = Omit<React.ComponentProps<'div'>, 'onClick'> &
  VariantProps<typeof cardVariants> &
  CardActionProps & {
    /** 用 Radix Slot 把外观合并到子元素（article、section、链接），不额外包一层 div。 */
    asChild?: boolean;
    /** 固定宽度；数字按像素。 */
    width?: CardSize;
    /** 固定高度；数字按像素。 */
    height?: CardSize;
    /** 最大宽度；数字按像素。 */
    maxWidth?: CardSize;
    /** 最小高度；数字按像素。 */
    minHeight?: CardSize;
    /** 内边距 0–10；省略时沿用形态默认。 */
    padding?: CardPadding;
    /** 悬停/指针样式，配合内部控件或 href/onClick 使用。 */
    isInteractive?: boolean;
    /** 选中态：accent 环 + data-selected。 */
    isSelected?: boolean;
    /** 有覆盖层时内容容器的类名；嵌套控件在此加 pointer-events-auto。 */
    contentClassName?: string;
  };

function toLength(value: CardSize | undefined): string | undefined {
  if (value === undefined) return undefined;
  return typeof value === 'number' ? `${value}px` : value;
}

const focusRingClasses =
  'k:outline-none k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:-outline-offset-2 k:focus-visible:outline-accent';

function Card({
  className,
  variant = 'outline',
  elevation = 'none',
  asChild = false,
  width,
  height,
  maxWidth,
  minHeight,
  padding,
  isInteractive = false,
  isSelected = false,
  contentClassName,
  href,
  onClick,
  label,
  isDisabled = false,
  target = '_self',
  rel,
  tabIndex,
  onClickCapture,
  style,
  children,
  ...props
}: CardProps) {
  const Comp = (asChild ? Slot.Root : 'div') as React.ElementType;
  const hasAction = href != null || onClick != null;
  const showOverlay = hasAction && !asChild;
  // asChild 的交互语义归子元素；禁用时不能只靠 onClick 里的 preventDefault，
  // 链接仍可能通过键盘、中键或子元素自己的处理程序激活。用 aria-disabled +
  // 移出 Tab 序 + inert + 捕获阶段拦截一起阻断。
  const blocksChildActivation = asChild && isDisabled;
  const sizeStyle: React.CSSProperties = {
    width: toLength(width),
    height: toLength(height),
    maxWidth: toLength(maxWidth),
    minHeight: toLength(minHeight),
  };

  const overlay = (() => {
    if (!showOverlay) return null;
    if (href != null) {
      return (
        <a
          aria-current={isSelected ? 'true' : undefined}
          aria-disabled={isDisabled || undefined}
          aria-label={label}
          className={cn(
            'k:absolute k:inset-0 k:z-0 k:rounded-card',
            focusRingClasses,
            isDisabled ? 'k:cursor-not-allowed' : 'k:cursor-pointer',
          )}
          data-slot="card-interactive"
          href={isDisabled ? undefined : href}
          rel={target === '_blank' ? ['noopener', 'noreferrer', rel].filter(Boolean).join(' ') : rel}
          role={isDisabled ? 'link' : undefined}
          tabIndex={isDisabled ? 0 : undefined}
          target={target}
          onClick={(event) => {
            if (isDisabled) {
              event.preventDefault();
              return;
            }
            onClick?.(event);
          }}
        />
      );
    }
    return (
      <button
        aria-disabled={isDisabled || undefined}
        aria-label={label}
        aria-pressed={isSelected}
        className={cn(
          'k:absolute k:inset-0 k:z-0 k:rounded-card',
          focusRingClasses,
          isDisabled ? 'k:cursor-not-allowed' : 'k:cursor-pointer',
        )}
        data-slot="card-interactive"
        type="button"
        onClick={(event) => {
          if (isDisabled) return;
          onClick?.(event);
        }}
      />
    );
  })();

  return (
    <Comp
      className={cn(
        cardVariants({ elevation, variant }),
        padding != null ? paddingClasses[padding] : defaultPaddingClasses[variant ?? 'outline'],
        isInteractive && 'k:transition-shadow k:duration-base k:ease-out-strong k:motion-reduce:transition-none',
        isInteractive && !isDisabled && 'k:hover:shadow-raised',
        isSelected && 'k:ring-2 k:ring-accent',
        showOverlay && 'k:relative',
        className,
      )}
      data-elevation={elevation ?? 'none'}
      data-interactive={isInteractive || undefined}
      data-selected={isSelected || undefined}
      data-slot="card"
      data-variant={variant ?? 'outline'}
      style={{ ...sizeStyle, ...style }}
      {...props}
      aria-current={asChild && isSelected ? 'true' : undefined}
      aria-disabled={blocksChildActivation ? true : undefined}
      href={asChild && !isDisabled ? href : undefined}
      inert={blocksChildActivation || undefined}
      rel={asChild && !isDisabled ? rel : undefined}
      tabIndex={blocksChildActivation ? -1 : tabIndex}
      target={asChild && !isDisabled ? target : undefined}
      onClickCapture={(event: React.MouseEvent<HTMLDivElement>) => {
        onClickCapture?.(event);
        if (blocksChildActivation) {
          event.preventDefault();
          event.stopPropagation();
        }
      }}
      onClick={
        asChild
          ? (event: React.MouseEvent<HTMLElement>) => {
              if (isDisabled) {
                event.preventDefault();
                return;
              }
              onClick?.(event);
            }
          : undefined
      }
    >
      {showOverlay ? (
        <>
          {overlay}
          <div
            className={cn('k:relative k:z-10 k:pointer-events-none', contentClassName)}
            data-slot="card-content"
          >
            {children}
          </div>
        </>
      ) : (
        children
      )}
    </Comp>
  );
}

export { Card, cardVariants };
export type { CardActionProps, CardPadding, CardProps };
