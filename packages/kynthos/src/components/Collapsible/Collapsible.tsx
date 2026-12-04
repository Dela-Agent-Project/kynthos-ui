import { ChevronDown } from 'lucide-react';
import { Collapsible as CollapsiblePrimitive } from 'radix-ui';
import * as React from 'react';
import { cn } from '../../lib/cn';

// 披露式展开控件：Trigger 是原生 button，aria-expanded、aria-controls 与内容 id
// 都由 Radix 生成，这里只负责视觉与展开动画。
// 稳定类名 kynthos-collapsible* 与 data-slot 是主题覆盖钩子（AGENTS.md 第 5 节）。
// 展开/收起用 grid 行轨道从 0fr 到 1fr 的过渡：行高跟着内容走，
// 长内容不需要量高度，也不使用绝对定位，内容不会跑出容器。
const triggerClasses =
  'kynthos-collapsible-trigger k:group k:flex k:w-full k:min-w-0 k:items-center k:justify-between k:gap-2 k:rounded-chip k:px-3 k:py-2 k:text-start k:text-sm k:font-medium k:text-ink k:outline-none k:transition-colors k:duration-base k:ease-out-strong k:not-disabled:hover:bg-hover k:not-disabled:active:bg-hover-strong k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:disabled:cursor-not-allowed k:disabled:opacity-50 k:motion-reduce:transition-none';
const chevronClasses =
  'kynthos-collapsible-chevron k:size-4 k:shrink-0 k:text-ink-3 k:transition-transform k:duration-base k:ease-out-strong k:group-aria-expanded:rotate-180 k:motion-reduce:transition-none';

// Root 的展开态要同时给 Radix（生成 aria-*）和 Content（决定动画与卸载），
// 所以这里镜像一份受控/非受控状态；triggerRef 供内容收起时把焦点送回按钮。
interface CollapsibleContextValue {
  open: boolean;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
}

const CollapsibleContext = React.createContext<CollapsibleContextValue | null>(null);

function useCollapsibleContext(component: string): CollapsibleContextValue {
  const context = React.useContext(CollapsibleContext);
  if (context === null) {
    throw new Error(`${component} must be rendered inside <Collapsible>.`);
  }
  return context;
}

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
// transitionend 的 propertyName 要指向 grid 行轨道；拆开拼装，免得样式 lint
// 把 CSS 属性名误读成一个工具类。
const GRID_ROWS_PROPERTY = ['grid', 'template', 'rows'].join('-');

function getPrefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia(REDUCED_MOTION_QUERY).matches
    : false;
}

// 动画本身由 motion-reduce:transition-none 关掉；这个 hook 只让“卸载时机”
// 也立即发生，避免收起后还留着一段等待 transitionend 的空窗。
function usePrefersReducedMotion(): boolean {
  const [prefersReducedMotion, setPrefersReducedMotion] = React.useState(
    getPrefersReducedMotion,
  );

  React.useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const query = window.matchMedia(REDUCED_MOTION_QUERY);
    const handleChange = () => setPrefersReducedMotion(query.matches);
    handleChange();
    query.addEventListener('change', handleChange);
    return () => query.removeEventListener('change', handleChange);
  }, []);

  return prefersReducedMotion;
}

function assignRef<T>(ref: React.Ref<T> | undefined, value: T | null) {
  if (typeof ref === 'function') ref(value);
  else if (ref !== null && ref !== undefined) ref.current = value;
}

// 读计算样式里的过渡时长，用来给 transitionend 兜底。浏览器可能序列化成
// 秒或毫秒，两种单位都要接住；读不到时返回 NaN，由调用方落到最短等待。
function readTransitionDurationMs(node: HTMLElement): number {
  const value = getComputedStyle(node).transitionDuration.split(',')[0]?.trim() ?? '';
  if (value.endsWith('ms')) return Number.parseFloat(value);
  if (value.endsWith('s')) return Number.parseFloat(value) * 1000;
  return Number.NaN;
}

type CollapsibleProps = React.ComponentProps<typeof CollapsiblePrimitive.Root>;

// 受控 props 沿用 Radix 命名（open / defaultOpen / onOpenChange）。
function Collapsible({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  className,
  children,
  ...props
}: CollapsibleProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const open = openProp ?? uncontrolledOpen;
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);

  // Radix 在受控模式下只发 onOpenChange、不写内部状态；这层镜像把同一个
  // open 再传给 Radix，因此两种情况只保留一条事实来源。
  function handleOpenChange(nextOpen: boolean) {
    if (openProp === undefined) setUncontrolledOpen(nextOpen);
    onOpenChange?.(nextOpen);
  }

  const context = React.useMemo<CollapsibleContextValue>(
    () => ({ open, triggerRef }),
    [open, triggerRef],
  );

  return (
    <CollapsibleContext.Provider value={context}>
      <CollapsiblePrimitive.Root
        {...props}
        open={open}
        onOpenChange={handleOpenChange}
        className={cn('kynthos-collapsible', className)}
        data-slot="collapsible"
      >
        {children}
      </CollapsiblePrimitive.Root>
    </CollapsibleContext.Provider>
  );
}

type CollapsibleTriggerProps = React.ComponentProps<typeof CollapsiblePrimitive.Trigger>;

// 默认渲染完整的一行触发器：标签 + 会转向的 chevron。
// asChild 把 Radix 的行为与 aria-* 合并到调用方给的单个元素上，
// 此时不再注入标签包裹与 chevron，视觉由调用方负责。
function CollapsibleTrigger({
  className,
  children,
  asChild = false,
  ref,
  ...props
}: CollapsibleTriggerProps) {
  const { triggerRef } = useCollapsibleContext('CollapsibleTrigger');
  const composedRef = React.useCallback(
    (node: HTMLButtonElement | null) => {
      triggerRef.current = node;
      assignRef(ref, node);
    },
    [ref, triggerRef],
  );

  if (asChild) {
    return (
      <CollapsiblePrimitive.Trigger
        {...props}
        asChild
        ref={composedRef}
        className={className}
        data-slot="collapsible-trigger"
      >
        {children}
      </CollapsiblePrimitive.Trigger>
    );
  }

  return (
    <CollapsiblePrimitive.Trigger
      {...props}
      ref={composedRef}
      className={cn(triggerClasses, className)}
      data-slot="collapsible-trigger"
    >
      <span data-slot="collapsible-trigger-label" className="k:min-w-0 k:flex-1 k:text-start">
        {children}
      </span>
      <ChevronDown aria-hidden="true" className={chevronClasses} data-slot="collapsible-chevron" />
    </CollapsiblePrimitive.Trigger>
  );
}

interface CollapsibleContentProps {
  /** 追加到内容盒子（内边距、grid、间距）；不作用在折叠动画容器上。 */
  className?: string;
  children?: React.ReactNode;
}

// 收起动画结束后卸载内容：折叠区域里的表单控件不会留在表单里，也不会被 Tab
// 聚焦。动画期间内容仍在 DOM 中，但立即 inert + aria-hidden，指针与辅助技术
// 都无法进入；展开后移除 overflow-hidden，焦点环与阴影可以越出内容盒子。
function CollapsibleContent({ className, children }: CollapsibleContentProps) {
  const { open, triggerRef } = useCollapsibleContext('CollapsibleContent');
  const prefersReducedMotion = usePrefersReducedMotion();
  const contentRef = React.useRef<HTMLDivElement | null>(null);
  const hadFocusRef = React.useRef(false);
  const [animating, setAnimating] = React.useState(false);
  const [contentMounted, setContentMounted] = React.useState(open);
  const [wasOpen, setWasOpen] = React.useState(open);

  // 渲染期同步 open 的变化（React 文档的 derived state 手法）：
  // 展开时先挂载内容再过渡；收起时内容留到动画结束；reduced motion 直接换。
  if (wasOpen !== open) {
    setWasOpen(open);
    if (open) {
      setContentMounted(true);
      setAnimating(!prefersReducedMotion);
    } else if (prefersReducedMotion) {
      setContentMounted(false);
      setAnimating(false);
    } else {
      setAnimating(true);
    }
  }

  // 记住焦点是否在内容里：收起由父级改 open 触发时，效果阶段内容可能已经
  // 卸载，focusout 未必可靠，所以用 focusin/focusout 记录最后一次真实焦点。
  React.useEffect(() => {
    const node = contentRef.current;
    if (node === null) return;
    const handleFocusIn = () => {
      hadFocusRef.current = true;
    };
    const handleFocusOut = (event: FocusEvent) => {
      if (!node.contains(event.relatedTarget as Node | null)) {
        hadFocusRef.current = false;
      }
    };
    node.addEventListener('focusin', handleFocusIn);
    node.addEventListener('focusout', handleFocusOut);
    return () => {
      node.removeEventListener('focusin', handleFocusIn);
      node.removeEventListener('focusout', handleFocusOut);
    };
  }, []);

  // 内容收起时若焦点在内部，焦点回到 trigger，避免落到 body 上丢上下文。
  React.useEffect(() => {
    if (open) {
      hadFocusRef.current = contentRef.current?.contains(document.activeElement) ?? false;
      return;
    }
    if (hadFocusRef.current) {
      triggerRef.current?.focus();
      hadFocusRef.current = false;
    }
  }, [open, triggerRef]);

  function handleTransitionEnd(event: React.TransitionEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget || event.propertyName !== GRID_ROWS_PROPERTY) {
      return;
    }
    setAnimating(false);
    if (!open) setContentMounted(false);
  }

  // transitionend 在元素被隐藏、过渡被打断或测试环境里可能不触发；
  // 用计算样式里真实的 transition-duration 兜底，值仍来自 token 类。
  React.useEffect(() => {
    if (!animating) return;
    const node = contentRef.current;
    const duration = node === null ? Number.NaN : readTransitionDurationMs(node);
    const settleAfter = Number.isFinite(duration) ? duration + 50 : 50;
    const timer = window.setTimeout(() => {
      setAnimating(false);
      if (!open) setContentMounted(false);
    }, settleAfter);
    return () => window.clearTimeout(timer);
  }, [animating, open]);

  const clipped = !open || animating;

  return (
    <CollapsiblePrimitive.Content forceMount asChild>
      <div
        className="kynthos-collapsible-content"
        data-slot="collapsible-content"
        inert={!open || undefined}
        aria-hidden={open ? undefined : true}
      >
        {/* 动画放在 Radix Content 的内部：Radix 在 open 变化的 layout effect 里
            会把内容节点的行内 transition-duration 写成 0s 再恢复，这是它测量
            高度的机制；同一元素上的 grid 过渡会被这 0s 取消。内层不受影响。 */}
        <div
          ref={contentRef}
          data-slot="collapsible-content-grid"
          className={cn(
            'kynthos-collapsible-content-grid k:grid k:transition-all k:duration-slow k:ease-out-strong k:motion-reduce:transition-none',
            clipped && 'k:overflow-hidden',
          )}
          style={{ gridTemplateRows: open ? '1fr' : '0fr' }}
          onTransitionEnd={handleTransitionEnd}
        >
          <div className={cn('k:min-h-0', clipped && 'k:overflow-hidden')}>
            {contentMounted ? (
              <div
                data-slot="collapsible-content-body"
                className={cn('k:pt-2 k:text-sm k:text-ink-2', className)}
              >
                {children}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </CollapsiblePrimitive.Content>
  );
}

export { Collapsible, CollapsibleContent, CollapsibleTrigger };
export type { CollapsibleContentProps, CollapsibleProps, CollapsibleTriggerProps };
