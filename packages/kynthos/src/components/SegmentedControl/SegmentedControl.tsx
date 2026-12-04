import { cva } from 'class-variance-authority';
import type { LucideIcon } from 'lucide-react';
import * as React from 'react';
import { ToggleGroup as ToggleGroupPrimitive } from 'radix-ui';
import { cn } from '../../lib/cn';

// 分段单选：一组互斥选项全部可见，选中即改值，不是页面导航（那是 Tabs）。
// 语义借 Radix ToggleGroup type="single"：根 role="radiogroup"，每段
// role="radio" + aria-checked，天然是「永远恰好一个值」的单选组。
// Dela 现有实现用 options 数组，这里保留同一种 API（单一组件、无 Compound
// context），受控命名跟 RadioGroup 对齐：value / defaultValue / onValueChange。
//
// Radix 只负责语义与 roving focus，下面三处行为由本组件补：
// 1. 单选组不允许「再点已选段取消选中」。Radix ToggleGroup single 会把已选段
//    切回未选（onItemDeactivate → ""），所以已选段的 click 一律 preventDefault，
//    Radix 的 composeEventHandlers 见到 defaultPrevented 就不再切换。
// 2. APG 单选组要求「方向键移动焦点时顺带选中」。Radix 只移动焦点，所以根节点
//    在 ArrowLeft/ArrowRight/Home/End 的 keydown 上打标记，焦点落到新段时再提交；
//    Tab 进入组、鼠标点击都不打标记，因此 Tab 只移焦点、不改值（与 astryx 一致）。
// 3. orientation 固定 horizontal：Radix 在 orientation 未设置时 ArrowUp/Down
//    也会移动焦点；显式传 horizontal 后上下键不响应，只有左右键工作。
//
// 键盘：整组一个 Tab stop（选中段；没有选中时是第一个可用段）；左右键在可用段
// 之间移动并选中，loop 默认 true 时首尾绕回，false 时停在两端；Home/End 跳到
// 首/末可用段并选中；上下键不动作；Space 选中焦点段；按钮 type="button"，
// Enter 不会误提交表单。禁用段被方向键跳过，点击也不改值。
//
// 状态：选中段 accent-tint 底 + accent-ink 文字 + accent 1px 边框；未选段
// ink-2 文字，hover 用 hover 底。错误态由 Field 注入到根上的 aria-invalid
// 驱动，经 group-aria-invalid 传到每一段（含选中段），颜色永远不是唯一信号。
// 稳定类名 + data-* 反射是主题覆盖钩子（AGENTS.md 第 5 节）。

const segmentedControlVariants = cva(
  'kynthos-segmented-control k:group/segmented-control k:inline-flex k:max-w-full k:items-stretch k:gap-0.5 k:bg-inset k:align-middle k:select-none',
  {
    variants: {
      size: {
        // 轨道总高沿用控件高度档 28/32/40；上下左右各 2px padding，
        // 段内高因此是 24/28/36，内圆角与轨道圆角同心（半径差 2px）。
        sm: 'k:h-control-sm k:rounded-control k:p-0.5',
        md: 'k:h-control-md k:rounded-control k:p-0.5',
        lg: 'k:h-control-lg k:rounded-card k:p-0.5',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  },
);

// 选中态除了 tint 底和 accent-ink 文字，还加一条 1px accent 边框：
// tint 与轨道 inset 的亮度接近（亮色下约 1.06:1），只靠底色不足以看出选中；
// accent-ink 边框对轨道 ≥5.25:1（三套品牌、明暗两态实测），满足非文本对比。
// aria-checked:hover 规则必须比 hover 规则更具体，否则选中段悬停会被 hover 底覆盖。
const segmentedControlItemVariants = cva(
  'kynthos-segmented-control-item k:relative k:inline-flex k:h-full k:min-w-6 k:flex-1 k:cursor-pointer k:items-center k:justify-center k:gap-1.5 k:border k:border-transparent k:font-medium k:whitespace-nowrap k:text-ink-2 k:transition k:duration-base k:ease-out-strong k:outline-none k:not-disabled:hover:bg-hover k:not-disabled:hover:text-ink k:aria-checked:border-accent k:aria-checked:bg-accent-tint k:aria-checked:text-accent-ink k:aria-checked:not-disabled:hover:bg-accent-tint k:aria-checked:not-disabled:hover:text-accent-ink k:group-aria-invalid/segmented-control:border-danger-ink k:group-aria-invalid/segmented-control:aria-checked:border-danger-ink k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:disabled:cursor-not-allowed k:disabled:opacity-50 k:motion-reduce:transition-none',
  {
    variants: {
      size: {
        sm: 'k:rounded-chip k:px-2 k:text-xs',
        md: 'k:rounded-chip k:px-2.5 k:text-xs',
        lg: 'k:rounded-control k:px-3 k:text-sm',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  },
);

type SegmentedControlSize = 'sm' | 'md' | 'lg';

const iconSizeClassName: Record<SegmentedControlSize, string> = {
  sm: 'k:size-3',
  md: 'k:size-3.5',
  lg: 'k:size-4',
};

// 每段必须有可访问名：有可见文字（label）时文字即名字；纯图标段必须给
// aria-label。用可辨识联合让类型检查帮忙把关，而不是运行时兜底。
type SegmentedControlOptionBase = {
  /** 唯一值，组内不可重复；选中状态按它比较。 */
  value: string;
  /** 段内的图标，尺寸由 size 决定，自动 aria-hidden。 */
  icon?: LucideIcon;
  /** 单独禁用这一段；整组 disabled 时此值被覆盖。 */
  disabled?: boolean;
};

type SegmentedControlOption = SegmentedControlOptionBase &
  (
    | {
        /** 可见文字，同时也是可访问名。 */
        label: React.ReactNode;
        'aria-label'?: string;
      }
    | {
        label?: undefined;
        /** 纯图标段的可访问名；没有可见文字时必填。 */
        'aria-label': string;
      }
  );

type ToggleGroupRootProps = React.ComponentProps<typeof ToggleGroupPrimitive.Root>;

type SegmentedControlProps = Omit<
  ToggleGroupRootProps,
  | 'type'
  | 'role'
  | 'rovingFocus'
  | 'orientation'
  | 'children'
  | 'value'
  | 'defaultValue'
  | 'onValueChange'
> & {
  /** 分段列表，2–5 个为宜；value 必须唯一。 */
  options: readonly SegmentedControlOption[];
  /** 受控值；不传则用 defaultValue 并在内部维护。无匹配值时不选中任何段。 */
  value?: string;
  /** 非受控初始值；与 value 同时出现时 value 优先。 */
  defaultValue?: string;
  /** 选中值变化时触发：点击、方向键、Home/End 都会走到这里。 */
  onValueChange?: (value: string) => void;
  /** 段高与文字档，词汇与 Button/Input 的 sm/md/lg 一致。 */
  size?: SegmentedControlSize;
  /** 整组禁用：每段 native disabled，离开 Tab 顺序，方向键跳过。 */
  disabled?: boolean;
  /** 方向键在首尾是否绕回；默认 true。 */
  loop?: boolean;
  /** 禁用原因：整组禁用时作为 title 与组的可访问描述，说明为什么不能选。 */
  disabledMessage?: string;
};

function SegmentedControl({
  options,
  value,
  defaultValue,
  onValueChange,
  size = 'md',
  disabled = false,
  loop = true,
  disabledMessage,
  className,
  title,
  id,
  onFocus,
  onKeyDown,
  onPointerDown,
  'aria-describedby': ariaDescribedBy,
  ...props
}: SegmentedControlProps) {
  // 受控 / 非受控统一成一个值：Radix Root 始终拿 value，避免两套状态源。
  const isControlled = value !== undefined;
  const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue ?? '');
  const selectedValue = isControlled ? value : uncontrolledValue;

  const commit = (nextValue: string) => {
    if (!isControlled) setUncontrolledValue(nextValue);
    onValueChange?.(nextValue);
  };

  // 方向键 / Home / End 的 keydown 打标记，焦点落定时消费一次。
  // 不用 relatedTarget 判断「同在组内」：Radix 的 roving focus 让容器自己
  // 先获得焦点再转交给段，relatedTarget 看起来也在组内，会把 Tab 进入误判成
  // 方向键导航，从而在 Tab 时改写值。
  const keyboardNavigation = React.useRef(false);
  const reasonId = React.useId();
  const showReason = disabled && disabledMessage !== undefined;
  const describedBy =
    [ariaDescribedBy, showReason ? reasonId : null].filter(Boolean).join(' ') || undefined;

  return (
    <ToggleGroupPrimitive.Root
      {...props}
      id={id}
      type="single"
      role="radiogroup"
      orientation="horizontal"
      loop={loop}
      value={selectedValue}
      onValueChange={commit}
      disabled={disabled}
      aria-orientation="horizontal"
      aria-describedby={describedBy}
      title={showReason ? disabledMessage : title}
      data-slot="segmented-control"
      data-size={size}
      data-disabled={disabled || undefined}
      className={cn(segmentedControlVariants({ size }), className)}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        // 不检查 defaultPrevented：Radix 自己的段处理器会对方向键
        // preventDefault（阻止滚动），那是它移动焦点的正常流程，不是取消。
        const { key } = event;
        if (key === 'Tab') {
          // Tab 进入/离开组：下一次焦点落定不是导航，不许改值。
          keyboardNavigation.current = false;
          return;
        }
        // 带修饰键时 Radix 不移动焦点，这里也不该留下导航标记。
        if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
        if (key === 'ArrowLeft' || key === 'ArrowRight' || key === 'Home' || key === 'End') {
          keyboardNavigation.current = true;
        }
      }}
      onPointerDown={(event) => {
        // 指针按下引起的焦点变化是点击路径，随后由 click 改值；
        // 它绝不能借用残留的键盘导航标记，否则会提交两次。
        keyboardNavigation.current = false;
        onPointerDown?.(event);
      }}
      onFocus={(event) => {
        onFocus?.(event);
        if (event.defaultPrevented || !keyboardNavigation.current) return;
        keyboardNavigation.current = false;
        const focused = (event.target as HTMLElement | null)?.closest<HTMLElement>(
          '[role="radio"][data-value]',
        );
        if (
          !focused ||
          focused.getAttribute('aria-checked') === 'true' ||
          focused.getAttribute('aria-disabled') === 'true'
        ) {
          return;
        }
        const nextValue = focused.dataset.value;
        if (nextValue !== undefined) commit(nextValue);
      }}
    >
      {options.map((option) => {
        const Icon = option.icon;
        const isSelected = option.value === selectedValue;
        return (
          <ToggleGroupPrimitive.Item
            key={option.value}
            value={option.value}
            disabled={option.disabled}
            aria-label={option['aria-label']}
            data-slot="segmented-control-item"
            data-size={size}
            data-value={option.value}
            className={segmentedControlItemVariants({ size })}
            onClick={(event) => {
              // 单选组不允许取消选中：已选段吞掉这次 activation，
              // Radix 的 onClick 因为 defaultPrevented 不再翻转状态。
              if (isSelected) event.preventDefault();
            }}
          >
            {Icon ? (
              <Icon
                aria-hidden="true"
                data-slot="segmented-control-icon"
                className={cn('kynthos-segmented-control-icon k:shrink-0', iconSizeClassName[size])}
              />
            ) : null}
            {option.label !== undefined ? (
              <span
                data-slot="segmented-control-label"
                className="kynthos-segmented-control-label k:truncate"
              >
                {option.label}
              </span>
            ) : null}
          </ToggleGroupPrimitive.Item>
        );
      })}
      {showReason ? (
        // aria-hidden 让原因不进入可访问树的正文，但仍可被根的 aria-describedby
        // 引用为描述；与 Button 的 disabledMessage 同一手法。
        <span id={reasonId} className="k:sr-only" aria-hidden="true">
          {disabledMessage}
        </span>
      ) : null}
    </ToggleGroupPrimitive.Root>
  );
}

export { SegmentedControl, segmentedControlItemVariants, segmentedControlVariants };
export type { SegmentedControlOption, SegmentedControlProps, SegmentedControlSize };
