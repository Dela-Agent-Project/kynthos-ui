import type { ReactNode } from 'react';

// 列表行的侧滑动作：与 astryx 的公开面同名（createSwipe + SwipeAction /
// CreateSwipeOptions），但手势、动画和面板由本目录自己的实现承担，不搬
// astryx 的 StyleX 与 gesture recognizer。
//
// 设计边界：
// - createSwipe 是纯函数，可在模块作用域定义，也可在服务端调用；
// - Swipe 值只携带动作定义（不可枚举的 Symbol），渲染与手势在
//   useSwipeAction / SwipeActionsLayer 中完成；
// - 触摸与鼠标统一走 Pointer Events，不依赖第三方手势库。

/** 动作的视觉语气：普通、强调、危险。不是状态集合。 */
export type ItemSwipeActionVariant = 'neutral' | 'accent' | 'destructive';

/** 一个动词（动作）。所有字段在 gesture 开始前已知，可定义在模块作用域。 */
export interface SwipeAction<Id extends string = string> {
  /** 动作标识，onActivate 原样带回。 */
  id: Id;
  /** 动作名，也是静止展开时按钮的可访问名。 */
  label: string;
  /** 渲染在标签上方的图标。 */
  icon?: ReactNode;
  /**
   * 点击静止的动作、全滑加速或 commit 释放时调用。行滑出时（全滑、commit、
   * 带 hasRemoval 的点击）在内容离开盒子后调用。itemKey 来自调用方。
   */
  onActivate: (event: { id: Id; itemKey: string | number | undefined }) => void;
  /** 禁用该动作；全滑不会确认一个禁用的最外层动作。 */
  isDisabled?: boolean;
  /** @default 'accent' */
  variant?: ItemSwipeActionVariant;
  /**
   * 动作触发后行保持滑出，而不是弹回。只表示这一点：不承诺调用方删除行。
   * @default false
   */
  hasRemoval?: boolean;
}

/**
 * `reveal`：释放时按速度和半宽决定展开或关闭；展开后每个动作是真实按钮；
 * 快速轻扫不会触发动作。`commit`：超过确认点的释放把行滑出并触发该侧唯一的
 * 动作；不静止展开，面板只是展示。
 */
export type ItemSwipeBehavior = 'reveal' | 'commit';

/** 两侧的动作与行为。leading 由向行内终点方向的拖动展开，trailing 反之。 */
export interface CreateSwipeOptions<Id extends string = string> {
  /** 向行内终点方向（LTR 向右）拖动展开的动作，最外层在最后。 */
  leading?: ReadonlyArray<SwipeAction<Id>>;
  /** 向行内起点方向（LTR 向左）拖动展开的动作，最外层在最后。 */
  trailing?: ReadonlyArray<SwipeAction<Id>>;
  /** @default 'reveal' */
  swipeBehavior?: ItemSwipeBehavior;
}

/** 已配置的侧滑动作；只由 createSwipe 创建并传给 useSwipeAction。 */
export interface Swipe<Id extends string = string> {
  /** 永不存在的品牌字段，让类型携带动作 id。 */
  readonly '@kynthos/ui/swipe/v1'?: never;
  /** 动作 id，仅供类型推导，运行时不存在。 */
  readonly '@kynthos/ui/swipe/ids'?: Id;
}

/** 动作所在的一侧。 */
export type SwipeSide = 'leading' | 'trailing';

/** createSwipe 的内部定义，useSwipeAction 通过 Symbol 读取。 */
interface SwipeDefinition<Id extends string = string> {
  readonly leading: ReadonlyArray<SwipeAction<Id>>;
  readonly trailing: ReadonlyArray<SwipeAction<Id>>;
  readonly swipeBehavior: ItemSwipeBehavior;
}

// 同一个 key 由 Symbol.for 生成，包的副本之间也能互相识别。
const SWIPE_DEFINITION = Symbol.for('@kynthos/ui/swipe/definition');

interface HostedSwipe {
  readonly [SWIPE_DEFINITION]?: SwipeDefinition;
}

/** 读取 Swipe 值里的定义；不是 createSwipe 创建的值返回 null（内部使用）。 */
export function readSwipe<Id extends string = string>(
  swipe: Swipe<Id>,
): SwipeDefinition<Id> | null {
  return ((swipe as HostedSwipe)[SWIPE_DEFINITION] as SwipeDefinition<Id> | undefined) ?? null;
}

function warnCommitWithSeveralActions(): void {
  if (typeof process === 'undefined' || process.env.NODE_ENV !== 'production') {
    console.warn(
      '[Kynthos] createSwipe: `swipeBehavior: "commit"` 在一侧有两个或更多动作时不会触发任何动作。请让 commit 侧只保留一个动作，或改用 `"reveal"`。',
    );
  }
}

/**
 * 生成一行的侧滑动作定义。纯函数，不做 DOM 操作；可在模块作用域调用，
 * 也可在服务端调用。配合 `useSwipeAction(swipe, { itemKey })` 渲染。
 *
 * @example
 * const mailSwipe = createSwipe({
 *   trailing: [
 *     { id: 'archive', label: 'Archive', onActivate: ({ itemKey }) => archive(itemKey) },
 *     { id: 'delete', label: 'Delete', onActivate: ({ itemKey }) => remove(itemKey), variant: 'destructive', hasRemoval: true },
 *   ],
 * });
 */
export function createSwipe<const Id extends string>(
  options: CreateSwipeOptions<Id>,
): Swipe<Id> {
  const leading = Object.freeze([...(options.leading ?? [])]);
  const trailing = Object.freeze([...(options.trailing ?? [])]);
  const swipeBehavior = options.swipeBehavior ?? 'reveal';
  if (swipeBehavior === 'commit' && (leading.length > 1 || trailing.length > 1)) {
    warnCommitWithSeveralActions();
  }
  const definition: SwipeDefinition<Id> = Object.freeze({
    leading,
    trailing,
    swipeBehavior,
  });
  return Object.freeze(
    Object.defineProperty({}, SWIPE_DEFINITION, { value: definition }),
  ) as Swipe<Id>;
}
