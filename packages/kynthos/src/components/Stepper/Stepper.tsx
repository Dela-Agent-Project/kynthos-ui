import { Check } from 'lucide-react';
import * as React from 'react';
import { cn } from '../../lib/cn';

// 多步流程步骤器（导航语义）。与数字步进器 NumberStepper 区分：这里的
// Stepper 表达「流程走到第几步」，渲染为有序列表（<ol>），不是可编辑数值。
//
// 状态：
// - activeStep 是 0 起的当前步索引；更早的步骤为 completed，之后为 upcoming。
// - 步骤本身能表达 status（accent/success/warning/error），颜色之外还有
//   aria-current="step" 标记当前位置，不只靠颜色区分。
// - 提供 onStepClick 时每一步渲染为按钮（非线性流程，可回访）；isDisabled 的
//   按钮保留 Tab 停靠与 aria-disabled，但不触发回调。
//
// v1 未做（记录在 PARITY）：水平窄容器自动折叠为分段轨道与紧凑摘要行、
// indicatorPosition="on-track"、水平轨道逐段填充动画。

type StepperOrientation = 'horizontal' | 'vertical';
type StepperDensity = 'compact' | 'balanced' | 'spacious';
type StepStatus = 'accent' | 'success' | 'warning' | 'error';
type StepProgress = 'completed' | 'active' | 'upcoming';

interface StepperContextValue {
  activeStep: number;
  orientation: StepperOrientation;
  density: StepperDensity;
  onStepClick?: (index: number) => void;
  stepCount: number;
}

const StepperContext = React.createContext<StepperContextValue | null>(null);

function useStepperContext(component: string): StepperContextValue {
  const context = React.useContext(StepperContext);
  if (context == null) {
    throw new Error(`${component} 必须放在 <Stepper> 内部（Kynthos Stepper）。`);
  }
  return context;
}

type StepperProps = {
  /** 当前步的 0 起索引；更早的步骤显示为已完成。 */
  activeStep: number;
  /** Step 元素。 */
  children: React.ReactNode;
  /** 横向或纵向排列，默认 horizontal。 */
  orientation?: StepperOrientation;
  /** 点击某一步时回调，启用非线性导航；每一步变为按钮。 */
  onStepClick?: (index: number) => void;
  /** 有序列表的可访问名，默认 "Progress"。 */
  label?: string;
  /** 所有步骤的间距档，默认 balanced。 */
  density?: StepperDensity;
  className?: string;
};

const densityGap: Record<StepperDensity, string> = {
  compact: 'k:gap-1',
  balanced: 'k:gap-2',
  spacious: 'k:gap-4',
};

function Stepper({
  activeStep,
  children,
  orientation = 'horizontal',
  onStepClick,
  label = 'Progress',
  density = 'balanced',
  className,
}: StepperProps) {
  const steps = React.Children.toArray(children);
  const value: StepperContextValue = {
    activeStep,
    orientation,
    density,
    onStepClick,
    stepCount: steps.length,
  };

  return (
    <StepperContext.Provider value={value}>
      <ol
        aria-label={label}
        className={cn(
          'kynthos-stepper k:flex k:min-w-0 k:list-none k:p-0',
          orientation === 'horizontal'
            ? cn('k:w-full k:flex-row k:items-start', densityGap[density])
            : cn('k:flex-col', densityGap[density]),
          className,
        )}
        data-density={density}
        data-orientation={orientation}
        data-slot="stepper"
      >
        {steps}
      </ol>
    </StepperContext.Provider>
  );
}

const indicatorSize: Record<StepperDensity, string> = {
  compact: 'k:size-5 k:text-2xs',
  balanced: 'k:size-6 k:text-xs',
  spacious: 'k:size-8 k:text-sm',
};

// 纵向连线对齐指示器圆心：行内边距 + 指示器半径（4+10 / 6+12 / 6+16）。
// top 是指示器下缘到步骤顶部的距离；gap 是相邻步骤之间的间距，
// 连线向下多伸出一段 gap，才能穿过步骤间距接到下一个指示器。
const verticalConnectorMetrics: Record<
  StepperDensity,
  { left: number; top: number; gap: number }
> = {
  compact: { left: 14, top: 24, gap: 4 },
  balanced: { left: 18, top: 30, gap: 8 },
  spacious: { left: 22, top: 38, gap: 16 },
};

const completedIndicatorClasses = 'k:bg-accent k:text-on-accent';
const activeIndicatorClasses = 'k:border-2 k:border-accent k:bg-surface k:text-accent-ink';
const upcomingIndicatorClasses = 'k:border k:border-line-control k:bg-surface k:text-ink-3';
const disabledIndicatorClasses = 'k:border k:border-line k:bg-inset k:text-ink-3';

const statusIndicatorClasses: Record<StepStatus, string> = {
  accent: 'k:border-accent k:text-accent-ink',
  success: 'k:border-success-ink k:text-success-ink',
  warning: 'k:border-warning-ink k:text-warning-ink',
  error: 'k:border-danger-ink k:text-danger-ink',
};

const focusRingClasses =
  'k:outline-none k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent';

type StepProps = {
  /** 0 起的步骤索引，必须与在 Stepper 中的顺序一致。 */
  step: number;
  /** 步骤名，必填。保持简短（"Payment" 而不是一句完整说明）。 */
  label: string;
  /** 标签下方的补充说明。 */
  description?: React.ReactNode;
  /** 语义色，只影响指示器颜色，不改变进度。 */
  status?: StepStatus;
  /** 'auto'（默认）完成显示勾、其余显示序号；'number' 恒显示序号；'none' 只留轨道；也可传自定义节点。 */
  indicator?: 'auto' | 'number' | 'none' | React.ReactNode;
  /** 禁用交互：可被 Tab 到并播报 disabled，但点击不回调。 */
  isDisabled?: boolean;
  /** 在标签后追加 "Optional" 提示。 */
  isOptional?: boolean;
  /** 标签行尾部内容（例如耗时、状态徽标）。 */
  endContent?: React.ReactNode;
  /** 单步间距覆盖。 */
  density?: StepperDensity;
  className?: string;
};

function resolveProgress(index: number, activeStep: number): StepProgress {
  if (index < activeStep) return 'completed';
  if (index === activeStep) return 'active';
  return 'upcoming';
}

function Step({
  step,
  label,
  description,
  status,
  indicator = 'auto',
  isDisabled = false,
  isOptional = false,
  endContent,
  density,
  className,
}: StepProps) {
  const context = useStepperContext('Step');
  const progress = resolveProgress(step, context.activeStep);
  const resolvedDensity = density ?? context.density;
  const isClickable = context.onStepClick != null;

  let indicatorContent: React.ReactNode = null;
  if (indicator === 'auto') {
    indicatorContent =
      progress === 'completed' ? (
        <Check className="k:size-3.5" strokeWidth={3} aria-hidden="true" />
      ) : (
        step + 1
      );
  } else if (indicator === 'number') {
    indicatorContent = step + 1;
  } else if (indicator !== 'none') {
    indicatorContent = indicator;
  }

  const indicatorClasses = cn(
    'kynthos-step-indicator k:flex k:shrink-0 k:items-center k:justify-center k:rounded-full k:font-medium k:tabular-nums',
    indicatorSize[resolvedDensity],
    isDisabled
      ? disabledIndicatorClasses
      : progress === 'completed'
        ? completedIndicatorClasses
        : progress === 'active'
          ? status
            ? cn('k:border-2 k:bg-surface', statusIndicatorClasses[status])
            : activeIndicatorClasses
          : upcomingIndicatorClasses,
  );

  const textBlock = (
    <div className="k:min-w-0">
      <div className="k:flex k:min-w-0 k:items-baseline k:gap-1.5">
        <span
          className={cn(
            'k:min-w-0 k:truncate k:text-sm k:font-medium',
            isDisabled ? 'k:text-ink-3' : progress === 'upcoming' ? 'k:text-ink-2' : 'k:text-ink',
          )}
        >
          {label}
        </span>
        {isOptional ? (
          <span className="k:shrink-0 k:text-2xs k:text-ink-3">Optional</span>
        ) : null}
        {endContent != null ? <span className="k:ml-auto k:shrink-0">{endContent}</span> : null}
      </div>
      {description != null ? (
        <p className="k:mt-0.5 k:text-xs k:leading-relaxed k:text-ink-3">{description}</p>
      ) : null}
    </div>
  );

  const indicatorNode =
    indicator !== 'none' ? (
      <span aria-hidden="true" className={indicatorClasses}>
        {indicatorContent}
      </span>
    ) : null;

  const connectorClasses = cn(
    'kynthos-step-connector',
    progress === 'completed' ? 'k:bg-accent' : 'k:bg-line',
  );

  const body =
    context.orientation === 'horizontal' ? (
      <div className="k:flex k:min-w-0 k:flex-col">
        <div className="k:flex k:items-center k:gap-2">
          {indicatorNode}
          {step < context.stepCount - 1 ? (
            <span aria-hidden="true" className={cn(connectorClasses, 'k:h-px k:min-w-3 k:flex-1')} />
          ) : null}
        </div>
        <div className="k:mt-1.5 k:min-w-0">{textBlock}</div>
      </div>
    ) : (
      <>
        <div className="k:flex k:min-w-0 k:items-start k:gap-3">
          {indicatorNode}
          <div className="k:min-w-0 k:flex-1 k:pt-0.5">{textBlock}</div>
        </div>
        {step < context.stepCount - 1 ? (
          <span
            aria-hidden="true"
            className={cn(connectorClasses, 'k:absolute k:w-px')}
            style={{
              left: `${verticalConnectorMetrics[resolvedDensity].left}px`,
              top: `${verticalConnectorMetrics[resolvedDensity].top}px`,
              bottom: `${-verticalConnectorMetrics[resolvedDensity].gap}px`,
            }}
          />
        ) : null}
      </>
    );

  return (
    <li
      aria-current={progress === 'active' ? 'step' : undefined}
      aria-disabled={isDisabled || undefined}
      className={cn(
        'kynthos-step k:relative k:min-w-0',
        context.orientation === 'horizontal' ? 'k:flex-1' : 'k:flex k:flex-col',
        className,
      )}
      data-disabled={isDisabled || undefined}
      data-progress={progress}
      data-slot="step"
      data-status={status}
    >
      {isClickable ? (
        <button
          className={cn(
            'k:flex k:w-full k:min-w-0 k:rounded-control k:text-left k:transition-colors k:duration-fast k:ease-out-strong k:hover:bg-hover k:motion-reduce:transition-none',
            resolvedDensity === 'compact' ? 'k:p-1' : 'k:p-1.5',
            isDisabled && 'k:cursor-not-allowed k:hover:bg-transparent',
            focusRingClasses,
          )}
          type="button"
          aria-disabled={isDisabled || undefined}
          data-disabled={isDisabled || undefined}
          onClick={() => {
            if (isDisabled) return;
            context.onStepClick?.(step);
          }}
        >
          {body}
        </button>
      ) : (
        <div className={resolvedDensity === 'compact' ? 'k:p-1' : 'k:p-1.5'}>{body}</div>
      )}
    </li>
  );
}

export { Step, Stepper };
export type { StepProps, StepperDensity, StepperOrientation, StepperProps, StepStatus };
