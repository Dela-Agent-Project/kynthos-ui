import { useId, useRef } from 'react';
import { cn } from '../../lib/cn';
import { Button } from '../Button/Button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '../Dialog/Dialog';

// 组合型组件（AGENTS.md 第 2 节登记例外）：Dialog + Button。
// 实现 WAI-ARIA APG Alert Dialog 模式：
// - role="alertdialog"，标题走 aria-labelledby，后果说明走 aria-describedby；
// - 打开后焦点落在 Cancel（最不具破坏性的出口），Esc 等价于取消；
// - 点遮罩不关闭（onInteractOutside 阻止默认）；
// - 不渲染右上角 X，只保留 Cancel 与确认两个出口；
// - ≤640px 时确认按钮在 Cancel 上方且两者撑满宽度，>640px 时横向右对齐。
//
// v1 未做：命令式 useImperativeAlertDialog、触屏“整组按钮跟手”的高亮、
// 打开/关闭的缩放动画与 isInline 内联预览。确认动作不会自动关闭——调用方在
// 异步动作完成后自己调 onOpenChange(false)，期间用 isActionLoading 保持打开。

type AlertDialogActionVariant = 'danger' | 'primary' | 'secondary' | 'outline' | 'ghost';

type AlertDialogProps = {
  /** 受控打开状态。 */
  open: boolean;
  /** 打开状态变化；Esc 与 Cancel 都会报告 false。 */
  onOpenChange: (open: boolean) => void;
  /** 对话框标题，同时是 nav 的可访问名（aria-labelledby）。 */
  title: string;
  /** 描述确认后的后果，挂钩 aria-describedby。 */
  description: string;
  /** 确认按钮文字，写清动作而不是 "OK"。 */
  actionLabel: string;
  /** 确认时调用；组件不自动关闭。 */
  onAction: () => void;
  /** 取消按钮文字，默认 "Cancel"。 */
  cancelLabel?: string;
  /** 确认按钮的视觉变体，默认 danger。 */
  actionVariant?: AlertDialogActionVariant;
  /** 确认动作进行中：保持打开、阻止重复提交并用 aria-busy 播报。 */
  isActionLoading?: boolean;
  /** 面板宽度：数字按像素，字符串原样使用；默认 400，且不超过视口减 32px。 */
  width?: number | string;
  className?: string;
};

function AlertDialog({
  open,
  onOpenChange,
  title,
  description,
  actionLabel,
  onAction,
  cancelLabel = 'Cancel',
  actionVariant = 'danger',
  isActionLoading = false,
  width = 400,
  className,
}: AlertDialogProps) {
  const baseId = useId();
  const titleId = `${baseId}-title`;
  const descriptionId = `${baseId}-description`;
  const cancelRef = useRef<HTMLButtonElement>(null);
  const widthValue = typeof width === 'number' ? `${width}px` : width;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        role="alertdialog"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        hasCloseButton={false}
        onInteractOutside={(event) => {
          // 确认型对话框只能通过明确的出口离开：Cancel、Esc 或确认动作。
          event.preventDefault();
        }}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          cancelRef.current?.focus();
        }}
        style={{
          // 视口两侧各留 16px；默认 400px 在 375px 屏幕上收窄到 343px，
          // 让描述换行、按钮完整可见。
          width: `min(${widthValue}, calc(100vw - 32px))`,
          maxWidth: 'calc(100vw - 32px)',
        }}
        data-slot="alert-dialog"
        className={cn('kynthos-alert-dialog', className)}
      >
        <DialogTitle id={titleId} className="k:pr-0">
          {title}
        </DialogTitle>
        <DialogDescription id={descriptionId} className="k:mt-2">
          {description}
        </DialogDescription>
        <div className="k:mt-6 k:flex k:flex-col-reverse k:gap-2 k:sm:flex-row k:sm:justify-end">
          <Button
            ref={cancelRef}
            type="button"
            variant="ghost"
            onClick={() => onOpenChange(false)}
            className="k:w-full k:sm:w-auto"
          >
            {cancelLabel}
          </Button>
          <Button
            type="button"
            variant={actionVariant}
            isLoading={isActionLoading}
            onClick={onAction}
            className="k:w-full k:sm:w-auto"
          >
            {actionLabel}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export { AlertDialog };
export type { AlertDialogActionVariant, AlertDialogProps };
