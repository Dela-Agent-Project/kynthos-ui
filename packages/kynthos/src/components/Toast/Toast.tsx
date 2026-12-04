import { cva, type VariantProps } from 'class-variance-authority';
import { CircleCheck, CircleX, Info, X, type LucideIcon } from 'lucide-react';
import { Toast as ToastPrimitive } from 'radix-ui';
import * as React from 'react';
import { cn } from '../../lib/cn';
import { Button } from '../Button/Button';

// Toast 把 Radix 的 Toast primitive 包成声明式 API：每个 Toast 自己持有
// open/defaultOpen，不引入全局 store，也不要求调用方先拿一个 show() 句柄。
// 结构仍是 Radix 的三件套：Provider（播报前缀与默认时长）、Viewport（固定
// 在视口顶部中央的 ol）、Root（消息卡，Portal 进最近的 Viewport）。
//
// 语义：Radix 不为卡片本身设 live role，而是把标题、描述与 action 的 altText
// 抽成一段文本，放进一个视觉隐藏的播报器：role="status"，aria-live 由
// type 决定——foreground 用 assertive，background 用 polite。所以 danger
// 映射为 foreground（像 alert 一样打断播报），neutral/success 映射为
// background。不要在卡片上再加 role=alert/status，那会让同一条消息播报两次。
//
// 视觉：卡片是 surface 上的浮层（shadow-overlay）；tone 只改变前置图标的
// 弱底与图标色，正文始终用 ink，避免长文本压在彩色底上。进出场动画刻意
// 不做：没有动画就没有需要在 reduced-motion 下降级的东西。
const toastIconVariants = cva(
  'k:mt-0.5 k:inline-flex k:size-5 k:shrink-0 k:items-center k:justify-center k:rounded-full',
  {
    variants: {
      tone: {
        neutral: 'k:bg-inset k:text-ink-2',
        success: 'k:bg-success-tint k:text-success-ink',
        danger: 'k:bg-danger-tint k:text-danger-ink',
      },
    },
    defaultVariants: {
      tone: 'neutral',
    },
  },
);

type ToastTone = NonNullable<VariantProps<typeof toastIconVariants>['tone']>;

const TOAST_ICONS: Record<ToastTone, LucideIcon> = {
  neutral: Info,
  success: CircleCheck,
  danger: CircleX,
};

// 卡片本身可聚焦（Radix 给 li 设 tabIndex=0）：键盘用户 Tab 进来后用 Esc
// 关闭，所以焦点环与 Button 保持同一套规格。
const toastRootClassName =
  'kynthos-toast k:pointer-events-auto k:flex k:w-full k:items-start k:gap-2.5 k:rounded-card k:border k:border-line k:bg-surface k:p-3 k:text-sm k:text-ink k:shadow-overlay k:outline-none k:transition k:duration-base k:ease-out-strong k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:motion-reduce:transition-none';

// 视口列表本身不吃指针事件：空视口是一块固定定位的透明区域，若吃掉点击
// 就会挡住页面；卡片用 pointer-events-auto 单独恢复交互。注意只把
// pointer-events 设在列表上，不要改用 aria-hidden 隐藏列表——那会把
// 卡片的语义一起藏掉。
const toastViewportClassName =
  'kynthos-toast-viewport k:pointer-events-none k:fixed k:inset-x-0 k:top-0 k:z-toast k:mx-auto k:flex k:w-full k:max-w-md k:flex-col k:gap-2 k:p-4';

type ToastProviderProps = React.ComponentProps<typeof ToastPrimitive.Provider>;

function ToastProvider({ label = 'Notifications', ...props }: ToastProviderProps) {
  return <ToastPrimitive.Provider label={label} {...props} />;
}

type ToastViewportProps = React.ComponentProps<typeof ToastPrimitive.Viewport>;

function ToastViewport({ className, ...props }: ToastViewportProps) {
  return (
    <ToastPrimitive.Viewport
      {...props}
      data-slot="toast-viewport"
      className={cn(toastViewportClassName, className)}
    />
  );
}

type ToastRootProps = React.ComponentProps<typeof ToastPrimitive.Root>;

type ToastProps = Omit<ToastRootProps, 'children' | 'title' | 'type'> & {
  /** 语气：只改变前置图标的弱底与图标色；danger 同时切换为 assertive 播报。 */
  tone?: ToastTone;
  /** 标题，必填；同时是播报文本的第一段和卡片的可访问名。 */
  title: string;
  /** 补充说明，可选；进入 aria-describedby 与播报文本。 */
  description?: string;
  /** 卡片正文下方的自定义内容，通常放 ToastAction；参与播报（不含被排除的控件）。 */
  children?: React.ReactNode;
  /** 关闭按钮的可访问名；内置关闭按钮是纯图标按钮，必须有一句话说明。 */
  closeLabel?: string;
};

function Toast({
  tone = 'neutral',
  title,
  description,
  children,
  closeLabel = 'Dismiss notification',
  className,
  ...props
}: ToastProps) {
  const baseId = React.useId();
  const titleId = `${baseId}-title`;
  const descriptionId = `${baseId}-description`;
  const Icon = TOAST_ICONS[tone];

  return (
    <ToastPrimitive.Root
      {...props}
      // danger 用 foreground：Radix 的隐藏播报器随之把 aria-live 换成 assertive。
      type={tone === 'danger' ? 'foreground' : 'background'}
      // 标题/描述与卡片的关联显式写在 li 上：键盘用户 Tab 到卡片时，
      // 读屏先读标题（name）再读描述，而不是把整块文字当无名列表项念一遍。
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      data-slot="toast"
      data-tone={tone}
      className={cn(toastRootClassName, className)}
    >
      <span data-slot="toast-icon" aria-hidden="true" className={toastIconVariants({ tone })}>
        <Icon className="k:size-3.5" aria-hidden="true" />
      </span>
      <div data-slot="toast-content" className="k:flex k:min-w-0 k:flex-1 k:flex-col k:gap-1">
        <ToastPrimitive.Title
          id={titleId}
          data-slot="toast-title"
          className="k:font-medium k:text-ink"
        >
          {title}
        </ToastPrimitive.Title>
        {description ? (
          <ToastPrimitive.Description
            id={descriptionId}
            data-slot="toast-description"
            className="k:wrap-anywhere k:text-xs k:text-ink-2"
          >
            {description}
          </ToastPrimitive.Description>
        ) : null}
        {children != null ? (
          <div data-slot="toast-body" className="k:mt-1 k:flex k:flex-wrap k:items-center k:gap-2">
            {children}
          </div>
        ) : null}
      </div>
      <ToastPrimitive.Close asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={closeLabel}
          className="k:-mr-1 k:-mt-0.5 k:shrink-0"
        >
          <X className="k:size-3.5" aria-hidden="true" />
        </Button>
      </ToastPrimitive.Close>
    </ToastPrimitive.Root>
  );
}

// ToastAction 在 Radix 里是「关闭 + 播报排除」的组合：点击它会关闭所在
// 卡片，同时它的 altText 会代替可见文字进入播报。可见文字仍是按钮的
// 可访问名；altText 是给「来不及导航到按钮」的读屏用户的替代说明。
type ToastActionProps = Omit<
  React.ComponentProps<typeof ToastPrimitive.Action>,
  'asChild' | 'altText'
> & {
  /** 播报用的替代文字，必填且非空；描述点击后会发生什么。 */
  altText: string;
  children: React.ReactNode;
};

function ToastAction({ altText, className, children, ...props }: ToastActionProps) {
  return (
    <ToastPrimitive.Action asChild altText={altText} {...props}>
      <Button variant="link" size="sm" className={className}>
        {children}
      </Button>
    </ToastPrimitive.Action>
  );
}

export { Toast, ToastAction, ToastProvider, ToastViewport, toastIconVariants };
export type {
  ToastActionProps,
  ToastProps,
  ToastProviderProps,
  ToastTone,
  ToastViewportProps,
};
