import { useState } from 'react';
import type { DemoEntry } from '@/docs/types';
import { FormLayout, NumberInput } from '@kynthos/ui';

// 受控数字输入：值由演示自己持有，提交结果写在下方，方便看到
// 「Enter/失焦才提交」的闭环。
function QuantityDemo() {
  const [quantity, setQuantity] = useState<number | null>(3);

  return (
    <div className="k:grid k:max-w-xs k:gap-3">
      <NumberInput
        label="Quantity"
        description="Between 1 and 20. Type a value and press Enter or leave the field."
        value={quantity}
        onChange={setQuantity}
        min={1}
        max={20}
        hasClear
        hasNumberSteppers
        units="seats"
      />
      <p role="status" className="k:text-xs k:text-ink-3">
        Committed value: {quantity ?? '(none)'}
      </p>
    </div>
  );
}

// 尺寸、必填、只读、禁用与错误状态同屏对照。
function StatesDemo() {
  return (
    <FormLayout className="k:max-w-sm">
      <NumberInput label="Small" size="sm" value={28} onChange={() => {}} />
      <NumberInput label="Medium (default)" value={32} onChange={() => {}} />
      <NumberInput label="Large" size="lg" value={40} onChange={() => {}} />
      <NumberInput label="Required" value={2} isRequired onChange={() => {}} />
      <NumberInput label="Read-only" value={7} isReadOnly onChange={() => {}} />
      <NumberInput
        label="Disabled"
        value={3}
        isDisabled
        disabledMessage="Seats are managed by an administrator."
        onChange={() => {}}
      />
      <NumberInput
        label="Invalid"
        value={120}
        max={100}
        onChange={() => {}}
        status={{ type: 'error', message: 'Must be 100 or less.' }}
      />
    </FormLayout>
  );
}

// 小数、整数限定与格式化显示：价格保留两位小数，座位只接受整数，
// 百分比在未聚焦时显示 % 后缀。
function PrecisionDemo() {
  const [price, setPrice] = useState<number | null>(0.5);
  const [seats, setSeats] = useState<number | null>(12);
  const [percent, setPercent] = useState<number | null>(42);

  return (
    <FormLayout direction="horizontal" className="k:max-w-lg">
      <NumberInput
        label="Price"
        value={price}
        onChange={setPrice}
        min={0}
        step={0.01}
        units="USD"
        formatValue={(value) => value.toFixed(2)}
      />
      <NumberInput
        label="Seats"
        value={seats}
        onChange={setSeats}
        min={1}
        isIntegerOnly
        hasNumberSteppers
        description="Whole numbers only."
      />
      <NumberInput
        label="Completion"
        value={percent}
        onChange={setPercent}
        min={0}
        max={100}
        isWheelEnabled={false}
        formatValue={(value) => `${value}%`}
      />
    </FormLayout>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'quantity',
    title: 'Committed values',
    description:
      'Typing is never interrupted: the value is committed on Enter or blur, clamped to min/max, and the clear button reports null.',
    render: QuantityDemo,
  },
  {
    id: 'states',
    title: 'Sizes and states',
    description:
      'sm/md/lg share the control height scale with Input. Required, read-only, disabled and error states keep their own visual and ARIA treatment.',
    render: StatesDemo,
  },
  {
    id: 'precision',
    title: 'Decimals, integers and formatting',
    description:
      'step 0.01 for money, isIntegerOnly for counts, and formatValue for the resting display; the plain number appears while editing.',
    render: PrecisionDemo,
  },
];
