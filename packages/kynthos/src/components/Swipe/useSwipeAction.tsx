import * as React from 'react';
import {
  readSwipe,
  type ItemSwipeBehavior,
  type Swipe,
  type SwipeAction,
  type SwipeSide,
} from './createSwipe';
import { SWIPE_ACTION_WIDTH, SwipeActionsLayer } from './SwipeActionsLayer';

// 把 createSwipe 的定义接到一行 DOM 上：手势、阈值、打开/关闭、
// 受控 open 与动作回调。返回的 rowProps 展开到行内容元素上，
// layer 渲染为行内容的兄弟节点（外层容器负责 relative + overflow-hidden）。
//
// 方向：用逻辑偏移记录（正值 = 内容向行内终点移动）。RTL 下物理位移取反，
// 因此向左拖会展开 leading，与读写方向一致。
// 手势只使用 Pointer Events：鼠标、触摸、手写笔同一套代码。

const AXIS_LOCK_DISTANCE = 6;
const FLICK_DISTANCE = 24;
const FLICK_VELOCITY = 0.5;
const CONFIRM_RATIO = 0.9;
const OPEN_RATIO = 0.5;
const FALLBACK_ROW_WIDTH = 320;
const ROW_FOCUSABLE_SELECTOR =
  'a[href], button, input, textarea, select, [tabindex]:not([tabindex="-1"])';

type TextDirection = 'ltr' | 'rtl';

function resolveDirection(element: HTMLElement): TextDirection {
  const explicit = element.closest('[dir]')?.getAttribute('dir');
  if (explicit === 'rtl') return 'rtl';
  if (explicit === 'ltr') return 'ltr';
  if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
    if (window.getComputedStyle(element).direction === 'rtl') return 'rtl';
  }
  return 'ltr';
}

// 关闭后把焦点交回行内容里的第一个可聚焦元素；没有时不强行移动焦点。
function focusRowContent(row: HTMLElement | null): void {
  row?.querySelector<HTMLElement>(ROW_FOCUSABLE_SELECTOR)?.focus();
}

interface PointerStart {
  x: number;
  y: number;
  time: number;
  offset: number;
  side: SwipeSide | null;
  axis: 'x' | 'y' | null;
}

export interface UseSwipeActionOptions {
  /** 行的标识，原样传给每个 onActivate。 */
  itemKey?: string | number;
  /** 受控打开状态；不传时由手势管理。 */
  hasOpen?: boolean;
  /** 受控打开时展示哪一侧；默认 trailing，没有 trailing 时用 leading。 */
  openSide?: SwipeSide;
  /** 打开/关闭状态变化；受控时仍然调用。 */
  onOpenChange?: (isOpen: boolean, side: SwipeSide | null) => void;
  /** 禁用整行的侧滑与动作。 */
  isDisabled?: boolean;
}

export interface UseSwipeActionReturn<Id extends string = string> {
  /** 行内容元素的 ref；必须挂到 rowProps 所在的元素上。 */
  rowRef: (node: HTMLElement | null) => void;
  /** 展开到行内容元素上的手势与键盘属性。 */
  rowProps: React.HTMLAttributes<HTMLElement>;
  /** 行内容的位移与过渡；与 rowProps 分开，避免被调用方的 style 覆盖。 */
  rowStyle: React.CSSProperties;
  /** 动作面板，渲染为行内容的兄弟节点。 */
  layer: React.ReactNode;
  /** 当前是否静止展开。 */
  isOpen: boolean;
  /** 静止展开的一侧。 */
  openSide: SwipeSide | null;
  /** 打开指定一侧。 */
  open: (side: SwipeSide) => void;
  /** 关闭。 */
  close: () => void;
  leading: ReadonlyArray<SwipeAction<Id>>;
  trailing: ReadonlyArray<SwipeAction<Id>>;
  swipeBehavior: ItemSwipeBehavior;
}

// 同一页面可能有多行同时展开（例如受控示例）。document 上的 Escape 只能由
// 最近展开的那一行响应，否则先注册的行会把事件吃掉，用户正在操作的行反而
// 关不掉。用一个小栈记录展开顺序；关闭或卸载时把对应行移出。
const openSwipeStack: object[] = [];

/**
 * 把 createSwipe 的动作接到一行元素上。
 *
 * @example
 * const swipe = createSwipe({ trailing: [{ id: 'archive', label: 'Archive', onActivate }] });
 * function Row({ message }) {
 *   const s = useSwipeAction(swipe, { itemKey: message.id });
 *   return (
 *     <li className="k:relative k:overflow-hidden">
 *       <div ref={s.rowRef} {...s.rowProps} style={s.rowStyle}>…</div>
 *       {s.layer}
 *     </li>
 *   );
 * }
 */
export function useSwipeAction<Id extends string = string>(
  swipe: Swipe<Id>,
  options: UseSwipeActionOptions = {},
): UseSwipeActionReturn<Id> {
  const { itemKey, hasOpen, openSide: openSideProp, onOpenChange, isDisabled = false } = options;
  const definition = readSwipe(swipe);
  const leading: ReadonlyArray<SwipeAction<Id>> = definition?.leading ?? [];
  const trailing: ReadonlyArray<SwipeAction<Id>> = definition?.trailing ?? [];
  const swipeBehavior: ItemSwipeBehavior = definition?.swipeBehavior ?? 'reveal';
  const leadingWidth = leading.length * SWIPE_ACTION_WIDTH;
  const trailingWidth = trailing.length * SWIPE_ACTION_WIDTH;
  const hasLeading = leading.length > 0;
  const hasTrailing = trailing.length > 0;

  const [internalOpenSide, setInternalOpenSide] = React.useState<SwipeSide | null>(null);
  const [offset, setOffset] = React.useState(0);
  const [isDragging, setIsDragging] = React.useState(false);
  const [isRemoved, setIsRemoved] = React.useState(false);
  const [removedSide, setRemovedSide] = React.useState<SwipeSide>('trailing');
  const [direction, setDirection] = React.useState<TextDirection>('ltr');

  const rowElementRef = React.useRef<HTMLElement | null>(null);
  const rowWidthRef = React.useRef(FALLBACK_ROW_WIDTH);
  const offsetRef = React.useRef(0);
  const directionRef = React.useRef<TextDirection>('ltr');
  const startRef = React.useRef<PointerStart | null>(null);
  const suppressClickRef = React.useRef(false);
  const instanceRef = React.useRef<object>({});
  const wasOpenRef = React.useRef(false);
  const disabledRef = React.useRef(isDisabled);
  disabledRef.current = isDisabled;

  const defaultOpenSide: SwipeSide | null = hasTrailing ? 'trailing' : hasLeading ? 'leading' : null;
  const effectiveOpenSide: SwipeSide | null =
    hasOpen === undefined
      ? internalOpenSide
      : hasOpen
        ? (openSideProp ?? defaultOpenSide)
        : null;
  const isOpen = effectiveOpenSide !== null && !isRemoved;

  const emitOpenChange = React.useCallback(
    (nextIsOpen: boolean, side: SwipeSide | null) => {
      onOpenChange?.(nextIsOpen, side);
    },
    [onOpenChange],
  );

  const open = React.useCallback(
    (side: SwipeSide) => {
      if (disabledRef.current) return;
      const actions = side === 'leading' ? leading : trailing;
      if (actions.length === 0) return;
      if (hasOpen === undefined) setInternalOpenSide(side);
      emitOpenChange(true, side);
    },
    [hasOpen, leading, trailing, emitOpenChange],
  );

  const close = React.useCallback(() => {
    if (hasOpen === undefined) setInternalOpenSide(null);
    emitOpenChange(false, null);
  }, [hasOpen, emitOpenChange]);
  const closeRef = React.useRef(close);
  closeRef.current = close;

  const rowRef = React.useCallback((node: HTMLElement | null) => {
    rowElementRef.current = node;
    if (node != null) {
      const nextDirection = resolveDirection(node);
      directionRef.current = nextDirection;
      setDirection(nextDirection);
      const width = node.getBoundingClientRect().width;
      if (width > 0) rowWidthRef.current = width;
    }
  }, []);

  const updateOffset = React.useCallback((next: number) => {
    offsetRef.current = next;
    setOffset(next);
  }, []);

  // 静止状态与受控状态同步位移；拖动期间让位给手势。
  React.useEffect(() => {
    if (isDragging) return;
    if (isRemoved) {
      const rowWidth = rowWidthRef.current || FALLBACK_ROW_WIDTH;
      updateOffset(
        removedSide === 'leading' ? rowWidth + leadingWidth : -(rowWidth + trailingWidth),
      );
      return;
    }
    if (effectiveOpenSide === 'leading') updateOffset(leadingWidth);
    else if (effectiveOpenSide === 'trailing') updateOffset(-trailingWidth);
    else updateOffset(0);
  }, [
    isDragging,
    isRemoved,
    removedSide,
    effectiveOpenSide,
    leadingWidth,
    trailingWidth,
    updateOffset,
  ]);

  const activate = React.useCallback(
    (action: SwipeAction<Id>, side: SwipeSide) => {
      if (disabledRef.current || action.isDisabled) return;
      action.onActivate({ id: action.id, itemKey });
      if (action.hasRemoval) {
        setRemovedSide(side);
        setIsRemoved(true);
        if (hasOpen === undefined) setInternalOpenSide(null);
        emitOpenChange(false, null);
        return;
      }
      close();
    },
    [close, emitOpenChange, hasOpen, itemKey],
  );

  const handlePointerDown = (event: React.PointerEvent<HTMLElement>) => {
    if (isDisabled || isRemoved || isDragging) return;
    if (!hasLeading && !hasTrailing) return;
    if (event.button !== 0) return;
    const nextDirection = resolveDirection(event.currentTarget);
    directionRef.current = nextDirection;
    setDirection(nextDirection);
    startRef.current = {
      x: event.clientX,
      y: event.clientY,
      time: Date.now(),
      offset: offsetRef.current,
      side: effectiveOpenSide,
      axis: null,
    };
    suppressClickRef.current = false;
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // jsdom 没有指针捕获；浏览器里失败也不影响后续 move/up。
    }
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLElement>) => {
    const start = startRef.current;
    if (start == null || isDisabled || isRemoved) return;
    const physicalDelta = event.clientX - start.x;
    const delta = directionRef.current === 'rtl' ? -physicalDelta : physicalDelta;
    const deltaY = event.clientY - start.y;
    if (start.axis == null) {
      if (Math.abs(delta) < AXIS_LOCK_DISTANCE && Math.abs(deltaY) < AXIS_LOCK_DISTANCE) return;
      start.axis = Math.abs(delta) >= Math.abs(deltaY) ? 'x' : 'y';
      if (start.axis === 'x') setIsDragging(true);
    }
    if (start.axis !== 'x') return;
    if (event.cancelable) event.preventDefault();
    const next = Math.max(-trailingWidth, Math.min(leadingWidth, start.offset + delta));
    updateOffset(next);
  };

  const settle = () => {
    const start = startRef.current;
    startRef.current = null;
    if (start == null || isDisabled) {
      setIsDragging(false);
      return;
    }
    if (start.axis !== 'x') {
      setIsDragging(false);
      return;
    }
    setIsDragging(false);
    // 拖动结束后紧跟的 click 不应命中行内容。
    suppressClickRef.current = true;

    const currentOffset = offsetRef.current;
    const delta = currentOffset - start.offset;
    const side: SwipeSide =
      delta === 0
        ? (start.side ?? (hasTrailing ? 'trailing' : 'leading'))
        : delta > 0
          ? 'leading'
          : 'trailing';
    const actions = side === 'leading' ? leading : trailing;
    const width = side === 'leading' ? leadingWidth : trailingWidth;
    const distance = Math.abs(currentOffset);
    const startedOpenOnSide = start.side === side;
    const velocity = delta / Math.max(1, Date.now() - start.time);
    const isFullSwipe = width > 0 && distance >= width * CONFIRM_RATIO;
    const outermost = actions[actions.length - 1];
    // reveal：一侧只有一个动作时全滑触发；多个动作只有从展开状态拖动才触发。
    // commit：只有单动作侧全滑触发。
    const canConfirm =
      outermost != null &&
      (swipeBehavior === 'commit' ? actions.length === 1 : actions.length === 1 || startedOpenOnSide);

    if (isFullSwipe && canConfirm && outermost != null) {
      activate(outermost, side);
      return;
    }

    const isFlick =
      Math.abs(delta) > FLICK_DISTANCE &&
      Math.abs(velocity) > FLICK_VELOCITY &&
      Math.sign(delta) === Math.sign(currentOffset);
    // commit 不静止展开：未确认时一律关闭。
    const shouldOpen =
      swipeBehavior === 'reveal' && width > 0 && (distance >= width * OPEN_RATIO || isFlick);
    if (shouldOpen) open(side);
    else close();
  };

  const handlePointerUp = () => settle();
  const handlePointerCancel = () => {
    startRef.current = null;
    setIsDragging(false);
    close();
  };

  const handleClickCapture = (event: React.MouseEvent<HTMLElement>) => {
    if (!suppressClickRef.current) return;
    suppressClickRef.current = false;
    event.preventDefault();
    event.stopPropagation();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key !== 'Escape' || effectiveOpenSide === null) return;
    event.preventDefault();
    close();
    focusRowContent(rowElementRef.current);
  };

  // 拖拽展开后焦点通常不在行内容里（行内容没有可聚焦元素，或者指针操作
  // 让焦点留在页面其他位置），所以只在行上监听 Escape 不够。打开期间在
  // document 上补一个监听，且只让最近展开的行响应；行内 keydown 已经处理
  // 过的按 defaultPrevented 跳过。
  React.useEffect(() => {
    const instance = instanceRef.current;
    const removeFromStack = () => {
      const index = openSwipeStack.indexOf(instance);
      if (index >= 0) openSwipeStack.splice(index, 1);
    };
    if (!isOpen || isDisabled) {
      wasOpenRef.current = false;
      removeFromStack();
      return;
    }
    if (!wasOpenRef.current) {
      wasOpenRef.current = true;
      removeFromStack();
      openSwipeStack.push(instance);
    }
    const handleDocumentKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      if (openSwipeStack[openSwipeStack.length - 1] !== instance) return;
      event.preventDefault();
      // 焦点原本在行外时不抢焦点，避免按 Esc 后把用户带到某一行。
      const focusWasInside = rowElementRef.current?.contains(event.target as Node) ?? false;
      closeRef.current();
      if (focusWasInside) focusRowContent(rowElementRef.current);
    };
    document.addEventListener('keydown', handleDocumentKeyDown);
    return () => {
      document.removeEventListener('keydown', handleDocumentKeyDown);
      removeFromStack();
      // StrictMode 会 mount → cleanup → mount 重跑 effect；复位后第二次 setup
      // 才能把行重新压进栈。
      wasOpenRef.current = false;
    };
  }, [isOpen, isDisabled]);

  const physicalOffset = direction === 'rtl' ? -offset : offset;
  const rowStyle: React.CSSProperties = {
    transform: `translateX(${physicalOffset}px)`,
    transition: isDragging
      ? 'none'
      : 'transform var(--kynthos-duration-slow) var(--kynthos-ease-out-strong)',
    touchAction: 'pan-y',
    willChange: 'transform',
  };

  const rowProps: React.HTMLAttributes<HTMLElement> = {
    onPointerDown: handlePointerDown,
    onPointerMove: handlePointerMove,
    onPointerUp: handlePointerUp,
    onPointerCancel: handlePointerCancel,
    onClickCapture: handleClickCapture,
    onKeyDown: handleKeyDown,
    'data-swipe-open': effectiveOpenSide ?? undefined,
    'data-swipe-disabled': isDisabled || undefined,
    'data-swipe-removed': isRemoved || undefined,
  } as React.HTMLAttributes<HTMLElement>;

  const layer =
    hasLeading || hasTrailing ? (
      <SwipeActionsLayer
        leading={leading}
        trailing={trailing}
        swipeBehavior={swipeBehavior}
        openSide={effectiveOpenSide}
        isInteractive={swipeBehavior === 'reveal' && isOpen && !isDisabled}
        onActivate={(action, side) => activate(action, side)}
        onKeyDown={handleKeyDown}
      />
    ) : null;

  return {
    rowRef,
    rowProps,
    rowStyle,
    layer,
    isOpen,
    openSide: effectiveOpenSide,
    open,
    close,
    leading,
    trailing,
    swipeBehavior,
  };
}
