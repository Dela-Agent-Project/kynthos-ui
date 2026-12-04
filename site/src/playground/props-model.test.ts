import { describe, expect, it } from 'vitest';
import type { PropRow } from '@/docs/types';
import {
  buildControls,
  buildJsx,
  buildPreview,
  initialValues,
  isPropIncluded,
} from './props-model';

const prop = (row: Partial<PropRow> & Pick<PropRow, 'name' | 'type'>): PropRow => ({
  description: 'desc',
  ...row,
});

const BUTTON_PROPS: PropRow[] = [
  prop({ name: 'variant', type: "'primary' | 'danger'", defaultValue: "'primary'" }),
  prop({ name: 'size', type: "'sm' | 'lg'", defaultValue: "'lg'" }),
  prop({ name: 'isLoading', type: 'boolean', defaultValue: 'false' }),
  prop({ name: 'width', type: 'number' }),
  prop({ name: 'disabledMessage', type: 'string' }),
  prop({ name: 'children', type: 'ReactNode' }),
  prop({ name: 'onClick', type: 'MouseEventHandler<HTMLButtonElement>' }),
  prop({ name: 'icon', type: 'ReactNode' }),
  prop({ name: 'columns', type: 'TableColumn[]' }),
];

describe('Props Playground 数据模型', () => {
  it('只生成支持类型的控件，跳过回调、图标槽与对象', () => {
    const controls = buildControls(BUTTON_PROPS, 'Button');
    expect(controls.map((control) => control.name)).toEqual([
      'variant',
      'size',
      'isLoading',
      'width',
      'disabledMessage',
      'children',
    ]);
    expect(controls.map((control) => control.kind)).toEqual([
      'enum',
      'enum',
      'boolean',
      'number',
      'string',
      'textarea',
    ]);
    expect(controls[0]?.initial).toBe('primary');
    expect(controls[1]?.initial).toBe('lg');
    expect(controls[2]?.initial).toBe(false);
    expect(controls[3]?.initial).toBeUndefined();
    expect(controls[5]?.initial).toBe('Button');
  });

  it('不为声明为 never 的 prop 生成控件', () => {
    const controls = buildControls(
      [
        prop({ name: 'children', type: 'never' }),
        prop({ name: 'radius', type: "'chip' | 'card' | 'full'", defaultValue: "'chip'" }),
      ],
      'Skeleton',
    );
    expect(controls.map((control) => control.name)).toEqual(['radius']);
  });

  it('枚举没有文档默认值时取第一项，文本字段按标题播种', () => {
    const controls = buildControls(
      [
        prop({ name: 'tone', type: "'neutral' | 'danger'" }),
        prop({ name: 'label', type: 'string' }),
      ],
      'Toolbar',
    );
    expect(controls[0]?.initial).toBe('neutral');
    expect(controls[0]?.hasDefault).toBe(false);
    expect(controls[1]?.initial).toBe('Toolbar');
  });

  it('没有默认值的布尔与数字不参与初始 props', () => {
    const controls = buildControls(
      [
        prop({ name: 'isOpen', type: 'boolean' }),
        prop({ name: 'maxHeight', type: 'number' }),
        prop({ name: 'width', type: 'number', defaultValue: '640' }),
      ],
      'Demo',
    );
    expect(isPropIncluded(controls[0]!, false)).toBe(false);
    expect(isPropIncluded(controls[1]!, undefined)).toBe(false);
    expect(isPropIncluded(controls[2]!, 640)).toBe(false);
    expect(isPropIncluded(controls[2]!, 320)).toBe(true);
    expect(isPropIncluded(controls[2]!, '')).toBe(false);
  });

  it('预览只传偏离默认值的 prop，并把 children 作为子节点', () => {
    const controls = buildControls(BUTTON_PROPS, 'Button');
    const values = { ...initialValues(controls), variant: 'danger', isLoading: true, children: 'Delete' };
    expect(buildPreview(controls, values)).toEqual({
      props: { variant: 'danger', isLoading: true },
      children: 'Delete',
    });
  });

  it('生成可复制的 JSX，字符串引号被转义', () => {
    const controls = buildControls(BUTTON_PROPS, 'Button');
    const values = {
      ...initialValues(controls),
      variant: 'danger',
      isLoading: true,
      width: 120,
      disabledMessage: 'Say "later"',
      children: 'Delete',
    };
    expect(buildJsx('Button', controls, values)).toBe(
      '<Button variant="danger" isLoading width={120} disabledMessage="Say &quot;later&quot;">Delete</Button>',
    );
    expect(buildJsx('Button', controls, initialValues(controls))).toBe('<Button>Button</Button>');
  });

  it('多行 children 缩进换行', () => {
    const controls = buildControls(BUTTON_PROPS, 'Button');
    const values = { ...initialValues(controls), children: 'One\nTwo' };
    expect(buildJsx('Button', controls, values)).toBe('<Button>\n  One\n  Two\n</Button>');
  });
});
