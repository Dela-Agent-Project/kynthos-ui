import { useId, useState } from 'react';
import type { DemoEntry } from '@/docs/types';
import { FormLayout, NumberInput } from '@kynthos/ui';

// 纵向：最常见的表单节奏，字段间距由 FormLayout 统一。
function VerticalDemo() {
  const [quantity, setQuantity] = useState<number | null>(2);
  const [price, setPrice] = useState<number | null>(9.99);

  return (
    <FormLayout className="k:max-w-sm">
      <NumberInput label="Quantity" value={quantity} onChange={setQuantity} min={1} />
      <NumberInput
        label="Unit price"
        value={price}
        onChange={setPrice}
        min={0}
        step={0.01}
        units="USD"
        formatValue={(value) => value.toFixed(2)}
      />
      <NumberInput label="Discount" value={0} onChange={() => {}} min={0} max={100} units="%" />
    </FormLayout>
  );
}

// 横向：天然成对的字段各占一个等宽轨道。
function HorizontalDemo() {
  const [width, setWidth] = useState<number | null>(640);
  const [height, setHeight] = useState<number | null>(480);

  return (
    <FormLayout direction="horizontal" className="k:max-w-md">
      <NumberInput label="Width" value={width} onChange={setWidth} units="px" />
      <NumberInput label="Height" value={height} onChange={setHeight} units="px" />
    </FormLayout>
  );
}

// 标签在起始侧：适合设置页。窄于 640px 时折回纵向。
function HorizontalLabelsDemo() {
  // 明暗两帧各挂载一次；useId 前缀让 label/htmlFor 在两帧里都指向本帧的控件。
  const id = useId();
  const nameId = `${id}-name`;
  const emailId = `${id}-email`;
  return (
    <FormLayout direction="horizontal-labels" className="k:max-w-md">
      <label className="k:text-sm k:font-medium k:text-ink" htmlFor={nameId}>
        Display name
      </label>
      <input
        id={nameId}
        defaultValue="Kynthos"
        className="k:h-control-md k:min-w-0 k:rounded-control k:border k:border-line-control k:bg-field k:px-3 k:text-sm k:text-ink k:outline-none k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:pointer-coarse:text-base"
      />
      <label className="k:text-sm k:font-medium k:text-ink" htmlFor={emailId}>
        Email
      </label>
      <input
        id={emailId}
        type="email"
        defaultValue="team@kynthos.dev"
        className="k:h-control-md k:min-w-0 k:rounded-control k:border k:border-line-control k:bg-field k:px-3 k:text-sm k:text-ink k:outline-none k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent k:pointer-coarse:text-base"
      />
    </FormLayout>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'vertical',
    title: 'Vertical (default)',
    description: 'One column, 16px between fields; the most scannable arrangement for ordinary forms.',
    render: VerticalDemo,
  },
  {
    id: 'horizontal',
    title: 'Horizontal',
    description: 'Each child gets one fractional grid track, so paired fields stay the same width.',
    render: HorizontalDemo,
  },
  {
    id: 'horizontal-labels',
    title: 'Labels beside fields',
    description:
      'A two-column grid with labels in the inline-start column; it collapses to a single column below 640px.',
    render: HorizontalLabelsDemo,
  },
];
