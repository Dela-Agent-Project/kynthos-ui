import { Loader2, Upload, X } from 'lucide-react';
import * as React from 'react';
import { cn } from '../../lib/cn';

// 文件选择：受控 value + 隐藏的原生 input。按钮是真正的可聚焦控件，
// 原生 input 只负责打开系统选择器与接收拖放，不进入 Tab 顺序。
//
// 校验发生在选择之后（浏览器 accept 只过滤选择器里的可见文件）：
// 类型、单个大小、数量。被拒绝的文件不进入 value，字段显示自己的错误，
// 合法文件仍会提交——与 astryx 的「拒绝并报错」行为一致。
//
// v1 边界：不做上传进度（onChange 只给 File 对象）；changeAction 异步
// 上传钩子未实现；statusVariant 只有 attached 一种。
export type FileInputMode = 'input' | 'dropzone';
export type FileInputSize = 'sm' | 'md' | 'lg';
export type FileInputStatusType = 'error' | 'warning' | 'success';

export interface FileInputStatus {
  type: FileInputStatusType;
  message?: React.ReactNode;
}

type FileInputCommonProps = {
  /** 标签文字，始终渲染；isLabelHidden 只做视觉隐藏。 */
  label: React.ReactNode;
  /** HTML accept 语法，例如 "image/*" 或 ".pdf,.doc"。 */
  accept?: string;
  /** 单文件大小上限（字节）。 */
  maxSize?: number;
  /** 多选时的文件数量上限。 */
  maxFiles?: number;
  isLabelHidden?: boolean;
  description?: React.ReactNode;
  isOptional?: boolean;
  isRequired?: boolean;
  isDisabled?: boolean;
  /** 禁用原因，写入触发器的 title。 */
  disabledMessage?: string;
  /** 上传中等异步场景；保持焦点，只标记 aria-busy。 */
  isLoading?: boolean;
  /** 移除已选文件按钮的可访问名，默认 "Remove selected files"。 */
  removeLabel?: string;
  placeholder?: string;
  status?: FileInputStatus;
  mode?: FileInputMode;
  size?: FileInputSize;
  /** 整个字段的宽度：数字按像素，字符串原样使用。 */
  width?: number | string;
  id?: string;
};

// 单选与多选在类型上分开：isMultiple: true 时 value 与 onChange 用 File[]，
// 否则用 File。运行时统一走一个 emit 通道。
type FileInputSingleProps = FileInputCommonProps & {
  isMultiple?: false;
  /** 受控值：单选。 */
  value: File | null;
  /** 选择或移除文件后回调；清空时报告 null。 */
  onChange: (files: File | null) => void;
};

type FileInputMultipleProps = FileInputCommonProps & {
  isMultiple: true;
  /** 受控值：多选。 */
  value: File[] | null;
  /** 选择或移除文件后回调；清空时报告 null。 */
  onChange: (files: File[] | null) => void;
};

export type FileInputProps = (FileInputSingleProps | FileInputMultipleProps) &
  Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'>;

const triggerSizeClasses: Record<FileInputSize, string> = {
  sm: 'k:min-h-control-sm k:px-2.5 k:text-xs',
  md: 'k:min-h-control-md k:px-3 k:text-sm',
  lg: 'k:min-h-control-lg k:rounded-card k:px-4 k:text-sm',
};

const statusColorClasses: Record<FileInputStatusType, string> = {
  error: 'k:text-danger-ink',
  warning: 'k:text-warning-ink',
  success: 'k:text-success-ink',
};

function matchesAccept(file: File, accept: string | undefined): boolean {
  if (accept == null || accept.trim() === '') return true;
  const patterns = accept
    .split(',')
    .map((pattern) => pattern.trim().toLowerCase())
    .filter(Boolean);
  if (patterns.length === 0) return true;
  const name = file.name.toLowerCase();
  const type = (file.type || '').toLowerCase();
  return patterns.some((pattern) => {
    if (pattern.startsWith('.')) return name.endsWith(pattern);
    if (pattern.endsWith('/*')) return type.startsWith(pattern.slice(0, -1));
    return type === pattern;
  });
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${Math.round((bytes / (1024 * 1024)) * 10) / 10} MB`;
}

function fileList(value: File | File[] | null): File[] {
  if (value == null) return [];
  return Array.isArray(value) ? value : [value];
}

function FileInput({
  label,
  value,
  onChange,
  accept,
  isMultiple = false,
  maxSize,
  maxFiles,
  isLabelHidden = false,
  description,
  isOptional = false,
  isRequired = false,
  isDisabled = false,
  disabledMessage,
  isLoading = false,
  removeLabel = 'Remove selected files',
  placeholder,
  status,
  mode = 'input',
  size = 'md',
  width,
  id,
  className,
  style,
  ...rest
}: FileInputProps) {
  const baseId = React.useId();
  const inputId = id ?? `${baseId}-input`;
  const labelId = `${baseId}-label`;
  const descriptionId = `${baseId}-description`;
  const messageId = `${baseId}-message`;
  const valueId = `${baseId}-value`;
  const dropHintId = `${baseId}-drop-hint`;
  const requiredId = `${baseId}-required`;
  const inputRef = React.useRef<HTMLInputElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const [isDragging, setIsDragging] = React.useState(false);
  const [validationError, setValidationError] = React.useState<string | null>(null);

  const files = fileList(value);
  // 单/多选共用一个报告通道：对外类型由 props 联合收窄，运行时按 isMultiple
  // 决定是 File 还是 File[]。
  const emitChange = onChange as (files: File | File[] | null) => void;
  const isError = validationError != null || status?.type === 'error';
  const message =
    validationError != null && status?.type !== 'error' ? validationError : status?.message;
  const messageType: FileInputStatusType | null =
    validationError != null && status?.type !== 'error' ? 'error' : status?.type ?? null;
  // 必填不能用 aria-required：触发元素是 button（axe aria-allowed-attr），
  // 改由隐藏描述文字传达。
  const describedBy = [
    description ? descriptionId : null,
    message != null && message !== '' ? messageId : null,
    isRequired ? requiredId : null,
  ]
    .filter(Boolean)
    .join(' ');
  // WCAG 2.5.3：触发按钮的可访问名必须包含可见文字（选中的文件名、
  // 占位文案与 dropzone 提示）。aria-labelledby 按顺序引用它们。
  const valueLabelIds = [labelId, valueId, mode === 'dropzone' ? dropHintId : null]
    .filter(Boolean)
    .join(' ');

  const defaultPlaceholder = isMultiple ? 'Choose files' : 'Choose file';
  const displayText =
    files.length === 0
      ? placeholder ?? defaultPlaceholder
      : files
          .map((file) => file.name)
          .join(', ')
          .trim();

  const acceptFiles = (incoming: File[]): File[] => {
    const errors: string[] = [];
    let accepted = incoming;
    if (accept != null && accept.trim() !== '') {
      accepted = accepted.filter((file) => {
        if (matchesAccept(file, accept)) return true;
        errors.push(`"${file.name}" is not an accepted file type.`);
        return false;
      });
    }
    if (maxSize != null) {
      accepted = accepted.filter((file) => {
        if (file.size <= maxSize) return true;
        errors.push(`"${file.name}" is larger than ${formatBytes(maxSize)}.`);
        return false;
      });
    }
    if (isMultiple && maxFiles != null && accepted.length > maxFiles) {
      errors.push(`You can select up to ${maxFiles} files.`);
      accepted = accepted.slice(0, maxFiles);
    }
    if (!isMultiple && accepted.length > 1) accepted = accepted.slice(0, 1);
    setValidationError(errors[0] ?? null);
    return accepted;
  };

  const commitFiles = (incoming: File[]) => {
    if (incoming.length === 0) return;
    const accepted = acceptFiles(incoming);
    if (accepted.length === 0) return;
    emitChange(isMultiple ? accepted : (accepted[0] ?? null));
  };

  const handleNativeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const incoming = Array.from(event.target.files ?? []);
    // 允许再次选择同一个文件：不重置的话 change 不会触发。
    event.target.value = '';
    if (incoming.length > 0) commitFiles(incoming);
  };

  const openPicker = () => {
    if (isDisabled || isLoading) return;
    inputRef.current?.click();
  };

  const handleDragOver = (event: React.DragEvent<HTMLElement>) => {
    if (isDisabled || isLoading || mode !== 'dropzone') return;
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (event: React.DragEvent<HTMLElement>) => {
    if (mode !== 'dropzone') return;
    const related = event.relatedTarget as Node | null;
    if (related != null && event.currentTarget.contains(related)) return;
    setIsDragging(false);
  };

  const handleDrop = (event: React.DragEvent<HTMLElement>) => {
    if (mode !== 'dropzone') return;
    event.preventDefault();
    setIsDragging(false);
    if (isDisabled || isLoading) return;
    const incoming = Array.from(event.dataTransfer?.files ?? []);
    if (incoming.length > 0) commitFiles(incoming);
  };

  const rootStyle: React.CSSProperties = {
    ...(width != null ? { width: typeof width === 'number' ? `${width}px` : width } : {}),
    ...style,
  };

  return (
    <div
      data-slot="file-input"
      data-mode={mode}
      data-size={size}
      data-invalid={isError || undefined}
      data-disabled={isDisabled || undefined}
      data-loading={isLoading || undefined}
      className={cn('kynthos-file-input k:grid k:min-w-0 k:gap-1.5', className)}
      style={rootStyle}
      {...rest}
    >
      <div className="k:flex k:flex-wrap k:items-baseline k:gap-1">
        <span
          id={labelId}
          className={cn(
            'k:text-sm k:font-medium k:text-ink',
            isLabelHidden ? 'k:sr-only' : undefined,
          )}
        >
          {label}
        </span>
        {isRequired ? (
          <span aria-hidden="true" className="k:text-sm k:text-ink-3">
            *
          </span>
        ) : isOptional ? (
          <span className="k:text-xs k:text-ink-3">Optional</span>
        ) : null}
      </div>
      {description ? (
        <span id={descriptionId} className="k:text-xs k:text-ink-3">
          {description}
        </span>
      ) : null}
      {isRequired ? (
        <span id={requiredId} className="k:sr-only">
          Required
        </span>
      ) : null}
      <div
        data-slot="file-input-control"
        data-invalid={isError || undefined}
        data-dragging={isDragging || undefined}
        title={isDisabled ? disabledMessage : undefined}
        onDragOver={handleDragOver}
        onDragEnter={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          'kynthos-file-input-control k:flex k:w-full k:min-w-0 k:items-center k:gap-2 k:rounded-control k:border k:border-line-control k:bg-field k:transition k:duration-base k:ease-out-strong k:motion-reduce:transition-none',
          triggerSizeClasses[size],
          !isDisabled && 'k:hover:border-ink-3',
          isError && 'k:border-danger-ink k:shadow-invalid',
          !isDisabled && isError && 'k:hover:border-danger-ink',
          isDragging && 'k:border-accent k:bg-accent-tint',
          // 禁用态不用整体透明度，避免把文件名文字压到 4.5:1 以下。
          isDisabled && 'k:bg-inset k:border-line',
          mode === 'dropzone' && 'k:flex-col k:justify-center k:gap-1.5 k:py-6 k:text-center',
        )}
      >
        <button
          ref={triggerRef}
          type="button"
          aria-labelledby={valueLabelIds}
          aria-describedby={describedBy || undefined}
          aria-invalid={isError || undefined}
          aria-disabled={isDisabled || undefined}
          aria-busy={isLoading || undefined}
          disabled={isDisabled}
          onClick={openPicker}
          className={cn(
            'kynthos-file-input-trigger k:flex k:min-w-0 k:flex-1 k:cursor-pointer k:items-center k:gap-2 k:bg-transparent k:text-start k:text-sm k:text-ink k:outline-none k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:rounded-chip',
            isDisabled && 'k:cursor-not-allowed',
            isLoading && 'k:cursor-progress',
            mode === 'dropzone' && 'k:flex-col k:justify-center k:gap-1.5 k:text-center',
          )}
        >
          {isLoading ? (
            <Loader2 aria-hidden="true" className="k:size-4 k:shrink-0 k:animate-spin" />
          ) : (
            <Upload
              aria-hidden="true"
              className={cn('k:size-4 k:shrink-0 k:text-ink-3', mode === 'dropzone' && 'k:size-5')}
            />
          )}
          <span
            id={valueId}
            className={cn(
              'k:min-w-0 k:truncate',
              files.length === 0 && !isLoading && 'k:text-ink-3',
              isDisabled && files.length === 0 && 'k:text-ink-2',
              mode === 'dropzone' && 'k:text-sm',
            )}
          >
            {displayText}
          </span>{' '}
          {mode === 'dropzone' && files.length === 0 ? (
            <span id={dropHintId} className="k:text-xs k:text-ink-3">
              Drag and drop, or click to browse
            </span>
          ) : null}
          {isLoading ? (
            // aria-busy 必须配一个 role="status" 的实时区，否则读屏不会播报「上传中」。
            <span className="k:sr-only" role="status">
              Loading
            </span>
          ) : null}
        </button>
        {files.length > 0 && !isDisabled ? (
          <button
            type="button"
            aria-label={removeLabel}
            onClick={() => {
              setValidationError(null);
              emitChange(null);
              triggerRef.current?.focus();
            }}
            className="k:flex k:size-6 k:shrink-0 k:items-center k:justify-center k:rounded-full k:text-ink-3 k:transition-colors k:duration-fast k:hover:bg-hover k:hover:text-ink k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:motion-reduce:transition-none"
          >
            <X aria-hidden="true" className="k:size-3.5" />
          </button>
        ) : null}
      </div>
      {/* 原生 input 放在可视控件之后：它不进 Tab 顺序，display:none 保证
          读屏与视觉检查都不会把它当成重复控件；浏览器仍允许程序化 click。
          它对辅助技术整体隐藏，所以不挂 aria-describedby——描述关联只属于
          可见的触发按钮，挂在 aria-hidden 元素上读屏读不到、校验器也会报错。 */}
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        tabIndex={-1}
        className="k:hidden"
        aria-hidden="true"
        accept={accept}
        multiple={isMultiple}
        disabled={isDisabled}
        onChange={handleNativeChange}
      />
      {message != null && message !== '' && messageType != null ? (
        <span
          id={messageId}
          role={messageType === 'error' ? 'alert' : 'status'}
          className={cn('k:wrap-anywhere k:text-xs', statusColorClasses[messageType])}
        >
          {message}
        </span>
      ) : null}
    </div>
  );
}

FileInput.displayName = 'FileInput';

export { FileInput };
