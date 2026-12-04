import { useState } from 'react';
import { Icon, Input, InputGroup, InputGroupText } from '@kynthos/ui';
import { AtSign, Link2 } from 'lucide-react';
import type { DemoEntry } from '@/docs/types';

// 前后缀文本：协议前缀与单位后缀，两侧共用一条边框。
function UrlDemo() {
  const [url, setUrl] = useState('kynthos');
  return (
    <div className="k:grid k:max-w-md k:gap-3">
      <InputGroup label="Website" description="The address that appears on your profile.">
        <InputGroupText>https://</InputGroupText>
        <Input
          aria-label="Site name"
          value={url}
          onChange={(event) => setUrl(event.target.value)}
        />
        <InputGroupText>.changyo.me</InputGroupText>
      </InputGroup>
      <InputGroup label="Amount">
        <InputGroupText>$</InputGroupText>
        <Input aria-label="Amount" defaultValue="48.00" inputMode="decimal" />
        <InputGroupText>USD</InputGroupText>
      </InputGroup>
    </div>
  );
}

// 尺寸档：行高与内边距一起变化，组内成员使用同一档。
function SizesDemo() {
  return (
    <div className="k:grid k:max-w-md k:gap-3">
      <InputGroup label="Small" size="sm">
        <InputGroupText size="sm">@</InputGroupText>
        <Input aria-label="Small handle" size="sm" defaultValue="changyo" />
      </InputGroup>
      <InputGroup label="Medium" size="md">
        <InputGroupText size="md">@</InputGroupText>
        <Input aria-label="Medium handle" size="md" defaultValue="changyo" />
      </InputGroup>
      <InputGroup label="Large" size="lg">
        <InputGroupText size="lg">@</InputGroupText>
        <Input aria-label="Large handle" size="lg" defaultValue="changyo" />
      </InputGroup>
    </div>
  );
}

// 状态：禁用整组与错误提示。
function StatesDemo() {
  return (
    <div className="k:grid k:max-w-md k:gap-3">
      <InputGroup
        label="Workspace slug"
        isDisabled
        disabledMessage="The workspace slug is managed by your organization."
      >
        <InputGroupText>
          <Icon icon={Link2} size="xsm" />
          <span>dela.app/</span>
        </InputGroupText>
        <Input aria-label="Workspace slug" defaultValue="research" disabled size="md" />
      </InputGroup>
      <InputGroup
        label="Email"
        isRequired
        status={{ type: 'error', message: 'This address is already in use.' }}
      >
        <InputGroupText>
          <Icon icon={AtSign} size="xsm" />
        </InputGroupText>
        <Input aria-label="Email" defaultValue="taken@sjtu.edu.cn" aria-invalid />
      </InputGroup>
      <InputGroup label="Seats" isOptional status={{ type: 'success', message: 'Seats are available.' }}>
        <Input aria-label="Seats" defaultValue="12" />
        <InputGroupText>seats</InputGroupText>
      </InputGroup>
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'addons',
    title: 'Prefix and suffix addons',
    description:
      'InputGroupText renders a short fixed prefix or suffix on the inset surface; the group draws one border and one focus ring around the row.',
    render: UrlDemo,
  },
  {
    id: 'sizes',
    title: 'Sizes',
    description: 'sm/md/lg set the row height and addon padding; pass the same size to the member input.',
    render: SizesDemo,
  },
  {
    id: 'states',
    title: 'Disabled, required and status',
    description:
      'A disabled group stays readable and blocks native members; status messages sit below the row and errors turn the border danger.',
    render: StatesDemo,
  },
];
