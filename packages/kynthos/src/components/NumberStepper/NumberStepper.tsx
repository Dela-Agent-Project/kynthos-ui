import { Minus, Plus } from 'lucide-react';
import * as React from 'react';
import { cn } from '../../lib/cn';
import { Button } from '../Button/Button';

// 受控整数步进器。value 由父组件持有，组件只把「下一个合法整数」报告回去；
// 不做内部状态，也不接 Radix 的 Slider 之类控件——语义是可编辑的数字，
// 不是滑杆。中间输入是真的 role=spinbutton，键盘与 ARIA 值由本组件维护。
//
// 只接受整数：min/max/step/value 全部四舍五入到整数，step 必须是正整数，
// 否则回退为 1。输入过程允许临时草稿（包括空串、字母、小数），提交时
// clamp + round；非法草稿直接放弃并显示当前值。
//
// v1 边界：不做按住连发。每按一次按钮步进一次；长按不会加速，也不会
// 阻止页面滚动以外的额外行为。需要快速大跨度调整时用 PageUp/PageDown
// 或直接输入数字。
//
// 视觉：容器像一个输入框（bg-field + shadow-hairline），两侧按钮是
// Button ghost/icon-sm；中间数字 tabular-nums，单位用 ink-3。禁用时
// 按钮与数字区一起变淡，容器保留形状。
const stepperRootClassName =
  'kynthos-number-stepper k:inline-flex k:h-control-md k:items-center k:gap-0.5 k:rounded-control k:bg-field k:p-0.5 k:shadow-hairline k:transition-shadow k:duration-base k:ease-out-strong k:not-data-disabled:hover:shadow-hairline-strong k:motion-reduce:transition-none';

// 触屏下字号提到 16px（避免 iOS Safari 聚焦放大），行高 24px 仍放得进 28px 输入框。
const stepperInputClassName =
  'k:h-control-sm k:w-12 k:min-w-0 k:rounded-chip k:bg-transparent k:px-0 k:py-0 k:text-center k:text-sm k:pointer-coarse:text-base k:tabular-nums k:text-ink k:outline-none k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-0 k:focus-visible:outline-accent k:disabled:cursor-not-allowed';

type NumberStepperProps = Omit<React.ComponentProps<'div'>, 'onChange' | 'children'> & {
  /** 受控当前值；非有限数按 min 处理，小数四舍五入，结果夹在 min..max。 */
  value: number;
  /** 提交一个合法整数时回调；值未变化时不回调。 */
  onValueChange: (value: number) => void;
  /** 下限，默认 0；小数会四舍五入。 */
  min?: number;
  /** 上限，默认 100；小于 min 时按 min 处理。 */
  max?: number;
  /** 步长，默认 1；必须是正整数，否则回退为 1。 */
  step?: number;
  /** 可访问名，必填；同时用于分组、输入与两个按钮的名字。 */
  label: string;
  /** 单位后缀（例如 seats、min），显示在数字右侧，并进入 aria-valuetext。 */
  unit?: string;
  /** 禁用整个控件：两个按钮与输入都离开 Tab 顺序，不响应键盘。 */
  disabled?: boolean;
};

// 整数归一：非有限数回退到 fallback，其余四舍五入。
function toInteger(value: number, fallback: number): number {
  return Number.isFinite(value) ? Math.round(value) : fallback;
}

function NumberStepper({
  value,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  label,
  unit,
  disabled = false,
  className,
  ...props
}: NumberStepperProps) {
  const safeMin = toInteger(min, 0);
  // 上限不能小于下限：互换会静默改变调用方范围，夹到 min 更可预测。
  const safeMax = Math.max(safeMin, toInteger(max, 100));
  const safeStep = Number.isInteger(step) && step > 0 ? step : 1;
  const current = Math.min(Math.max(toInteger(value, safeMin), safeMin), safeMax);

  // draft 为 null 表示不在编辑，显示受控值；非 null 表示用户正在输入。
  // 失焦或 Enter 提交，Esc 放弃；这样父组件的值不会在每次按键时抖动。
  const [draft, setDraft] = React.useState<string | null>(null);
  const display = draft ?? String(current);

  const clampValue = (next: number) => Math.min(Math.max(next, safeMin), safeMax);

  // 提交草稿：空串与非数字回退当前值；合法数字取整后 clamp。
  // 无论结果如何都清掉草稿，让输入框回到受控值的展示。
  const commitDraft = () => {
    if (draft === null) return;
    const trimmed = draft.trim();
    const parsed = Number(trimmed);
    setDraft(null);
    if (trimmed === '' || !Number.isFinite(parsed)) return;
    const next = clampValue(Math.round(parsed));
    if (next !== current) onValueChange(next);
  };

  const stepBy = (delta: number) => {
    const next = clampValue(current + delta);
    // 编辑中按方向键时，草稿同步到新值，否则显示会和 aria-valuenow 不一致。
    if (draft !== null) setDraft(String(next));
    if (next !== current) onValueChange(next);
  };

  const jumpTo = (next: number) => {
    stepBy(next - current);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case 'ArrowUp':
        event.preventDefault();
        stepBy(safeStep);
        break;
      case 'ArrowDown':
        event.preventDefault();
        stepBy(-safeStep);
        break;
      case 'PageUp':
        event.preventDefault();
        stepBy(safeStep * 10);
        break;
      case 'PageDown':
        event.preventDefault();
        stepBy(-safeStep * 10);
        break;
      case 'Home':
        event.preventDefault();
        jumpTo(safeMin);
        break;
      case 'End':
        event.preventDefault();
        jumpTo(safeMax);
        break;
      case 'Enter':
        event.preventDefault();
        commitDraft();
        break;
      case 'Escape':
        event.preventDefault();
        // 放弃草稿，输入框回到受控值；焦点不移动，方便继续编辑。
        setDraft(null);
        break;
      default:
        break;
    }
  };

  const atMin = current <= safeMin;
  const atMax = current >= safeMax;

  return (
    <div
      {...props}
      role="group"
      aria-label={label}
      data-slot="number-stepper"
      data-disabled={disabled || undefined}
      className={cn(stepperRootClassName, className)}
    >
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={`Decrease ${label}`}
        disabled={disabled || atMin}
        onClick={() => stepBy(-safeStep)}
      >
        <Minus className="k:size-3.5" aria-hidden="true" />
      </Button>
      <div
        className={cn(
          'k:flex k:min-w-0 k:items-center k:justify-center k:gap-1 k:px-1',
          disabled && 'k:opacity-50',
        )}
      >
        <input
          data-slot="number-stepper-input"
          role="spinbutton"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          spellCheck={false}
          aria-label={label}
          aria-valuemin={safeMin}
          aria-valuemax={safeMax}
          aria-valuenow={current}
          aria-valuetext={unit ? `${current} ${unit}` : undefined}
          disabled={disabled}
          value={display}
          onChange={(event) => setDraft(event.target.value)}
          onFocus={() => setDraft((prev) => prev ?? String(current))}
          onBlur={commitDraft}
          onKeyDown={handleKeyDown}
          className={stepperInputClassName}
        />
        {unit ? (
          // 单位只是视觉冗余：aria-valuetext 已经带上它，避免读两遍。
          <span
            data-slot="number-stepper-unit"
            aria-hidden="true"
            className="k:text-xs k:text-ink-3"
          >
            {unit}
          </span>
        ) : null}
      </div>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={`Increase ${label}`}
        disabled={disabled || atMax}
        onClick={() => stepBy(safeStep)}
      >
        <Plus className="k:size-3.5" aria-hidden="true" />
      </Button>
    </div>
  );
}

export { NumberStepper };
export type { NumberStepperProps };
