import { Slider as SliderPrimitive } from 'radix-ui';
import * as React from 'react';
import { cn } from '../../lib/cn';

// 单值滑杆。范围（双 thumb）刻意不做：Dela 现有的 Slider 也是单值，双值要
// 额外定义第二根 thumb 的可访问名、两 thumb 的最小间距、键盘换手规则，
// 是一套独立 API；等有真实需求再加，加的时候不破坏现有 value/onValueChange。
//
// 视觉分工：
// - 轨道用 --line（轨道本身是一条细线），外层再套 1px --line-control 描边，
//   让空轨在 page/surface 上都能看见；已填充段用 --accent，thumb 用
//   --accent-ink。填充与 thumb 对 line 轨道的对比度在三个品牌、明暗两态
//   都 ≥3.7:1（数值见 Slider.doc.ts 的无障碍一节）。
// - thumb 是 24px 的圆，外圈 2px --surface 描边：描边把 accent-ink 的把手
//   与 accent 的填充切开（surface 对 accent ≥4.5:1），也让 thumb 与轨道
//   在同色相里仍有形状边界。24px 同时就是指针命中框，满足 WCAG 2.5.8，
//   不再另铺透明热区——Radix 只把 pointerdown 命中 thumb 本身才当拖拽，
//   塞子元素会被当成点击轨道、跳值并且不聚焦。
// - 禁用读 Radix 写在 root/track/thumb 上的原生 data-disabled 属性，
//   不碰 :disabled 伪类（thumb 是 span）。
//
// 交互全部交给 Radix：方向键、PageUp/PageDown（以及 Shift+方向键）按
// step 步进，Home/End 跳到两端；dir="rtl" 时水平方向键跟随轨道方向翻转。
const sliderRootClassName =
  'kynthos-slider k:group/slider k:relative k:flex k:h-6 k:w-full k:cursor-pointer k:touch-none k:select-none k:items-center k:data-disabled:cursor-not-allowed k:data-disabled:opacity-50';

// 轨道本身是 4px 的 line 细线，但 line 对 page 只有约 1.17:1；空轨在未填充时
// 几乎看不见。补 1px line-control 外圈（与 ProgressRing/ProgressBar 的轨道
// 边界同一 token）；line-control 对 page ≥3.43:1、对 surface ≥3.63:1，
// 三品牌两主题都成立。外圈不占布局，填充对 line 的对比度不受影响。
const sliderTrackClassName =
  'kynthos-slider-track k:relative k:h-1 k:w-full k:grow k:overflow-hidden k:rounded-full k:bg-line k:outline-1 k:outline-solid k:outline-line-control';

const sliderRangeClassName =
  'kynthos-slider-range k:absolute k:h-full k:rounded-full k:bg-accent k:group-aria-invalid/slider:bg-danger';

const sliderThumbClassName =
  'kynthos-slider-thumb k:block k:size-6 k:cursor-pointer k:rounded-full k:border-2 k:border-surface k:bg-accent-ink k:p-0 k:outline-none k:appearance-none k:transition k:duration-base k:ease-out-strong k:not-data-disabled:hover:scale-105 k:not-data-disabled:active:scale-95 k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:data-disabled:cursor-not-allowed k:group-aria-invalid/slider:bg-danger-ink k:motion-reduce:transition-none';

// 沿用 Radix 的受控命名（同 Switch/Checkbox 的 checked/onCheckedChange），
// 但把 Radix 的 number[] 收窄成单值 number；范围与 vertical 方向都不在
// 本组件的 API 里，传了是类型错误，不会静默变成另一种行为。
type SliderBaseProps = Omit<
  React.ComponentProps<typeof SliderPrimitive.Root>,
  | 'value'
  | 'defaultValue'
  | 'onValueChange'
  | 'onValueCommit'
  | 'orientation'
  | 'minStepsBetweenThumbs'
  | 'children'
>;

type SliderProps = SliderBaseProps & {
  /** 受控当前值；超出 min..max 的值会被夹住。省略时用 defaultValue。 */
  value?: number;
  /** 非受控初始值；省略时落在 min。 */
  defaultValue?: number;
  /** 拖动与每次键盘步进时持续回调，参数是夹住并吸附到 step 后的数字。 */
  onValueChange?: (value: number) => void;
  /** 一次交互结束时回调一次：指针松开（或点击轨道落下）与每次键盘步进完成。 */
  onValueCommit?: (value: number) => void;
};

function Slider({
  value,
  defaultValue,
  onValueChange,
  onValueCommit,
  min = 0,
  max = 100,
  step = 1,
  disabled = false,
  className,
  id,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  'aria-describedby': ariaDescribedBy,
  'aria-valuetext': ariaValueText,
  'aria-invalid': ariaInvalid,
  'aria-required': ariaRequired,
  'aria-errormessage': ariaErrorMessage,
  ...props
}: SliderProps) {
  // 受控值先夹到 min..max：aria-valuenow 超出 aria-valuemin/max 是无效状态，
  // 非有限数（NaN/Infinity）回退到 min，避免把 NaN 写进 ARIA。
  const clampValue = (input: number | undefined): number | undefined => {
    if (input === undefined) return undefined;
    const finite = Number.isFinite(input) ? input : min;
    return Math.min(Math.max(finite, min), max);
  };
  const controlledValue = clampValue(value);
  const initialValue = clampValue(defaultValue);

  return (
    <SliderPrimitive.Root
      {...props}
      min={min}
      max={max}
      step={step}
      disabled={disabled}
      // Radix 的 Root 只认 number[]；单值就是长度 1 的数组。
      value={controlledValue === undefined ? undefined : [controlledValue]}
      defaultValue={
        controlledValue === undefined && initialValue !== undefined
          ? [initialValue]
          : undefined
      }
      onValueChange={(next) => onValueChange?.(next[0] ?? min)}
      onValueCommit={(next) => onValueCommit?.(next[0] ?? min)}
      // 根上的 aria-invalid 只用来驱动 group-aria-invalid 样式；
      // 真正面向读屏的 aria-invalid 在 thumb 上（Root 是无角色的 span）。
      aria-invalid={ariaInvalid}
      data-slot="slider"
      className={cn(sliderRootClassName, className)}
    >
      <SliderPrimitive.Track
        data-slot="slider-track"
        className={sliderTrackClassName}
      >
        <SliderPrimitive.Range
          data-slot="slider-range"
          className={sliderRangeClassName}
        />
      </SliderPrimitive.Track>
      {/* role="slider" 的可聚焦元素是 thumb。Field 与调用方的 aria-* 必须
          落在它身上：Root 只是定位/排版用的 span，读屏不会读它的描述。
          thumb 渲染成原生 button（asChild）：button 是 labelable 元素，Field 的
          label htmlFor 才能真正把焦点交给滑块；span 即使带 tabindex，点标签也
          不会获得焦点。type="button" 防止在表单里触发提交。 */}
      <SliderPrimitive.Thumb
        asChild
        id={id}
        data-slot="slider-thumb"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-describedby={ariaDescribedBy}
        aria-valuetext={ariaValueText}
        aria-invalid={ariaInvalid}
        aria-required={ariaRequired}
        aria-errormessage={ariaErrorMessage}
        aria-disabled={disabled || undefined}
        className={sliderThumbClassName}
      >
        <button type="button" disabled={disabled} />
      </SliderPrimitive.Thumb>
    </SliderPrimitive.Root>
  );
}

export { Slider };
export type { SliderProps };
