import { cva } from 'class-variance-authority';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import { Select as SelectPrimitive } from 'radix-ui';
import * as React from 'react';
import { cn } from '../../lib/cn';

// 触发器视觉沿用 Input 的 outline：field 底、line-control 描边、rounded-control，
// hover 把边界加强到 ink-3，键盘焦点给 2px accent 环，错误态由 aria-invalid 驱动。
// 稳定类名 kynthos-select-trigger 与 data-size 是主题覆盖钩子（AGENTS.md 第 5 节）。
// 触屏下字号提到 16px，与 Input 一致，避免选中值在移动端过小。
const selectTriggerVariants = cva(
  'kynthos-select-trigger k:group k:relative k:flex k:w-full k:min-w-0 k:select-none k:items-center k:justify-between k:gap-2 k:rounded-control k:border k:border-line-control k:bg-field k:py-0 k:text-start k:text-ink k:pointer-coarse:text-base k:transition k:duration-base k:ease-out-strong k:outline-none k:hover:border-ink-3 k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:disabled:cursor-not-allowed k:disabled:opacity-50 k:disabled:hover:border-line-control k:data-placeholder:text-ink-3 k:aria-invalid:border-danger-ink k:aria-invalid:shadow-invalid k:aria-invalid:hover:border-danger-ink k:motion-reduce:transition-none',
  {
    variants: {
      size: {
        sm: 'k:h-control-sm k:ps-2.5 k:pe-2.5 k:text-xs',
        md: 'k:h-control-md k:ps-3 k:pe-3 k:text-sm',
        lg: 'k:h-control-lg k:rounded-card k:ps-4 k:pe-4 k:text-sm',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  },
);

// 面板与行沿用菜单的 token：浮层层级、表面、描边、阴影、圆角与共享高亮底色。
// 列表超过 24rem 时在面板内滚动，用的是 Tailwind 步进，不写任意值。
const selectContentClasses =
  'kynthos-select-content k:z-overlay k:flex k:max-h-96 k:min-w-40 k:flex-col k:overflow-hidden k:rounded-card k:border k:border-line k:bg-surface k:p-1 k:text-ink k:shadow-overlay';
// Radix 的滚动视口是 Content 内部真正的列表容器：它必须显式渲染，否则方向键与
// 列表内的 typeahead 拿不到选项（items 注册在视口里的 Collection 槽上）。
// 负外边距收回面板的 p-1，再以自身的 p-1 作为行内边距，让 2px 偏移的焦点环
// 位于滚动容器的 padding 内、不会被 overflow 裁掉。
const selectViewportClasses = 'k:-m-1 k:overflow-y-auto k:p-1';
// 行高亮与 DropdownMenu 共用一套规则：Radix 在指针悬停和键盘焦点时都设置
// data-highlighted，因此两种输入模态的视觉不会分叉。选中项用末尾的 Check 图标
// 标记，不靠颜色，也不写裸色值。
const selectItemClasses =
  'k:relative k:flex k:cursor-default k:select-none k:items-center k:gap-2 k:rounded-chip k:py-1.5 k:ps-2.5 k:pe-8 k:text-sm k:text-ink k:outline-none k:data-highlighted:bg-hover k:data-highlighted:outline-2 k:data-highlighted:outline-solid k:data-highlighted:outline-offset-2 k:data-highlighted:outline-accent k:data-disabled:pointer-events-none k:data-disabled:opacity-50';
const selectLabelClasses = 'k:px-2 k:py-1.5 k:text-xs k:text-ink-3';
const selectSeparatorClasses = 'k:-mx-1 k:my-1 k:h-px k:bg-line';

type SelectSize = 'sm' | 'md' | 'lg';

type SelectTriggerProps = React.ComponentProps<typeof SelectPrimitive.Trigger> & {
  /** 控件高度档，词汇与 Input/Button 一致。 */
  size?: SelectSize;
  /** 替换默认的下拉箭头；图标由 SelectIcon 包住，自动 aria-hidden。 */
  icon?: React.ReactNode;
  /** 有选中值时在触发器内显示清除按钮；清除把值报告为 ''。 */
  hasClear?: boolean;
  /** 清除按钮的可访问名，默认 "Clear selection"。 */
  clearLabel?: string;
};

// Root 不渲染 DOM，但 Field 会把 id / aria-* 注入到它的直接子元素上。
// 这些联系必须落在真实的 combobox 按钮（SelectTrigger）和选中项上，所以
// Root 用一层内部 context 把 Field 字段转交给 Trigger，同时自己记录当前值，
// 让每个 option 都能稳定暴露 aria-selected（Radix 默认只在选中项获得焦点时设置）。
type SelectFieldProps = {
  id?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: React.AriaAttributes['aria-invalid'];
  'aria-required'?: React.AriaAttributes['aria-required'];
  'aria-labelledby'?: string;
};

type SelectContextValue = SelectFieldProps & {
  value: string | undefined;
  /** 清空选择；由 Root 统一处理受控/非受控两条路径。 */
  clear: () => void;
};

const SelectContext = React.createContext<SelectContextValue>({
  value: undefined,
  clear: () => {},
});

type SelectProps = React.ComponentProps<typeof SelectPrimitive.Root> & SelectFieldProps;

// 受控 props 沿用 Radix 命名（value/defaultValue/onValueChange、open/defaultOpen/onOpenChange）。
// 未受控时由这层 state 记录值；Root 始终接收 value（不再传 defaultValue），
// 否则 Radix 会保留自己的 defaultValue 副本，清空按钮只改镜像、界面停在旧选项。
// 空字符串表示「没有选择」，Radix 与传 undefined 一样显示 placeholder。
function Select({
  id,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  'aria-required': ariaRequired,
  'aria-labelledby': ariaLabelledBy,
  value: valueProp,
  defaultValue,
  onValueChange,
  ...props
}: SelectProps) {
  const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue ?? '');
  const isControlled = valueProp !== undefined;
  const value = isControlled ? valueProp : uncontrolledValue;

  function handleValueChange(next: string) {
    if (!isControlled) setUncontrolledValue(next);
    onValueChange?.(next);
  }

  return (
    <SelectContext.Provider
      value={{
        id,
        'aria-describedby': ariaDescribedBy,
        'aria-invalid': ariaInvalid,
        'aria-required': ariaRequired,
        'aria-labelledby': ariaLabelledBy,
        value,
        clear: () => handleValueChange(''),
      }}
    >
      <SelectPrimitive.Root
        {...props}
        value={value}
        onValueChange={handleValueChange}
      />
    </SelectContext.Provider>
  );
}

function SelectTrigger({
  className,
  size,
  icon,
  hasClear = false,
  clearLabel = 'Clear selection',
  children,
  id,
  ref,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  'aria-required': ariaRequired,
  'aria-labelledby': ariaLabelledBy,
  ...props
}: SelectTriggerProps) {
  const field = React.useContext(SelectContext);
  const internalRef = React.useRef<HTMLButtonElement>(null);
  // Field 注入的描述与触发器自己的描述合并；其他 aria 属性以触发器显式
  // 传入的值为准，没有时才接住 Field 的值。
  const describedBy =
    [field['aria-describedby'], ariaDescribedBy].filter(Boolean).join(' ') || undefined;
  const showClear = hasClear && field.value != null && field.value !== '';

  return (
    // 清除按钮不能嵌套在 trigger 这个 button 里；外层 relative 只做定位，
    // 不参与 Radix 的锚点计算（锚点仍是 trigger 本身）。
    <div className="k:relative k:min-w-0" data-slot="select-trigger-wrap">
      <SelectPrimitive.Trigger
        ref={(node: HTMLButtonElement | null) => {
          internalRef.current = node;
          if (typeof ref === 'function') ref(node);
          else if (ref != null) ref.current = node;
        }}
        id={id ?? field.id}
        aria-describedby={describedBy}
        aria-invalid={ariaInvalid ?? field['aria-invalid']}
        aria-required={ariaRequired ?? field['aria-required']}
        aria-labelledby={ariaLabelledBy ?? field['aria-labelledby']}
        className={cn(
          selectTriggerVariants({ size }),
          // 清除按钮常驻在触发器右侧 32–56px 的区间；把内边距扩大到 56px，
          // 让值文本在 clear 左侧截断。chevron 在 showClear 时改为绝对定位，
          // 固定在触发器的 end-3（12–26px），与 clear 的命中区完全不重叠。
          showClear && 'k:pe-14',
          className,
        )}
        data-slot="select-trigger"
        data-size={size ?? 'md'}
        {...props}
      >
        {children}
        <SelectIcon
          className={
            showClear ? 'k:absolute k:end-3 k:top-1/2 k:-translate-y-1/2' : undefined
          }
        >
          {icon ?? (
            // 打开时箭头翻转；时长来自 token，prefers-reduced-motion 由 base 层
            // 全局压到 0.01ms，不需要组件自己再写降级。
            <ChevronDown
              aria-hidden="true"
              className="k:size-3.5 k:transition-transform k:duration-base k:ease-out-strong k:group-aria-expanded:rotate-180 k:motion-reduce:transition-none"
            />
          )}
        </SelectIcon>
      </SelectPrimitive.Trigger>
      {showClear ? (
        <button
          type="button"
          aria-label={clearLabel}
          onClick={(event) => {
            event.stopPropagation();
            field.clear();
            internalRef.current?.focus();
          }}
          className="k:absolute k:end-8 k:top-1/2 k:flex k:size-6 k:-translate-y-1/2 k:items-center k:justify-center k:rounded-full k:text-ink-3 k:transition-colors k:duration-fast k:hover:bg-hover k:hover:text-ink k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:motion-reduce:transition-none"
        >
          <X aria-hidden="true" className="k:size-3.5" />
        </button>
      ) : null}
    </div>
  );
}

// 触发器上显示当前值的槽位。Radix 会把选中项的文字 portal 进这个 span，
// 所以宽度与截断写在这里；没有任何选中值时显示 placeholder。
function SelectValue({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.Value>) {
  return (
    <SelectPrimitive.Value
      className={cn('k:block k:min-w-0 k:flex-1 k:truncate k:text-start', className)}
      data-slot="select-value"
      {...props}
    />
  );
}

// 装饰性图标槽：Radix 的 Icon 自带 aria-hidden，这里补上布局与颜色。
function SelectIcon({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.Icon>) {
  return (
    <SelectPrimitive.Icon
      className={cn(
        'k:pointer-events-none k:flex k:shrink-0 k:items-center k:justify-center k:text-ink-3',
        className,
      )}
      data-slot="select-icon"
      {...props}
    />
  );
}

// 面板走 portal，脱离局部主题作用域、跟随页面主题；position 默认 popper，
// 与菜单一样贴着触发器下方展开，item-aligned 会让面板对齐到选中行。
function SelectContent({
  className,
  children,
  position = 'popper',
  sideOffset = 6,
  collisionPadding = 8,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Content>) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        className={cn(selectContentClasses, className)}
        data-slot="select-content"
        position={position}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        {...props}
      >
        <SelectPrimitive.Viewport className={selectViewportClasses}>
          {children}
        </SelectPrimitive.Viewport>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  );
}

// 一项可选项。value 是提交值；disabled 项仍在列表里占位，暴露 aria-disabled，
// 被方向键与 typeahead 跳过，点击也不会改变选中值或关闭列表。
function SelectItem({
  className,
  children,
  value,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Item>) {
  const { value: selectedValue } = React.useContext(SelectContext);
  return (
    <SelectPrimitive.Item
      className={cn(selectItemClasses, className)}
      data-slot="select-item"
      value={value}
      // Radix 只在选中项获得焦点时写 aria-selected，失焦后读屏会把已选项
      // 读成未选。这里按当前值显式写 true/false；Radix 会把 itemProps
      // 展开在自己的 aria-selected 之后，因此这一行是最终值。
      aria-selected={selectedValue === value}
      {...props}
    >
      <SelectPrimitive.ItemText className="k:min-w-0 k:flex-1 k:truncate">
        {children}
      </SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator className="k:pointer-events-none k:absolute k:end-2 k:flex k:size-3.5 k:items-center k:justify-center k:text-ink">
        <Check aria-hidden="true" className="k:size-3.5" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  );
}

// 分组容器；Group 与 Label 由 Radix 用 aria-labelledby 关联。
function SelectGroup({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.Group>) {
  return (
    <SelectPrimitive.Group className={className} data-slot="select-group" {...props} />
  );
}

function SelectLabel({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.Label>) {
  return (
    <SelectPrimitive.Label
      className={cn(selectLabelClasses, className)}
      data-slot="select-label"
      {...props}
    />
  );
}

function SelectSeparator({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Separator>) {
  return (
    <SelectPrimitive.Separator
      className={cn(selectSeparatorClasses, className)}
      data-slot="select-separator"
      {...props}
    />
  );
}

const selectSearchClasses =
  'kynthos-select-search k:sticky k:top-0 k:flex k:items-center k:gap-1.5 k:rounded-chip k:bg-inset k:px-2';

type SelectSearchProps = Omit<React.ComponentProps<'input'>, 'value' | 'onChange' | 'size'> & {
  /** 受控查询文本。 */
  value: string;
  /** 查询变化回调；由调用方决定如何过滤 options。 */
  onValueChange: (value: string) => void;
  /** 输入框的可访问名，默认 "Search options"。 */
  inputLabel?: string;
};

// 面板内的搜索框。Radix Select 本身不支持搜索，过滤由调用方完成：
// 用 query 条件渲染 SelectItem，再在无结果时放 SelectEmpty。
// 字母键与空格必须阻止冒泡，否则 Radix 的 typeahead 会在列表上抢按键；
// 方向键、Enter 与 Escape 继续冒泡，保留列表导航与关闭。
function SelectSearch({
  className,
  value,
  onValueChange,
  inputLabel = 'Search options',
  placeholder = 'Search...',
  onKeyDown,
  ...props
}: SelectSearchProps) {
  return (
    <div data-slot="select-search" className={cn(selectSearchClasses, className)}>
      <Search aria-hidden="true" className="k:size-3.5 k:shrink-0 k:text-ink-3" />
      <input
        type="text"
        aria-label={inputLabel}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onValueChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key.length === 1 || event.key === ' ') event.stopPropagation();
          onKeyDown?.(event);
        }}
        className="k:h-7 k:min-w-0 k:flex-1 k:bg-transparent k:py-0 k:text-sm k:pointer-coarse:text-base k:text-ink k:outline-none k:placeholder:text-ink-3"
        {...props}
      />
    </div>
  );
}

type SelectEmptyProps = React.ComponentProps<'div'>;

// 面板内的空态。放在 listbox 内部时用 role="presentation"，避免被当成选项；
// 需要播报时调用方在外层提供 aria-live。
function SelectEmpty({ className, children = 'No options', ...props }: SelectEmptyProps) {
  return (
    <div
      role="presentation"
      data-slot="select-empty"
      className={cn('k:px-2.5 k:py-2 k:text-xs k:text-ink-3', className)}
      {...props}
    >
      {children}
    </div>
  );
}

export {
  Select,
  SelectContent,
  SelectEmpty,
  SelectGroup,
  SelectIcon,
  SelectItem,
  SelectLabel,
  SelectSearch,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  selectTriggerVariants,
};
export type { SelectProps, SelectSize, SelectTriggerProps, SelectSearchProps, SelectEmptyProps };
