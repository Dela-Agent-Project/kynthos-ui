import * as React from 'react';
import { cn } from '../../lib/cn';

// 时间戳格式化展示：<time> 语义 + 相对/绝对格式 + 可选实时更新。
//
// SSR 安全策略（与 astryx 对齐）：relative / relative_short / auto 在首帧
// （挂载前）先渲染 UTC 绝对日期时间，挂载后再切换成相对文案，避免服务端
// 与客户端的时间文本不一致；绝对格式不读取当前时间。
//
// v1 未做（记入 PARITY）：hover card（可复制的多时区列表）、tooltipEntries、
// 非公历日历系统、locale provider（固定英文相对文案的单位词汇由
// Intl.RelativeTimeFormat 提供）、system_* 三个系统格式。

type TimestampFormat =
  | 'relative'
  | 'relative_short'
  | 'auto'
  | 'date'
  | 'date_long'
  | 'date_weekday'
  | 'date_time'
  | 'time'
  | 'unix_seconds';
type TimestampType =
  | 'body'
  | 'large'
  | 'label'
  | 'supporting'
  | 'code'
  | 'display-1'
  | 'display-2'
  | 'display-3'
  | 'inherit';
type TimestampSize = '4xs' | '3xs' | '2xs' | 'xsm' | 'sm' | 'base' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl';
type TimestampColor = 'primary' | 'secondary' | 'disabled' | 'placeholder' | 'accent' | 'inherit';
type TimestampWeight = 'normal' | 'medium' | 'semibold' | 'bold';

interface TimestampProps extends Omit<React.ComponentProps<'time'>, 'children' | 'dateTime'> {
  /** Unix 秒时间戳或 ISO 8601 字符串。 */
  value: string | number;
  /** 展示格式，默认 auto。 */
  format?: TimestampFormat;
  /** 绝对格式使用的 IANA 时区；省略或 'local' 用访客本地时区。 */
  timezoneID?: string;
  /** auto 在多少秒以内使用相对格式，默认 604800（7 天）。 */
  autoThreshold?: number;
  /** 相对文案是否随时间自动更新，默认 false。 */
  isLive?: boolean;
  /** date_time / time 是否附加时区缩写，默认 false。 */
  isTimezoneShown?: boolean;
  /** 排版角色，默认 supporting。 */
  type?: TimestampType;
  /** 字号覆盖。 */
  size?: TimestampSize;
  /** 文字颜色，默认 secondary。 */
  color?: TimestampColor;
  /** 字重覆盖。 */
  weight?: TimestampWeight;
}

const typeClasses: Record<TimestampType, string> = {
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

const sizeClasses: Record<TimestampSize, string> = {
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

const colorClasses: Record<TimestampColor, string> = {
  primary: 'k:text-ink',
  secondary: 'k:text-ink-2',
  // 禁用态只用 ink-3 降级，不叠 opacity（与 Text 保持一致，保证 ≥4.5:1）。
  disabled: 'k:text-ink-3',
  placeholder: 'k:text-ink-3',
  accent: 'k:text-accent-ink',
  inherit: 'k:text-current',
};

const weightClasses: Record<TimestampWeight, string> = {
  normal: 'k:font-normal',
  medium: 'k:font-medium',
  semibold: 'k:font-semibold',
  bold: 'k:font-bold',
};

function parseValue(value: string | number): Date | null {
  if (typeof value === 'number') {
    const date = new Date(value * 1000);
    return Number.isNaN(date.getTime()) ? null : date;
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function zoneOf(timezoneID: string | undefined): string | undefined {
  return timezoneID == null || timezoneID === 'local' ? undefined : timezoneID;
}

function absoluteText(date: Date, format: TimestampFormat, timezoneID: string | undefined, isTimezoneShown: boolean): string {
  const timeZone = zoneOf(timezoneID);
  if (format === 'unix_seconds') return String(Math.floor(date.getTime() / 1000));
  const options: Intl.DateTimeFormatOptions = { timeZone };
  if (format === 'date') Object.assign(options, { day: 'numeric', month: 'short', year: 'numeric' });
  else if (format === 'date_long') Object.assign(options, { day: 'numeric', month: 'long', year: 'numeric' });
  else if (format === 'date_weekday') Object.assign(options, { day: 'numeric', month: 'short', weekday: 'short', year: 'numeric' });
  else if (format === 'date_time') Object.assign(options, { day: 'numeric', hour: 'numeric', minute: '2-digit', month: 'short', year: 'numeric' });
  else if (format === 'time') Object.assign(options, { hour: 'numeric', minute: '2-digit' });
  else Object.assign(options, { day: 'numeric', hour: 'numeric', minute: '2-digit', month: 'short', year: 'numeric' });
  if (isTimezoneShown && (format === 'date_time' || format === 'time')) {
    options.timeZoneName = 'short';
  }
  return new Intl.DateTimeFormat('en-US', options).format(date);
}

function relativeText(date: Date, now: number, short: boolean): string {
  const diffSeconds = Math.round((date.getTime() - now) / 1000);
  const absolute = Math.abs(diffSeconds);
  const formatter = new Intl.RelativeTimeFormat('en', {
    numeric: 'auto',
    style: short ? 'short' : 'long',
  });
  if (absolute < 60) return formatter.format(diffSeconds, 'second');
  const minutes = Math.round(diffSeconds / 60);
  if (Math.abs(minutes) < 60) return formatter.format(minutes, 'minute');
  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return formatter.format(hours, 'hour');
  const days = Math.round(hours / 24);
  if (Math.abs(days) < 30) return formatter.format(days, 'day');
  const months = Math.round(days / 30);
  if (Math.abs(months) < 12) return formatter.format(months, 'month');
  return formatter.format(Math.round(days / 365), 'year');
}

function Timestamp({
  value,
  format = 'auto',
  timezoneID,
  autoThreshold = 604800,
  isLive = false,
  isTimezoneShown = false,
  type = 'supporting',
  size,
  color = 'secondary',
  weight,
  className,
  style,
  ...props
}: TimestampProps) {
  const date = React.useMemo(() => parseValue(value), [value]);
  const [now, setNow] = React.useState<number | null>(null);
  const isRelativeOutput = format === 'relative' || format === 'relative_short' || format === 'auto';

  React.useEffect(() => {
    if (!isRelativeOutput && !isLive) return;
    setNow(Date.now());
    if (!isLive) return;
    const interval = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(interval);
  }, [isRelativeOutput, isLive, value, format]);

  const text = React.useMemo(() => {
    if (date == null) return 'Invalid date';
    if (format === 'unix_seconds') return absoluteText(date, format, timezoneID, false);
    if (format === 'relative') {
      return now == null
        ? absoluteText(date, 'date_time', 'UTC', false)
        : relativeText(date, now, false);
    }
    if (format === 'relative_short') {
      return now == null
        ? absoluteText(date, 'date_time', 'UTC', false)
        : relativeText(date, now, true);
    }
    if (format === 'auto') {
      if (now == null) return absoluteText(date, 'date_time', 'UTC', false);
      const age = Math.abs(now - date.getTime()) / 1000;
      return age < autoThreshold
        ? relativeText(date, now, false)
        : absoluteText(date, 'date_time', timezoneID, isTimezoneShown);
    }
    return absoluteText(date, format, timezoneID, isTimezoneShown);
  }, [date, format, now, timezoneID, autoThreshold, isTimezoneShown]);

  return (
    <time
      className={cn(
        'kynthos-timestamp k:inline k:tabular-nums',
        typeClasses[type],
        size != null && sizeClasses[size],
        colorClasses[color],
        weight != null && weightClasses[weight],
        className,
      )}
      data-color={color}
      data-format={format}
      data-invalid={date == null || undefined}
      data-slot="timestamp"
      data-type={type}
      dateTime={date == null ? undefined : date.toISOString()}
      style={{ fontStyle: 'normal', ...style }}
      {...props}
    >
      {text}
    </time>
  );
}

Timestamp.displayName = 'Timestamp';

export { Timestamp };
export type {
  TimestampColor,
  TimestampFormat,
  TimestampProps,
  TimestampSize,
  TimestampType,
  TimestampWeight,
};
