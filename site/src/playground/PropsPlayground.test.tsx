import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { componentDocMetas, getComponentDemoMeta, loadComponentDoc } from '@/docs/registry';
import type { ComponentDoc } from '@/docs/types';
import { PropsPlayground } from './PropsPlayground';
import { PLAYGROUND_DEGRADED, PLAYGROUND_SHIMS, degradedPlaygroundMessage } from './playground-shims';

// M10 清零名单：这些组件在 M9 的 axe 报告里因 Playground 渲染崩溃产生
// console error，必须全部有垫片或降级处理，不允许再靠运行时报错兜底。
const M10_TARGETS = [
  'Citation',
  'CodeBlock',
  'CommandPalette',
  'ComplexSelector',
  'DateRangeInput',
  'Field',
  'FileIcon',
  'HoverCard',
  'Icon',
  'MoreMenu',
  'MultiSelector',
  'Outline',
  'PowerSearch',
  'SegmentedControl',
  'TimePicker',
  'Toast',
  'Tokenizer',
  'Tooltip',
  'TreeList',
];

// 受控浮层：open 由父级持有，Playground 必须自带触发器才能给出可交互预览。
const ROOT_SHIM_TARGETS = ['AlertDialog', 'Lightbox', 'MobileNav'];

const baseDoc: ComponentDoc = {
  slug: 'button',
  name: 'Button',
  title: 'Button',
  summary: 'A button.',
  category: 'controls',
  status: 'stable',
  batch: 1,
  props: [
    {
      name: 'variant',
      type: "'primary' | 'danger'",
      defaultValue: "'primary'",
      description: 'Visual variant.',
    },
    {
      name: 'isLoading',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Busy state.',
    },
    {
      name: 'children',
      type: 'ReactNode',
      defaultValue: '—',
      description: 'Button label.',
    },
  ],
  states: [],
  a11y: [],
  theming: [],
};

describe('Props Playground', () => {
  it('渲染控件、真实组件预览与 JSX', () => {
    render(<PropsPlayground doc={baseDoc} />);
    expect(screen.getByRole('heading', { name: 'Props playground' })).toBeInTheDocument();
    expect(screen.getByLabelText('variant')).toHaveTextContent('primary');
    expect(screen.getByLabelText('isLoading')).not.toBeChecked();
    expect(screen.getByLabelText('children')).toHaveValue('Button');
    // 预览里的真实 Button，以及生成的 JSX。
    expect(screen.getByText('<Button>Button</Button>')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Button' })).toBeInTheDocument();
  });

  it('改动控件后预览与 JSX 同步，Reset 恢复', async () => {
    const user = userEvent.setup();
    render(<PropsPlayground doc={baseDoc} />);

    const variant = screen.getByLabelText('variant');
    // jsdom 里文档尚未聚焦时，Radix Select 的第一次 focus 会触发 window blur；
    // 先聚焦触发器再打开列表，避免列表被环境噪音关掉。
    variant.focus();
    await user.click(variant);
    await user.click(await screen.findByRole('option', { name: 'danger' }));
    expect(screen.getByText('<Button variant="danger">Button</Button>')).toBeInTheDocument();

    await user.click(screen.getByLabelText('isLoading'));
    expect(
      screen.getByText('<Button variant="danger" isLoading>Button</Button>'),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByText('<Button>Button</Button>')).toBeInTheDocument();
    expect(screen.getByLabelText('variant')).toHaveTextContent('primary');
  });

  it('组件导出不存在时不渲染面板', () => {
    render(<PropsPlayground doc={{ ...baseDoc, name: 'NoSuchComponent' }} />);
    expect(screen.queryByRole('heading', { name: 'Props playground' })).not.toBeInTheDocument();
  });

  it('没有可支持 props 时不渲染面板', () => {
    render(<PropsPlayground doc={{ ...baseDoc, props: [] }} />);
    expect(screen.queryByRole('heading', { name: 'Props playground' })).not.toBeInTheDocument();
  });

  it('M10 的 19 个组件都进入垫片或降级名单', () => {
    for (const name of M10_TARGETS) {
      const handled = PLAYGROUND_SHIMS[name] !== undefined || PLAYGROUND_DEGRADED[name] !== undefined;
      expect(handled, `${name} 既没有垫片也没有降级`).toBe(true);
    }
  });

  it('受控浮层的 Root 垫片在预览里给出真实触发器', async () => {
    for (const name of ROOT_SHIM_TARGETS) {
      const meta = componentDocMetas.find((entry) => entry.name === name);
      expect(meta, `${name} 缺少 .doc.ts`).toBeDefined();
      expect(PLAYGROUND_SHIMS[name]?.Root, `${name} 没有 Root 垫片`).toBeDefined();
      const doc = await loadComponentDoc(meta!.slug);
      const { unmount } = render(<PropsPlayground doc={doc} />);
      const preview = document.querySelector('[data-slot="playground-preview"]');
      expect(preview, `${name} 没有渲染预览区`).not.toBeNull();
      expect(preview?.querySelector('button'), `${name} 预览里没有触发器`).not.toBeNull();
      unmount();
    }
  });

  it('垫片与降级名单里的每个组件都有对应文档与至少一个 demo', () => {
    const names = [...Object.keys(PLAYGROUND_SHIMS), ...Object.keys(PLAYGROUND_DEGRADED)];
    expect(names.length).toBeGreaterThan(0);
    for (const name of names) {
      const meta = componentDocMetas.find((entry) => entry.name === name);
      expect(meta, `${name} 缺少 .doc.ts`).toBeDefined();
      expect(getComponentDemoMeta(meta!.slug).length, `${name} 缺少 demo`).toBeGreaterThan(0);
    }
  });

  it('降级说明是英文、指向 live demos，且不出现 “failed to render”', () => {
    const message = degradedPlaygroundMessage('Toast', 'It needs a provider.');
    expect(message).toContain('Toast');
    expect(message).toContain('It needs a provider.');
    expect(message).toMatch(/live demos above/);
    expect(message).not.toMatch(/failed to render/i);
  });

  it('垫片提供结构化默认值，标量控件仍可调', async () => {
    const user = userEvent.setup();
    const doc: ComponentDoc = {
      ...baseDoc,
      slug: 'code-block',
      name: 'CodeBlock',
      title: 'Code block',
      props: [
        { name: 'code', type: 'string', description: 'Code to display.' },
        {
          name: 'hasLineNumbers',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Show the line-number gutter.',
        },
      ],
    };
    render(<PropsPlayground doc={doc} />);

    // 文档只给 code 标量时会渲染成空代码块；垫片补上可读的代码。
    expect(screen.getByText('const answer = 42;')).toBeInTheDocument();
    expect(screen.getByText('console.log(answer);')).toBeInTheDocument();

    await user.click(screen.getByLabelText('hasLineNumbers'));
    expect(screen.getByLabelText('hasLineNumbers')).toBeChecked();
    expect(screen.getByText('<CodeBlock hasLineNumbers />')).toBeInTheDocument();
    expect(screen.getByText('const answer = 42;')).toBeInTheDocument();
  });

  it('children 垫片给结构型组件提供合法子节点', () => {
    const doc: ComponentDoc = {
      ...baseDoc,
      slug: 'field',
      name: 'Field',
      title: 'Field',
      props: [{ name: 'label', type: 'ReactNode', description: 'Label text.' }],
    };
    render(<PropsPlayground doc={doc} />);

    expect(
      screen.getByText(
        '<Field label="Field"><Input aria-label="Field control" placeholder="Type here" /></Field>',
      ),
    ).toBeInTheDocument();
    // Field 用 label 关联子控件；垫片 Input 拿到了可访问名。
    expect(screen.getByRole('textbox', { name: 'Field' })).toBeInTheDocument();
  });
});
