import { useState } from 'react';
import type { DemoEntry } from '@/docs/types';
import { Field, Slider } from '@kynthos/ui';


// 基础：单值、非受控。没有可见 label 时用 aria-label 命名 thumb；
// Field 组合里 htmlFor 负责点击聚焦（thumb 是原生 button），名称仍来自 aria-labelledby。
function BasicDemo() {
  return (
    <div className="k:grid k:max-w-sm k:gap-2">
      <Slider aria-label="Playback volume" defaultValue={40} />
      <p className="k:text-xs k:text-ink-3">
        Drag the thumb, or focus it and use the arrow keys.
      </p>
    </div>
  );
}

// 范围与步长：min/max 界定可选区间，step 同时决定指针吸附和方向键步进；
// PageUp/PageDown（以及 Shift+方向键）一次走十步。
function StepRangeDemo() {
  return (
    <div className="k:grid k:max-w-sm k:gap-2">
      <Slider
        aria-label="Room temperature"
        defaultValue={21}
        min={16}
        max={30}
        step={0.5}
      />
      <div className="k:flex k:justify-between k:text-xs k:tabular-nums k:text-ink-3">
        <span>16 °C</span>
        <span>30 °C</span>
      </div>
    </div>
  );
}

function DisabledDemo() {
  return (
    <div className="k:grid k:max-w-sm k:gap-2">
      <Slider aria-label="Playback volume" defaultValue={65} disabled />
      <p className="k:text-xs k:text-ink-3">
        A disabled slider leaves the Tab order, ignores pointer and keyboard
        input, and keeps its value readable.
      </p>
    </div>
  );
}

// Field 组合：Field 通过 cloneElement 把可见 label 的 id 作为
// aria-labelledby、把 hint 与 error 合并进 aria-describedby 注入给 Slider，
// Slider 再原样落到 thumb 上；error 同时让填充变 danger、thumb 变 danger-ink。
function FieldDemo() {
  return (
    <Field
      label="Daily study goal"
      hint="Minutes of focused study per day."
      error="Study goals are locked while your plan is being reviewed."
      className="k:max-w-sm"
    >
      <Slider defaultValue={90} min={0} max={240} step={15} />
    </Field>
  );
}

// 受控 + 可见数值：value 由父组件持有，onValueChange 持续回传；
// 右侧数字只是视觉补充，读屏通过 thumb 的 aria-valuenow 得到同一个值。
function ControlledValueDemo() {
  const [value, setValue] = useState(32);

  return (
    <div className="k:grid k:max-w-sm k:gap-2">
      <div className="k:flex k:items-baseline k:justify-between k:gap-2">
        <span className="k:text-sm k:text-ink">Font size</span>
        <span className="k:text-sm k:tabular-nums k:text-ink-3">{value} px</span>
      </div>
      <Slider
        aria-label="Font size"
        value={value}
        onValueChange={setValue}
        min={12}
        max={48}
        step={2}
      />
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'basic',
    title: 'Basic slider',
    description:
      'One thumb over a filled track. Drag it with a pointer, or focus it and use the arrow keys; the new value is announced by the thumb as it changes.',
    render: BasicDemo,
  },
  {
    id: 'step-range',
    title: 'Range and step',
    description:
      'min and max bound the selectable range, and step controls both pointer snapping and the arrow-key increment. PageUp and PageDown move ten steps, and Home and End jump to the bounds.',
    render: StepRangeDemo,
  },
  {
    id: 'disabled',
    title: 'Disabled',
    description:
      'disabled uses Radix’s native data-disabled state: the thumb is out of the Tab order, pointer and keyboard input are ignored, and the control dims while keeping its value visible.',
    render: DisabledDemo,
  },
  {
    id: 'field',
    title: 'Inside Field',
    description:
      'Field names the thumb with its visible label through aria-labelledby and describes it with the hint and error through aria-describedby. The error also turns the fill and thumb danger as a second signal beside the text.',
    render: FieldDemo,
  },
  {
    id: 'controlled-value',
    title: 'Controlled with a visible value',
    description:
      'The parent owns the value and receives every change through onValueChange, so the number on the right follows the drag and the keyboard. The thumb still announces the same value to assistive technology.',
    render: ControlledValueDemo,
  },
];
