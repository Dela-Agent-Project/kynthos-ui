import * as React from 'react';
import { cn } from '../../lib/cn';

// 已过时长：<time> 语义 + 秒级/分钟级自更新。更新直接写 DOM 文本，
// 不触发 React 渲染（与 astryx 相同），避免长任务时每秒重渲染整棵子树。
//
// v1 未做（记入 PARITY）：locale 化文案（当前固定英文单复数）、
// startTime 的未来时间提示样式以外的额外状态。

type TimerFormat = 'elapsed' | 'clock';
type TimerType =
  | 'body'
  | 'large'
  | 'label'
  | 'supporting'
  | 'code'
  | 'display-1'
  | 'display-2'
  | 'display-3'
  | 'inherit';
type TimerSize = '4xs' | '3xs' | '2xs' | 'xsm' | 'sm' | 'base' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl';
type TimerColor = 'primary' | 'secondary' | 'disabled' | 'placeholder' | 'accent' | 'inherit';
type TimerWeight = 'normal' | 'medium' | 'semibold' | 'bold';

interface TimerProps extends Omit<React.ComponentProps<'time'>, 'children' | 'dateTime'> {
  /** 开始时间的 Unix 毫秒时间戳；省略时从挂载时刻开始。 */
  startTime?: number;
  /** elapsed 用紧凑单位（超过一小时省略秒），clock 用 m:ss / h:mm:ss。 */
  format?: TimerFormat;
  /** 排版角色，默认 supporting。 */
  type?: TimerType;
  /** 字号覆盖。 */
  size?: TimerSize;
  /** 文字颜色，默认 secondary。 */
  color?: TimerColor;
  /** 字重覆盖。 */
  weight?: TimerWeight;
}

const typeClasses: Record<TimerType, string> = {
  body: 'k:text-base k:leading-6',
  large: 'k:text-lg k:leading-7',
  label: 'k:text-sm k:font-medium k:leading-5',
  supporting: 'k:text-sm k:leading-5',
  code: 'k:font-mono k:text-sm',
  'display-1': 'k:text-5xl k:font-semibold k:leading-tight k:tracking-tight',
  'display-2': 'k:text-4xl k:font-semibold k:leading-tight k:tracking-tight',
  'display-3': 'k:text-3xl k:font-semibold k:leading-tight k:tracking-tight',
  inherit: '',
};

const sizeClasses: Record<TimerSize, string> = {
  '4xs': 'k:text-4xs',
  '3xs': 'k:text-3xs',
  '2xs': 'k:text-2xs',
  xsm: 'k:text-xs',
  sm: 'k:text-sm',
  base: 'k:text-base',
  lg: 'k:text-lg',
  xl: 'k:text-xl',
  '2xl': 'k:text-2xl',
  '3xl': 'k:text-3xl',
  '4xl': 'k:text-4xl',
};

const weightClasses: Record<TimerWeight, string> = {
  normal: 'k:font-normal',
  medium: 'k:font-medium',
  semibold: 'k:font-semibold',
  bold: 'k:font-bold',
};

const colorClasses: Record<TimerColor, string> = {
  primary: 'k:text-ink',
  secondary: 'k:text-ink-2',
  // 禁用态只用 ink-3 降级，不叠 opacity（与 Text 保持一致，保证 ≥4.5:1）。
  disabled: 'k:text-ink-3',
  placeholder: 'k:text-ink-3',
  accent: 'k:text-accent-ink',
  inherit: 'k:text-current',
};

const ONE_SECOND = 1000;
const ONE_MINUTE = 60 * ONE_SECOND;
const ONE_HOUR = 60 * ONE_MINUTE;

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

function plural(value: number, unit: string): string {
  return `${value} ${unit}${value === 1 ? '' : 's'}`;
}

function presentation(elapsedMs: number, format: TimerFormat): { dateTime: string; text: string } {
  const totalSeconds = Math.floor(Math.max(0, elapsedMs) / ONE_SECOND);
  if (format === 'clock') {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return {
      dateTime: `PT${totalSeconds}S`,
      text: hours > 0 ? `${hours}:${pad(minutes)}:${pad(seconds)}` : `${minutes}:${pad(seconds)}`,
    };
  }
  if (totalSeconds < 60) {
    return { dateTime: `PT${totalSeconds}S`, text: plural(totalSeconds, 'second') };
  }
  const totalMinutes = Math.floor(totalSeconds / 60);
  if (totalMinutes < 60) {
    const seconds = totalSeconds % 60;
    return {
      dateTime: `PT${totalSeconds}S`,
      text:
        seconds === 0
          ? plural(totalMinutes, 'minute')
          : `${plural(totalMinutes, 'minute')} ${plural(seconds, 'second')}`,
    };
  }
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return {
    dateTime: `PT${totalMinutes * 60}S`,
    text: minutes === 0 ? plural(hours, 'hour') : `${plural(hours, 'hour')} ${plural(minutes, 'minute')}`,
  };
}

function Timer({
  startTime,
  format = 'elapsed',
  type = 'supporting',
  size,
  color = 'secondary',
  weight,
  className,
  style,
  ...props
}: TimerProps) {
  const [mountTime] = React.useState(() => Date.now());
  const nodeRef = React.useRef<HTMLTimeElement>(null);
  const resolvedFormat: TimerFormat = format === 'clock' ? 'clock' : 'elapsed';
  const initial = presentation(0, resolvedFormat);

  React.useEffect(() => {
    const resolvedStart =
      startTime !== undefined && Number.isFinite(startTime) ? startTime : mountTime;
    let timeout: ReturnType<typeof setTimeout> | undefined;
    let previousText: string | undefined;
    let previousDateTime: string | undefined;

    const tick = () => {
      const now = Date.now();
      const elapsed = Math.max(0, now - resolvedStart);
      const next = presentation(elapsed, resolvedFormat);
      const node = nodeRef.current;
      if (node != null) {
        if (next.text !== previousText) {
          node.textContent = next.text;
          previousText = next.text;
        }
        if (next.dateTime !== previousDateTime) {
          node.setAttribute('datetime', next.dateTime);
          previousDateTime = next.dateTime;
        }
      }
      // elapsed 超过一小时后按分钟更新，其余按秒。
      const precision =
        resolvedFormat === 'elapsed' && elapsed >= ONE_HOUR ? ONE_MINUTE : ONE_SECOND;
      timeout = setTimeout(tick, Math.max(1, precision - (elapsed % precision)));
    };

    tick();
    return () => {
      if (timeout !== undefined) clearTimeout(timeout);
    };
  }, [mountTime, resolvedFormat, startTime]);

  return (
    <time
      className={cn(
        'kynthos-timer k:inline k:tabular-nums',
        typeClasses[type],
        size != null && sizeClasses[size],
        colorClasses[color],
        weight != null && weightClasses[weight],
        className,
      )}
      data-color={color}
      data-format={resolvedFormat}
      data-size={size}
      data-slot="timer"
      data-type={type}
      dateTime={initial.dateTime}
      ref={nodeRef}
      style={{ fontStyle: 'normal', ...style }}
      {...props}
    >
      {initial.text}
    </time>
  );
}

Timer.displayName = 'Timer';

export { Timer };
export type { TimerColor, TimerFormat, TimerProps, TimerSize, TimerType, TimerWeight };
