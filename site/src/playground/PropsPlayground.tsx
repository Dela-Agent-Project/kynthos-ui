import { Check, Copy, RotateCcw } from 'lucide-react';
import {
  Component,
  createElement,
  useId,
  useMemo,
  useState,
  type ComponentType,
  type ErrorInfo,
  type ReactNode,
} from 'react';
import * as KynthosUI from '@kynthos/ui';
import { Button, Checkbox, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Textarea } from '@kynthos/ui';
import { Section } from '@/docs/ui';
import type { ComponentDoc } from '@/docs/types';
import { cn } from '@/lib/cn';
import { copyText } from '@/lib/clipboard';
import {
  PLAYGROUND_DEGRADED,
  PLAYGROUND_PREVIEW_NOTES,
  PLAYGROUND_SHIMS,
  degradedPlaygroundMessage,
} from './playground-shims';
import {
  buildControls,
  buildJsx,
  buildPreview,
  initialValues,
  type PlaygroundControl,
  type PlaygroundValues,
} from './props-model';

/** 某个 prop 组合抛错时只替换预览区，不带走整页文档。 */
class PlaygroundBoundary extends Component<
  { componentName: string; children: ReactNode },
  { error: string | null }
> {
  state: { error: string | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error: error.message };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // 最后一道保险：垫片/降级名单覆盖已知组合，正常路径不应走到这里。
    // 用 warn 而不是 error，避免把可恢复的预览失败记成站点控制台错误。
    console.warn(
      `[kynthos] playground preview for ${this.props.componentName} failed to render`,
      error,
      info.componentStack,
    );
  }

  render() {
    if (this.state.error) {
      return (
        <p role="alert" className="k:text-sm k:text-danger-ink">
          This prop combination failed to render: {this.state.error}
        </p>
      );
    }
    return this.props.children;
  }
}

function ControlField({
  id,
  control,
  value,
  onChange,
}: {
  id: string;
  control: PlaygroundControl;
  value: string | number | boolean | undefined;
  onChange: (value: string | number | boolean) => void;
}) {
  return (
    <div data-slot="playground-control" data-control={control.name}>
      <div className="k:flex k:items-baseline k:justify-between k:gap-2">
        <label htmlFor={id} className="k:font-mono k:text-xs k:text-ink">
          {control.name}
        </label>
        <span className="k:font-mono k:text-2xs k:text-ink-3">{control.kind}</span>
      </div>
      <div className="k:mt-1">
        {control.kind === 'boolean' ? (
          // 复选框本体只有 16px；外面套一个 44×44 的 label 扩大命中区。
          // 真值文字放在 label 外，避免被算进按钮的可访问名。
          <span className="k:flex k:items-center k:gap-2">
            <label className="k:flex k:min-h-11 k:min-w-11 k:cursor-pointer k:items-center k:justify-center">
              <Checkbox
                id={id}
                checked={value === true}
                onCheckedChange={(checked) => onChange(checked === true)}
              />
            </label>
            <span className="k:text-xs k:text-ink-2">{value === true ? 'true' : 'false'}</span>
          </span>
        ) : control.kind === 'enum' ? (
          <Select value={String(value ?? '')} onValueChange={(next) => onChange(next)}>
            <SelectTrigger id={id} size="sm">
              <SelectValue placeholder="—" />
            </SelectTrigger>
            <SelectContent>
              {control.options.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : control.kind === 'number' ? (
          <Input
            id={id}
            type="number"
            size="sm"
            value={value === undefined ? '' : String(value)}
            onChange={(event) => {
              const next = event.target.value;
              onChange(next === '' ? '' : Number(next));
            }}
          />
        ) : control.kind === 'textarea' ? (
          <Textarea
            id={id}
            rows={2}
            size="sm"
            value={String(value ?? '')}
            onChange={(event) => onChange(event.target.value)}
          />
        ) : (
          <Input
            id={id}
            type="text"
            size="sm"
            value={String(value ?? '')}
            onChange={(event) => onChange(event.target.value)}
          />
        )}
      </div>
    </div>
  );
}

/** Copy JSX 在“有控件”和“只有预览”两种布局里都要出现，抽成一个按钮。 */
function CopyJsxButton({
  jsx,
  copied,
  onCopied,
}: {
  jsx: string;
  copied: boolean;
  onCopied: (copied: boolean) => void;
}) {
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="k:min-h-10 k:lg:min-h-0"
      onClick={async () => {
        onCopied(await copyText(jsx));
      }}
    >
      {copied ? (
        <Check className="k:size-3.5" aria-hidden="true" />
      ) : (
        <Copy className="k:size-3.5" aria-hidden="true" />
      )}
      {copied ? 'Copied' : 'Copy JSX'}
    </Button>
  );
}

/**
 * Props Playground：从文档 props 元数据生成控件，渲染真实组件。
 * 只在文档有可支持 props 时出现；不执行任意代码，不使用 eval。
 * 需要 portal / Provider / 渲染函数的组件走降级说明，不生成 createElement。
 */
function PropsPlayground({ doc }: { doc: ComponentDoc }) {
  const shim = PLAYGROUND_SHIMS[doc.name];
  const degradedReason = PLAYGROUND_DEGRADED[doc.name];
  const controls = useMemo(() => {
    // 组合型组件的文档记录的是子组件 props，自动控件无法映射到根组件。
    if (shim?.hideControls) return [];
    const built = buildControls(doc.props, doc.title);
    // 垫片提供了结构化 children 时，裸文本 children 控件没有意义，隐藏它。
    return shim?.children !== undefined
      ? built.filter((control) => control.name !== 'children')
      : built;
  }, [doc.props, doc.title, shim]);
  const [values, setValues] = useState<PlaygroundValues>(() => initialValues(controls));
  const [copied, setCopied] = useState(false);
  const baseId = useId();

  const ComponentExport = useMemo(() => {
    const candidate = (KynthosUI as unknown as Record<string, unknown>)[doc.name];
    if (typeof candidate === 'function' || (typeof candidate === 'object' && candidate !== null)) {
      return candidate as ComponentType<Record<string, unknown>>;
    }
    return null;
  }, [doc.name]);

  // 降级名单优先于“没有控件/导出不存在”的判断：说明本身就是该页的交付物。
  // 不读 ComponentExport、不生成 props、不渲染预览区与 JSX。
  if (degradedReason !== undefined) {
    return (
      <Section title="Props playground" id="props-playground">
        <p
          data-slot="playground-unavailable"
          className="k:max-w-2xl k:rounded-card k:border k:border-line k:bg-surface k:px-4 k:py-3 k:text-sm k:leading-relaxed k:text-ink-2"
        >
          {degradedPlaygroundMessage(doc.title, degradedReason)}
        </p>
      </Section>
    );
  }

  // Root 垫片自带触发器与状态；它忽略自动生成的 props 与 children。
  const PreviewRoot = shim?.Root ?? ComponentExport;
  if (PreviewRoot == null) return null;
  // 没有控件、没有垫片 children、也没有 Root 垫片时，预览只会是空白画布，不渲染。
  if (controls.length === 0 && shim?.children === undefined && shim?.Root === undefined) {
    return null;
  }

  const preview = buildPreview(controls, values);
  // 控件值优先于垫片默认值；垫片 children 只在没有文本 children 时使用。
  const previewProps = shim?.props != null ? {...shim.props, ...preview.props} : preview.props;
  const previewChildren = preview.children ?? shim?.children;
  const previewNote = PLAYGROUND_PREVIEW_NOTES[doc.name];
  const jsx = shim?.jsx ?? buildJsx(doc.name, controls, values, shim?.jsxChildren);
  const previewKey = JSON.stringify(values);
  const hasControls = controls.length > 0;

  return (
    <Section title="Props playground" id="props-playground">
      <div
        data-slot="props-playground"
        className={cn('k:grid k:gap-6', hasControls && 'k:lg:grid-cols-3')}
      >
        {hasControls ? (
          // 手机把预览排到控件之前，调到页面下半段时仍然看得到结果；
          // lg 三栏布局保持控件在左、预览在右的源码顺序。
          <div className="k:order-2 k:space-y-4 k:lg:order-none k:lg:col-span-1">
            {controls.map((control) => (
              <ControlField
                key={control.name}
                id={`${baseId}-${control.name}`}
                control={control}
                value={values[control.name]}
                onChange={(value) =>
                  setValues((current) => ({ ...current, [control.name]: value }))
                }
              />
            ))}
            <div className="k:flex k:flex-wrap k:items-center k:gap-2 k:border-t k:border-line k:pt-4">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="k:min-h-10 k:lg:min-h-0"
                onClick={() => {
                  setValues(initialValues(controls));
                  setCopied(false);
                }}
              >
                <RotateCcw className="k:size-3.5" aria-hidden="true" />
                Reset
              </Button>
              <CopyJsxButton jsx={jsx} copied={copied} onCopied={setCopied} />
            </div>
          </div>
        ) : null}

        {/* 手机把预览和 JSX 放进同一个网格流：预览 order-1、控件 order-2、
            JSX order-3；display:contents 让内层两块参与外层网格排序。
            桌面恢复块级容器，预览与 JSX 仍是同一列上下排列。 */}
        <div className={cn('k:contents k:lg:block', hasControls && 'k:lg:col-span-2')}>
          <div
            className={cn(
              'k:min-w-0 k:order-1 k:lg:order-none',
              // 手机吸顶：实测页头含安全区约 69px；top-16（64px）再加 8px
              // 内边距，预览内容从 72px 开始，不会被页头压住；不透明背景让
              // 滚动的控件从下面经过而不是透出来。
              hasControls &&
                'k:sticky k:top-16 k:z-10 k:bg-page k:pt-2 k:pb-2 k:lg:static k:lg:z-auto k:lg:bg-transparent k:lg:p-0',
            )}
          >
            {hasControls ? null : (
              <div className="k:mb-3 k:flex k:justify-end">
                <CopyJsxButton jsx={jsx} copied={copied} onCopied={setCopied} />
              </div>
            )}
            <div
              // Resizable 垫片的 aria-controls 指向这个预览区，否则 axe 报
              // aria-valid-attr-value（aria-controls 必须引用真实存在的元素）。
              id="playground-pane"
              data-slot="playground-preview"
              className="k:flex k:min-h-40 k:flex-wrap k:items-center k:gap-3 k:rounded-card k:border k:border-line k:bg-page k:p-6 k:text-ink"
            >
              {previewNote != null ? (
                <p
                  data-slot="playground-preview-note"
                  className="k:max-w-md k:text-sm k:leading-relaxed k:text-ink-2"
                >
                  {previewNote}
                </p>
              ) : null}
              <PlaygroundBoundary key={previewKey} componentName={doc.name}>
                {shim?.Root != null
                  ? createElement(PreviewRoot, {})
                  : previewChildren == null
                    ? createElement(PreviewRoot, previewProps)
                    : createElement(PreviewRoot, previewProps, previewChildren)}
              </PlaygroundBoundary>
            </div>
          </div>
          {/* JSX 源码不参与吸顶：手机看完控件再滚到这里复制代码。 */}
          <pre
            // 横向可滚动区域必须能被键盘聚焦（axe scrollable-region-focusable）。
            tabIndex={0}
            className="k:order-3 k:mt-3 k:overflow-x-auto k:rounded-card k:border k:border-line k:bg-inset k:p-3 k:font-mono k:text-xs k:leading-relaxed k:text-ink k:lg:order-none"
          >
            <code>{jsx}</code>
          </pre>
        </div>
      </div>
    </Section>
  );
}

export { PropsPlayground };
