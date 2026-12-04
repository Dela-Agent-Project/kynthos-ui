import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import type * as React from 'react';
import { cn } from '../../lib/cn';
import { Button } from '../Button/Button';

// 组合型组件（AGENTS.md 第 2 节已登记）：只组合 Button。
// Button 自身固定写 data-slot="button"，调用方无法覆盖；为了保留 panel-toggle
// 的结构标记，真实按钮外面套一层 display: contents 的壳。壳不产生盒子，
// 不影响布局、焦点与点击；折叠状态反射在壳的 data-collapsed 上。
// 主题要改按钮本身时用 kynthos-panel-toggle 类。
type PanelToggleProps = Omit<React.ComponentProps<'button'>, 'onClick'> & {
  /** 面板当前是否折叠。受控值，由父组件持有。 */
  collapsed: boolean;
  /** 请求切换折叠状态；只报告意图，不接收事件，也不自行改状态。 */
  onToggle: () => void;
  /** 面板名，例如 "Filters panel"；读作 "Expand Filters panel" / "Collapse Filters panel"。 */
  label: string;
  /** 受控面板的 id，写入 aria-controls；折叠时目标应仍在 DOM 中。 */
  controlsId?: string;
  /** 追加到真实按钮的类名；外壳固定为 display: contents。 */
  className?: string;
};

function PanelToggle({
  collapsed,
  onToggle,
  label,
  controlsId,
  className,
  ...props
}: PanelToggleProps) {
  const Icon = collapsed ? PanelLeftOpen : PanelLeftClose;
  const accessibleName = `${collapsed ? 'Expand' : 'Collapse'} ${label}`;

  return (
    <span
      data-slot="panel-toggle"
      data-collapsed={collapsed ? 'true' : 'false'}
      className="k:contents"
    >
      <Button
        {...props}
        variant="ghost"
        size="icon-sm"
        aria-expanded={!collapsed}
        aria-controls={controlsId}
        aria-label={accessibleName}
        title={accessibleName}
        onClick={onToggle}
        className={cn('kynthos-panel-toggle', className)}
      >
        <Icon className="k:size-4" strokeWidth={1.8} aria-hidden="true" />
      </Button>
    </span>
  );
}

export { PanelToggle };
export type { PanelToggleProps };
