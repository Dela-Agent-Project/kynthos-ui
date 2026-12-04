import { Search } from 'lucide-react';
import { cn } from '../../lib/cn';
import { Input, type InputProps } from '../Input/Input';

// 组合型组件（AGENTS.md 第 2 节已登记）：Input 前缀一枚装饰性放大镜。
// 图标 absolute 定位在根上，用 pointer-events-none 让点击穿透到输入框；
// 输入框左侧留出 pl-8（32px），图标占 left-2.5 + 14px，sm/md/lg 都不会压住文字。
//
// props 分流：className 作用于外层根（宽度与布局），inputClassName 作用于真正的
// input（覆盖输入框自身样式）。其余原生与 ARIA props 全部落到 <input>，这样
// Field 的 cloneElement 注入（id、aria-describedby、aria-invalid、
// aria-labelledby、aria-required）才能到达输入框。
//
// v1 边界：不做清除按钮。调用方要清除能力时，在 SearchInput 外层自己组合
// Input 与 Button，或用一个受控 value 旁的 InlineButton 实现。
type SearchInputProps = Omit<InputProps, 'className'> & {
  /** 外层根 div 的类名：控制宽度与布局，不落到 input 上。 */
  className?: string;
  /** 内层真实 input 的类名：只在需要覆盖输入框样式时使用。 */
  inputClassName?: string;
};

function SearchInput({
  className,
  inputClassName,
  variant,
  size,
  type = 'search',
  ...props
}: SearchInputProps) {
  // VariantProps 允许 null；统一归一为 Input 的默认档，保证根与输入框一致。
  const resolvedVariant = variant ?? 'outline';
  const resolvedSize = size ?? 'md';
  const isDisabled = props.disabled === true;

  return (
    <div
      data-slot="search-input"
      data-variant={resolvedVariant}
      data-size={resolvedSize}
      data-disabled={isDisabled || undefined}
      className={cn('kynthos-search-input k:relative k:min-w-0', className)}
    >
      <Search
        aria-hidden="true"
        className={cn(
          'k:pointer-events-none k:absolute k:top-1/2 k:left-2.5 k:size-3.5 k:-translate-y-1/2 k:text-ink-3',
          // 输入框禁用时自身 opacity-50；图标是兄弟节点，需要同步变淡，
          // 否则一个灰掉的输入框旁边会立着一枚全亮的放大镜。
          isDisabled && 'k:opacity-50',
        )}
      />
      <Input
        {...props}
        type={type}
        variant={resolvedVariant}
        size={resolvedSize}
        className={cn('k:pl-8', inputClassName)}
      />
    </div>
  );
}

export { SearchInput };
export type { SearchInputProps };
