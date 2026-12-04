import { Check, Copy, RotateCcw } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { Badge, Button, Input } from '@kynthos/ui';
import { CodeSample } from '@/docs/CodeSample';
import { Section } from '@/docs/ui';
import { copyText } from '@/lib/clipboard';
import { useAppearance } from '@/lib/theme';
import {
  EDITOR_COLOR_TOKENS,
  RADIUS_MAX,
  RADIUS_MIN,
  RADIUS_STEP,
  applyEditorState,
  clearEditorOverrides,
  editorRadiusPair,
  formatThemeCss,
  isEditorStateEqual,
  readEditorState,
  type EditorState,
} from './theme-editor';

interface EditorModel {
  baseline: EditorState;
  values: EditorState;
}

function ColorField({
  id,
  label,
  token,
  value,
  onChange,
}: {
  id: string;
  label: string;
  token: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div data-slot="theme-editor-color">
      <label htmlFor={id} className="k:text-xs k:font-medium k:text-ink">
        {label}
      </label>
      <div className="k:mt-1 k:flex k:items-center k:gap-2">
        {/* 取色器沿用库的 Input 变体与焦点环，只把尺寸压成 44px 方块。 */}
        <Input
          id={id}
          type="color"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="k:h-11 k:w-11 k:cursor-pointer k:p-0.5"
        />
        <code className="k:font-mono k:text-xs k:text-ink-2">{value}</code>
      </div>
      <p className="k:mt-0.5 k:font-mono k:text-xs k:text-ink-3">{token}</p>
    </div>
  );
}

/**
 * Themes 页的实时 token 编辑器。
 * 覆盖写在 <html> 的内联样式上，只影响当前页面会话；不改 localStorage、不改品牌选择。
 */
function ThemeEditor() {
  const { brand, resolved } = useAppearance();
  const [model, setModel] = useState<EditorModel | null>(null);
  const [copied, setCopied] = useState(false);
  const baseId = useId();

  // 品牌/明暗变化时清掉旧覆盖，重新读取基线。
  useEffect(() => {
    clearEditorOverrides();
    const baseline = readEditorState();
    setModel({ baseline, values: baseline });
  }, [brand, resolved]);

  // 覆盖只在编辑期间存在；离开页面（卸载）也会清掉。
  useEffect(() => {
    if (!model) return;
    if (isEditorStateEqual(model.values, model.baseline)) {
      clearEditorOverrides();
      return;
    }
    applyEditorState(model.values);
    return () => clearEditorOverrides();
  }, [model]);

  if (!model) return null;

  const { baseline, values } = model;

  function updateColor(key: 'accent' | 'surface' | 'field' | 'ink', value: string) {
    setModel((current) =>
      current == null ? current : { ...current, values: { ...current.values, [key]: value } },
    );
  }

  function updateRadius(next: number) {
    const pair = editorRadiusPair(next);
    setModel((current) =>
      current == null
        ? current
        : {
            ...current,
            values: { ...current.values, radiusControl: pair.control, radiusCard: pair.card },
          },
    );
  }

  return (
    <Section title="Token editor" id="token-editor">
      <div data-slot="theme-editor" className="k:grid k:gap-6 k:lg:grid-cols-3">
        <div className="k:space-y-4 k:lg:col-span-1">
          <div className="k:grid k:grid-cols-2 k:gap-4">
            {EDITOR_COLOR_TOKENS.map((item) => (
              <ColorField
                key={item.key}
                id={`${baseId}-${item.key}`}
                label={item.label}
                token={item.token}
                value={values[item.key]}
                onChange={(value) => updateColor(item.key, value)}
              />
            ))}
          </div>

          <div data-slot="theme-editor-radius">
            <div className="k:flex k:items-baseline k:justify-between k:gap-2">
              <label htmlFor={`${baseId}-radius`} className="k:text-xs k:font-medium k:text-ink">
                Radius
              </label>
              <code className="k:font-mono k:text-xs k:text-ink-2">{values.radiusControl}rem</code>
            </div>
            <input
              id={`${baseId}-radius`}
              type="range"
              min={RADIUS_MIN}
              max={RADIUS_MAX}
              step={RADIUS_STEP}
              value={values.radiusControl}
              onChange={(event) => updateRadius(Number(event.target.value))}
              className="k:mt-2 k:h-11 k:w-full k:cursor-pointer"
              style={{ accentColor: 'var(--kynthos-accent)' }}
            />
            <p className="k:mt-1 k:font-mono k:text-xs k:text-ink-3">
              --kynthos-radius-control / --kynthos-radius-card
            </p>
          </div>

          <div className="k:flex k:flex-wrap k:items-center k:gap-2 k:border-t k:border-line k:pt-4">
            <Button
              type="button"
              variant="secondary"
              size="lg"
              onClick={() => setModel({ baseline, values: baseline })}
            >
              <RotateCcw className="k:size-3.5" aria-hidden="true" />
              Reset
            </Button>
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={async () => {
                setCopied(await copyText(formatThemeCss(values)));
              }}
            >
              {copied ? (
                <Check className="k:size-3.5" aria-hidden="true" />
              ) : (
                <Copy className="k:size-3.5" aria-hidden="true" />
              )}
              {copied ? 'Copied' : 'Copy CSS'}
            </Button>
          </div>
        </div>

        <div className="k:min-w-0 k:lg:col-span-2">
          <div
            data-slot="theme-editor-preview"
            className="k:rounded-card k:border k:border-line k:bg-page k:p-5 k:text-ink"
          >
            <div className="k:flex k:flex-wrap k:items-center k:gap-2">
              <Button>Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="danger">Danger</Button>
              <Badge tone="accent">Accent</Badge>
              <Badge tone="success">Success</Badge>
            </div>
            <div className="k:mt-5 k:grid k:gap-4 k:sm:grid-cols-2">
              <div>
                <label htmlFor={`${baseId}-preview-field`} className="k:text-xs k:text-ink-2">
                  Field
                </label>
                <Input id={`${baseId}-preview-field`} type="text" defaultValue="Study plan" size="sm" />
              </div>
              <div className="k:rounded-card k:border k:border-line k:bg-surface k:p-3">
                <p className="k:text-sm k:font-medium k:text-ink">Surface card</p>
              </div>
            </div>
          </div>
          <CodeSample
            code={formatThemeCss(values)}
            lang="css"
            label="theme.css"
            className="k:mt-3"
          />
        </div>
      </div>
    </Section>
  );
}

export { ThemeEditor };
