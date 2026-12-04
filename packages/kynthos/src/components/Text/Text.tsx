import * as React from 'react';
import { cn } from '../../lib/cn';

// 多态文本。type 决定排版角色，size/weight/color 可单独覆盖；
// maxLines 负责截断，hasTruncateTooltip 在真实截断时给原生 title 提示。
export type TextType =
  | 'body'
  | 'large'
  | 'label'
  | 'supporting'
  | 'code'
  | 'display-1'
  | 'display-2'
  | 'display-3'
  | 'inherit';
export type TextColor = 'primary' | 'secondary' | 'disabled' | 'placeholder' | 'accent' | 'inherit';
export type TextWeight = 'normal' | 'medium' | 'semibold' | 'bold';
export type TextDisplay = 'inline' | 'block';
export type TextSize =
  | '4xs'
  | '3xs'
  | '2xs'
  | 'xsm'
  | 'sm'
  | 'base'
  | 'lg'
  | 'xl'
  | '2xl'
  | '3xl'
  | '4xl';
export type TextJustify = 'start' | 'center' | 'end';
export type TextWordBreak = 'break-word' | 'break-all';
export type TextWrap = 'wrap' | 'nowrap' | 'balance' | 'pretty';

const typeClasses: Record<TextType, string> = {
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

const sizeClasses: Record<TextSize, string> = {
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

const colorClasses: Record<TextColor, string> = {
  primary: 'k:text-ink',
  secondary: 'k:text-ink-2',
  // 禁用态只用 ink-3 降级，不再叠 opacity：ink-3 自身已满足 4.5:1，
  // 叠加 opacity 后合成对比度会掉到 ~2.4:1，低于正文可读下限。
  disabled: 'k:text-ink-3',
  placeholder: 'k:text-ink-3',
  accent: 'k:text-accent-ink',
  inherit: 'k:text-current',
};

const weightClasses: Record<TextWeight, string> = {
  normal: 'k:font-normal',
  medium: 'k:font-medium',
  semibold: 'k:font-semibold',
  bold: 'k:font-bold',
};

const justifyClasses: Record<TextJustify, string> = {
  start: 'k:text-start',
  center: 'k:text-center',
  end: 'k:text-end',
};

const wordBreakClasses: Record<TextWordBreak, string> = {
  'break-word': 'k:break-words',
  'break-all': 'k:break-all',
};

const wrapClasses: Record<TextWrap, string> = {
  wrap: 'k:text-wrap',
  nowrap: 'k:text-nowrap',
  balance: 'k:text-balance',
  pretty: 'k:text-pretty',
};

function assignRef(ref: React.Ref<HTMLElement> | undefined, node: HTMLElement | null) {
  if (typeof ref === 'function') ref(node);
  else if (ref != null) (ref as React.MutableRefObject<HTMLElement | null>).current = node;
}

interface TextOwnProps {
  type?: TextType;
  size?: TextSize;
  color?: TextColor;
  weight?: TextWeight;
  display?: TextDisplay;
  as?: React.ElementType;
  maxLines?: number;
  /** 仅在内容真的被截断时，用原生 title 显示全文；false 可关闭。 */
  hasTruncateTooltip?: boolean;
  wordBreak?: TextWordBreak;
  textWrap?: TextWrap;
  justify?: TextJustify;
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  ref?: React.Ref<HTMLElement>;
  /** 允许组合组件（Heading 等）把根元素的 data-slot 改成自己的槽位名。 */
  'data-slot'?: string;
}

export type TextProps = TextOwnProps & Omit<React.HTMLAttributes<HTMLElement>, keyof TextOwnProps>;

export function Text({
  type = 'body',
  size,
  color = type === 'supporting' ? 'secondary' : 'primary',
  weight,
  display = 'inline',
  as,
  maxLines = 0,
  hasTruncateTooltip = true,
  wordBreak,
  textWrap,
  justify,
  children,
  className,
  style,
  ref,
  'data-slot': dataSlot,
  ...rest
}: TextProps) {
  const element = as ?? 'span';
  const internalRef = React.useRef<HTMLElement | null>(null);
  const [isTruncated, setIsTruncated] = React.useState(false);

  React.useEffect(() => {
    if (maxLines <= 0 || !hasTruncateTooltip) {
      setIsTruncated(false);
      return;
    }
    const node = internalRef.current;
    if (!node) return;
    const measure = () => {
      setIsTruncated(node.scrollHeight > node.clientHeight + 1 || node.scrollWidth > node.clientWidth + 1);
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [maxLines, hasTruncateTooltip, children]);

  const truncateStyle: React.CSSProperties =
    maxLines > 1
      ? {
          display: '-webkit-box',
          WebkitBoxOrient: 'vertical',
          WebkitLineClamp: maxLines,
          overflow: 'hidden',
        }
      : {};
  const title =
    maxLines > 0 && hasTruncateTooltip && isTruncated && typeof children === 'string'
      ? children
      : undefined;

  return React.createElement(
    element,
    {
      ...rest,
      ref: (node: HTMLElement | null) => {
        internalRef.current = node;
        assignRef(ref, node);
      },
      title,
      'data-slot': dataSlot ?? 'text',
      'data-type': type,
      'data-color': color,
      'data-display': display,
      ...(maxLines > 0 ? { 'data-max-lines': String(maxLines) } : {}),
      className: cn(
        'kynthos-text',
        typeClasses[type],
        size != null ? sizeClasses[size] : null,
        colorClasses[color],
        weight != null ? weightClasses[weight] : null,
        display === 'block' ? 'k:block' : 'k:inline',
        maxLines === 1 ? 'k:truncate' : null,
        maxLines > 1 ? 'k:overflow-hidden' : null,
        wordBreak != null ? wordBreakClasses[wordBreak] : null,
        textWrap != null ? wrapClasses[textWrap] : null,
        justify != null ? justifyClasses[justify] : null,
        className,
      ),
      style: { ...style, ...truncateStyle },
    },
    children,
  );
}

Text.displayName = 'Text';
