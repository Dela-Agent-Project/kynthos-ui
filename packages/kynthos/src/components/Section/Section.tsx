import * as React from 'react';
import { cn } from '../../lib/cn';

// 页面分区容器：可选背景、四边分隔线与逻辑内边距。无内置标题，
// 标题由调用方组合（Heading / PanelHeader）。
//
// 内边距只输出 pt/pb/ps/pe 一组最终值：padding < paddingBlock/Inline
// < paddingBlockStart/End、paddingInlineStart/End，避免多套类互相覆盖。
//
// v1 未做：与 Layout 的 padding context 级联（嵌套 Section 不继承外层）、
// 粘性标题、可折叠分区与选中态。

type SectionVariant = 'section' | 'transparent' | 'muted';
type SectionDivider = 'top' | 'bottom' | 'start' | 'end';
type SectionPadding = 0 | 0.5 | 1 | 1.5 | 2 | 3 | 4 | 5 | 6 | 8 | 10;
type SectionSize = number | string;

type SectionProps = Omit<React.ComponentProps<'section'>, 'children'> & {
  /** 背景：section = surface，transparent = 无，muted = inset。 */
  variant?: SectionVariant;
  /** 四边分隔线，可多选。 */
  dividers?: SectionDivider[];
  /** 四边内边距，默认 4。 */
  padding?: SectionPadding;
  /** 逻辑行向内边距，覆盖 padding。 */
  paddingInline?: SectionPadding;
  /** 逻辑行首内边距，覆盖 paddingInline。 */
  paddingInlineStart?: SectionPadding;
  /** 逻辑行尾内边距，覆盖 paddingInline。 */
  paddingInlineEnd?: SectionPadding;
  /** 逻辑块向内边距，覆盖 padding。 */
  paddingBlock?: SectionPadding;
  /** 逻辑块首内边距，覆盖 paddingBlock。 */
  paddingBlockStart?: SectionPadding;
  /** 逻辑块尾内边距，覆盖 paddingBlock。 */
  paddingBlockEnd?: SectionPadding;
  width?: SectionSize;
  height?: SectionSize;
  maxWidth?: SectionSize;
  minHeight?: SectionSize;
  children?: React.ReactNode;
};

const variantClasses: Record<SectionVariant, string> = {
  section: 'k:bg-surface',
  transparent: '',
  muted: 'k:bg-inset',
};

const dividerClasses: Record<SectionDivider, string> = {
  top: 'k:border-t k:border-line',
  bottom: 'k:border-b k:border-line',
  start: 'k:border-s k:border-line',
  end: 'k:border-e k:border-line',
};

const paddingTopClasses: Record<SectionPadding, string> = {
  0: 'k:pt-0', 0.5: 'k:pt-0.5', 1: 'k:pt-1', 1.5: 'k:pt-1.5', 2: 'k:pt-2', 3: 'k:pt-3',
  4: 'k:pt-4', 5: 'k:pt-5', 6: 'k:pt-6', 8: 'k:pt-8', 10: 'k:pt-10',
};
const paddingBottomClasses: Record<SectionPadding, string> = {
  0: 'k:pb-0', 0.5: 'k:pb-0.5', 1: 'k:pb-1', 1.5: 'k:pb-1.5', 2: 'k:pb-2', 3: 'k:pb-3',
  4: 'k:pb-4', 5: 'k:pb-5', 6: 'k:pb-6', 8: 'k:pb-8', 10: 'k:pb-10',
};
const paddingStartClasses: Record<SectionPadding, string> = {
  0: 'k:ps-0', 0.5: 'k:ps-0.5', 1: 'k:ps-1', 1.5: 'k:ps-1.5', 2: 'k:ps-2', 3: 'k:ps-3',
  4: 'k:ps-4', 5: 'k:ps-5', 6: 'k:ps-6', 8: 'k:ps-8', 10: 'k:ps-10',
};
const paddingEndClasses: Record<SectionPadding, string> = {
  0: 'k:pe-0', 0.5: 'k:pe-0.5', 1: 'k:pe-1', 1.5: 'k:pe-1.5', 2: 'k:pe-2', 3: 'k:pe-3',
  4: 'k:pe-4', 5: 'k:pe-5', 6: 'k:pe-6', 8: 'k:pe-8', 10: 'k:pe-10',
};

function toLength(value: SectionSize | undefined): string | undefined {
  if (value === undefined) return undefined;
  return typeof value === 'number' ? `${value}px` : value;
}

function Section({
  variant = 'section',
  dividers,
  padding = 4,
  paddingInline,
  paddingInlineStart,
  paddingInlineEnd,
  paddingBlock,
  paddingBlockStart,
  paddingBlockEnd,
  width,
  height,
  maxWidth,
  minHeight,
  children,
  className,
  style,
  ...props
}: SectionProps) {
  const top = paddingBlockStart ?? paddingBlock ?? padding;
  const bottom = paddingBlockEnd ?? paddingBlock ?? padding;
  const start = paddingInlineStart ?? paddingInline ?? padding;
  const end = paddingInlineEnd ?? paddingInline ?? padding;

  return (
    <section
      className={cn(
        'kynthos-section k:min-w-0',
        variantClasses[variant],
        dividers?.map((divider) => dividerClasses[divider]),
        paddingTopClasses[top],
        paddingBottomClasses[bottom],
        paddingStartClasses[start],
        paddingEndClasses[end],
        className,
      )}
      data-slot="section"
      data-variant={variant}
      style={{
        width: toLength(width),
        height: toLength(height),
        maxWidth: toLength(maxWidth),
        minHeight: toLength(minHeight),
        ...style,
      }}
      {...props}
    >
      {children}
    </section>
  );
}

export { Section };
export type { SectionDivider, SectionPadding, SectionProps, SectionSize, SectionVariant };
