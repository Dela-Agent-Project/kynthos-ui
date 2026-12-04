import * as React from 'react';
import { cn } from '../../lib/cn';
import type {
  ItemSwipeActionVariant,
  ItemSwipeBehavior,
  SwipeAction,
  SwipeSide,
} from './createSwipe';

// 侧滑面板：位于行内容下方，动作按钮贴在行内起点/终点两侧。
// 只负责展示与点击，手势在 useSwipeAction 中；不导出到包公开面。
// 动作宽度固定，便于在没有布局测量的环境下计算阈值（测试与服务端）。

export const SWIPE_ACTION_WIDTH = 80;

const variantClasses: Record<ItemSwipeActionVariant, string> = {
  neutral: 'k:bg-fill k:text-ink',
  accent: 'k:bg-accent k:text-on-accent',
  destructive: 'k:bg-danger k:text-on-danger',
};

interface SwipeActionsLayerProps<Id extends string = string> {
  leading: ReadonlyArray<SwipeAction<Id>>;
  trailing: ReadonlyArray<SwipeAction<Id>>;
  swipeBehavior: ItemSwipeBehavior;
  /** 静止展开的一侧；null 表示收起。 */
  openSide: SwipeSide | null;
  /** reveal 展开时按钮可交互；commit 与收起时面板仅展示。 */
  isInteractive: boolean;
  onActivate: (action: SwipeAction<Id>, side: SwipeSide) => void;
  onKeyDown?: React.KeyboardEventHandler<HTMLDivElement>;
  leadingRef?: React.Ref<HTMLDivElement>;
  trailingRef?: React.Ref<HTMLDivElement>;
}

function ActionContent<Id extends string>({ action }: { action: SwipeAction<Id> }) {
  return (
    <>
      {action.icon != null ? (
        <span className="k:inline-flex k:shrink-0" aria-hidden="true">
          {action.icon}
        </span>
      ) : null}
      <span className="k:text-xs k:font-medium">{action.label}</span>
    </>
  );
}

function SwipeActionsLayer<Id extends string = string>({
  leading,
  trailing,
  swipeBehavior,
  openSide,
  isInteractive,
  onActivate,
  onKeyDown,
  leadingRef,
  trailingRef,
}: SwipeActionsLayerProps<Id>) {
  const hasLeading = leading.length > 0;
  const hasTrailing = trailing.length > 0;

  if (!hasLeading && !hasTrailing) {
    return null;
  }

  const renderAction = (action: SwipeAction<Id>, index: number, side: SwipeSide) => {
    const variant = action.variant ?? 'accent';
    const content = <ActionContent action={action} />;

    // commit 面板只是展示：用 span 而不是伪造按钮。
    if (swipeBehavior === 'commit') {
      return (
        <span
          key={action.id}
          className={cn(
            'k:inline-flex k:h-full k:flex-col k:items-center k:justify-center k:gap-1 k:px-2',
            variantClasses[variant],
            action.isDisabled && 'k:opacity-50',
          )}
          data-action-id={action.id}
          data-index={index}
          data-slot="swipe-action"
          data-variant={variant}
          aria-hidden="true"
          style={{ width: SWIPE_ACTION_WIDTH }}
        >
          {content}
        </span>
      );
    }

    return (
      <button
        key={action.id}
        type="button"
        className={cn(
          'kynthos-swipe-action k:inline-flex k:h-full k:flex-col k:items-center k:justify-center k:gap-1 k:px-2 k:text-center k:outline-none k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:-outline-offset-2 k:focus-visible:outline-accent k:disabled:cursor-not-allowed k:disabled:opacity-50',
          variantClasses[variant],
        )}
        data-action-id={action.id}
        data-index={index}
        data-slot="swipe-action"
        data-variant={variant}
        disabled={action.isDisabled}
        onClick={() => onActivate(action, side)}
        aria-label={action.label}
        style={{ width: SWIPE_ACTION_WIDTH }}
      >
        {content}
      </button>
    );
  };

  return (
    <div
      className="kynthos-swipe-actions-layer k:pointer-events-none k:absolute k:inset-0 k:select-none"
      data-open-side={openSide ?? undefined}
      data-slot="swipe-actions-layer"
      inert={!isInteractive}
      aria-hidden={!isInteractive}
      onKeyDown={onKeyDown}
    >
      {hasLeading ? (
        <div
          ref={leadingRef}
          className="kynthos-swipe-panel k:pointer-events-auto k:absolute k:inset-y-0 k:start-0 k:flex"
          data-side="leading"
          data-slot="swipe-panel"
          // 只让当前展开的一侧进入焦点顺序；另一侧虽然视觉上在行内容下面，
          // 不能被 Tab 到，也不该被读屏读到。
          inert={openSide !== 'leading'}
          aria-hidden={openSide !== 'leading'}
        >
          {/* 数组约定“最外层在最后”：leading 面板从行内起点向外排，
              因此反转 DOM 顺序，让最后声明的动作离内容最远。 */}
          {[...leading].reverse().map((action, index) => renderAction(action, index, 'leading'))}
        </div>
      ) : null}
      {hasTrailing ? (
        <div
          ref={trailingRef}
          className="kynthos-swipe-panel k:pointer-events-auto k:absolute k:inset-y-0 k:end-0 k:flex"
          data-side="trailing"
          data-slot="swipe-panel"
          inert={openSide !== 'trailing'}
          aria-hidden={openSide !== 'trailing'}
        >
          {trailing.map((action, index) => renderAction(action, index, 'trailing'))}
        </div>
      ) : null}
    </div>
  );
}

export { SwipeActionsLayer };
export type { SwipeActionsLayerProps };
