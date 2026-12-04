import * as React from 'react';
import { cn } from '../../lib/cn';
import { Text, type TextColor, type TextDisplay, type TextJustify, type TextWeight } from '../Text/Text';

// 标题：level 决定语义标签 h1–h6 与默认视觉层级，type 可用 display 档覆盖视觉，
// 但语义仍由 level 决定；accessibilityLevel 与视觉层级不一致时写 aria-level。
export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
export type HeadingType = 'display-1' | 'display-2' | 'display-3';

const levelToTag = {
  1: 'h1',
  2: 'h2',
  3: 'h3',
  4: 'h4',
  5: 'h5',
  6: 'h6',
} as const;

const levelToSize = {
  1: '4xl',
  2: '3xl',
  3: '2xl',
  4: 'xl',
  5: 'lg',
  6: 'base',
} as const;

interface HeadingOwnProps {
  level: HeadingLevel;
  type?: HeadingType;
  weight?: TextWeight;
  accessibilityLevel?: HeadingLevel;
  color?: TextColor;
  display?: TextDisplay;
  maxLines?: number;
  hasTruncateTooltip?: boolean;
  wordBreak?: 'break-word' | 'break-all';
  textWrap?: 'wrap' | 'nowrap' | 'balance' | 'pretty';
  justify?: TextJustify;
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  ref?: React.Ref<HTMLElement>;
}

export type HeadingProps = HeadingOwnProps &
  Omit<React.HTMLAttributes<HTMLElement>, keyof HeadingOwnProps>;

export function Heading({
  level,
  type,
  weight,
  accessibilityLevel,
  color = 'primary',
  display = 'block',
  maxLines = 0,
  hasTruncateTooltip = true,
  wordBreak,
  textWrap,
  justify,
  children,
  className,
  style,
  ref,
  ...rest
}: HeadingProps) {
  const tag = levelToTag[level] ?? 'h2';
  const ariaProps =
    accessibilityLevel != null && accessibilityLevel !== level
      ? { 'aria-level': accessibilityLevel }
      : {};

  return (
    <Text
      {...rest}
      {...ariaProps}
      as={tag}
      ref={ref}
      type={type ?? 'inherit'}
      size={type == null ? levelToSize[level] : undefined}
      weight={weight ?? (type == null ? 'semibold' : undefined)}
      color={color}
      display={display}
      maxLines={maxLines}
      hasTruncateTooltip={hasTruncateTooltip}
      wordBreak={wordBreak}
      textWrap={textWrap}
      justify={justify}
      // Heading 是自己的组件：根元素要报自己的槽位、稳定 class 与语义层级，
      // 不能被内层 Text 的 data-slot="text" / kynthos-text 覆盖。
      data-slot="heading"
      data-level={level}
      className={cn('kynthos-heading k:leading-tight', className)}
      style={style}
    >
      {children}
    </Text>
  );
}

Heading.displayName = 'Heading';
