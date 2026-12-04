import {
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import { cn } from '../../lib/cn';

// Resizable 只渲染那根可拖拽的分隔线。两个面板、外层 flex 容器与面板尺寸都由
// 调用方持有：组件不 import 别的组件，也不替面板画底色，所以它能插进任何
// row / column 布局，而“面板长什么样”留给使用方。动态像素尺寸用内联样式写在
// 面板上（style={{ width: value }}）是允许的，因为它每次渲染都在变；静态样式
// 仍走 token 类。
//
// 方向词汇以分隔线本身为准，与 aria-orientation 一致：
// - vertical   竖线，左右拖动改宽度，cursor-col-resize；
// - horizontal 横线，上下拖动改高度，cursor-row-resize。
// astryx 的 direction 描述的是布局方向（语义与线相反），这里换成本体方向，
// 让 props、aria-orientation 与 cursor 三者同名，调用方不用记一层映射。
//
// 热区 24px、视觉线 1px：根元素横跨 24px，用负外边距把布局占位收回到 8px，
// 指针在线两侧各 8px 的透明区域都能抓住它，但面板之间只让出 8px。焦点环画在
// 24px 的根盒上，比 1px 线明显得多。线本身是独立元素（resizable-line），
// 不靠伪元素，主题和测试都能直接命中。
//
// 受控：value 永远来自父级，拖动只通过 onValueChange 回报，本组件不保存拖动
// 中的值，只保存“是否正在拖”与起点（用来算 delta）。父级若要持久化，应该在
// onResizingChange(false) 时保存一次，而不是每个 pointermove 都写存储。
//
// 指针：只接受 primary + 主键；pointerdown 记录起点并 setPointerCapture，
// 这样指针移出控件甚至窗口，pointermove 仍然回到这里。pointerup /
// pointercancel / lostpointercapture 三个出口都可能到达，结束逻辑幂等，
// onResizingChange(false) 每次拖拽只调用一次。
//
// 值：aria-valuenow 与所有计算都从 clamp 后的值出发。受控值越界时对外只报告
// clamp 值，不会把越界值原样写进 ARIA；下一次键盘或指针操作也从 clamp 值继续。

type ResizableOrientation = 'vertical' | 'horizontal';

type ResizableProps = Omit<ComponentProps<'div'>, 'onChange' | 'defaultValue'> & {
  /** 必填的可访问名，例如 “Resize sidebar”。 */
  label: string;
  /** 被调整的主面板 id；写入 aria-controls，让读屏知道分隔线控制哪块区域。 */
  controlsId: string;
  /** 受控尺寸（像素）；越界时渲染与 ARIA 使用 clamp 后的值。 */
  value: number;
  /** 允许的最小值。 */
  min: number;
  /** 允许的最大值；要求 min <= max。 */
  max: number;
  /** 分隔线方向：vertical 是竖线、调宽度；horizontal 是横线、调高度。 */
  orientation?: ResizableOrientation;
  /** 指针拖动与键盘调整时持续回调，参数已经 clamp。 */
  onValueChange: (value: number) => void;
  /** 指针拖拽开始 / 结束时各调用一次，用于持久化。键盘调整不触发。 */
  onResizingChange?: (resizing: boolean) => void;
  /** 双击回到该值（clamp 后回调）；省略时双击不做事。受控组件没有“默认值”，故不叫 defaultValue。 */
  resetValue?: number;
  /** 键盘方向键步长；PageUp/PageDown 走十倍。必须为正，默认 20。 */
  step?: number;
  /** 禁用后指针、键盘与双击都不改值，但保留 Tab 焦点以朗读 aria-disabled。 */
  disabled?: boolean;
  className?: string;
};

// 非有限数（NaN/Infinity）回退到 min，避免把 NaN 写进 ARIA；其余值夹进
// min..max。min > max 是调用方的错误输入，按原顺序夹取（结果会是 max）。
function clampSize(size: number, min: number, max: number) {
  const finite = Number.isFinite(size) ? size : min;
  return Math.min(max, Math.max(min, finite));
}

function Resizable({
  label,
  controlsId,
  value,
  min,
  max,
  orientation = 'vertical',
  onValueChange,
  onResizingChange,
  resetValue,
  step = 20,
  disabled = false,
  className,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onLostPointerCapture,
  onKeyDown,
  onDoubleClick,
  ...props
}: ResizableProps) {
  const vertical = orientation === 'vertical';
  const keyboardStep = Number.isFinite(step) && step > 0 ? step : 20;
  const current = clampSize(value, min, max);
  const [isResizing, setIsResizing] = useState(false);
  const gesture = useRef<{
    pointerId: number;
    position: number;
    size: number;
  } | null>(null);

  // 三个出口共用：只有确实有一次进行中的拖拽才结束，重复调用不再触发回调。
  const endGesture = () => {
    if (gesture.current === null) return;
    gesture.current = null;
    setIsResizing(false);
    onResizingChange?.(false);
  };

  const valueText = current === 1 ? '1 pixel' : `${current} pixels`;

  return (
    <div
      {...props}
      role="separator"
      // disabled 也保留 Tab：让键盘与读屏用户能到达它并听到 aria-disabled。
      tabIndex={0}
      aria-label={label}
      aria-controls={controlsId}
      aria-orientation={orientation}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={current}
      aria-valuetext={valueText}
      aria-disabled={disabled || undefined}
      data-slot="resizable"
      data-orientation={orientation}
      data-disabled={disabled || undefined}
      data-resizing={isResizing || undefined}
      className={cn(
        'kynthos-resizable k:group/resizable k:relative k:flex k:shrink-0 k:touch-none k:select-none k:items-center k:justify-center k:self-stretch k:outline-none k:transition-colors k:duration-fast k:ease-out-strong k:motion-reduce:transition-none',
        'k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent',
        vertical
          ? 'k:-mx-2 k:w-6 k:cursor-col-resize'
          : 'k:-my-2 k:h-6 k:cursor-row-resize',
        disabled && 'k:cursor-not-allowed',
        className,
      )}
      onPointerDown={(event: PointerEvent<HTMLDivElement>) => {
        onPointerDown?.(event);
        // 只认 primary 指针的主键；正在拖时再来一个 pointerdown（例如第二根
        // 手指）不再重置起点，保证一次拖拽只有一对 resizing 回调。
        if (
          disabled ||
          !event.isPrimary ||
          event.button !== 0 ||
          gesture.current !== null
        ) {
          return;
        }
        // 点击分隔线后焦点留在它身上，松开鼠标就能继续用方向键微调。
        event.currentTarget.focus();
        event.currentTarget.setPointerCapture(event.pointerId);
        gesture.current = {
          pointerId: event.pointerId,
          position: vertical ? event.clientX : event.clientY,
          size: current,
        };
        setIsResizing(true);
        onResizingChange?.(true);
      }}
      onPointerMove={(event: PointerEvent<HTMLDivElement>) => {
        onPointerMove?.(event);
        const start = gesture.current;
        // disabled 在拖拽中途被切为 true 时停止跟随，但拖拽状态仍等
        // pointerup / cancel 正常收尾，避免 resizing 卡在 true。
        if (
          start === null ||
          disabled ||
          !event.isPrimary ||
          event.pointerId !== start.pointerId
        ) {
          return;
        }
        const position = vertical ? event.clientX : event.clientY;
        onValueChange(
          clampSize(start.size + position - start.position, min, max),
        );
      }}
      onPointerUp={(event: PointerEvent<HTMLDivElement>) => {
        onPointerUp?.(event);
        const start = gesture.current;
        if (start === null || event.pointerId !== start.pointerId) return;
        // 主动释放会再触发 lostpointercapture；endGesture 幂等，只结束一次。
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId);
        }
        endGesture();
      }}
      onPointerCancel={(event: PointerEvent<HTMLDivElement>) => {
        onPointerCancel?.(event);
        endGesture();
      }}
      onLostPointerCapture={(event: PointerEvent<HTMLDivElement>) => {
        onLostPointerCapture?.(event);
        endGesture();
      }}
      onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
        onKeyDown?.(event);
        if (disabled) return;
        const coarse = keyboardStep * 10;
        let next: number | undefined;
        if (event.key === 'Home') {
          next = min;
        } else if (event.key === 'End') {
          next = max;
        } else if (vertical && event.key === 'ArrowRight') {
          next = current + keyboardStep;
        } else if (vertical && event.key === 'ArrowLeft') {
          next = current - keyboardStep;
        } else if (!vertical && event.key === 'ArrowDown') {
          next = current + keyboardStep;
        } else if (!vertical && event.key === 'ArrowUp') {
          next = current - keyboardStep;
        } else if (event.key === 'PageUp') {
          next = current + coarse;
        } else if (event.key === 'PageDown') {
          next = current - coarse;
        }
        if (next === undefined) return;
        event.preventDefault();
        onValueChange(clampSize(next, min, max));
      }}
      onDoubleClick={(event) => {
        onDoubleClick?.(event);
        if (disabled || resetValue === undefined) return;
        onValueChange(clampSize(resetValue, min, max));
      }}
    >
      {/* 1px 的视觉线。pointer-events-none 让按下事件始终落在根元素上，
          aria-hidden 让读屏只面对一个带值的 separator。 */}
      <span
        aria-hidden="true"
        data-slot="resizable-line"
        className={cn(
          'k:pointer-events-none k:block k:transition-colors k:duration-fast k:ease-out-strong k:motion-reduce:transition-none',
          vertical ? 'k:h-full k:w-px' : 'k:h-px k:w-full',
          disabled
            ? 'k:bg-line-control'
            : isResizing
              ? 'k:bg-accent'
              : 'k:bg-line-control k:group-hover/resizable:bg-ink-3 k:group-focus-visible/resizable:bg-accent',
        )}
      />
    </div>
  );
}

export { Resizable };
export type { ResizableProps, ResizableOrientation };
