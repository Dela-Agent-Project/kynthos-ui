import { Home } from 'lucide-react';
import { BreadcrumbItem, Breadcrumbs } from '@kynthos/ui';
import type { DemoEntry } from '@/docs/types';

// 默认形态：最后一项自动成为当前页。
function BasicDemo() {
  return (
    <Breadcrumbs className="k:w-full">
      <BreadcrumbItem href="#home" startIcon={<Home aria-hidden="true" className="k:size-3.5" />}>
        Home
      </BreadcrumbItem>
      <BreadcrumbItem href="#projects">Projects</BreadcrumbItem>
      <BreadcrumbItem href="#projects/kynthos">Kynthos</BreadcrumbItem>
      <BreadcrumbItem>Design tokens</BreadcrumbItem>
    </Breadcrumbs>
  );
}

// 自定义分隔符与 supporting 变体。
function VariantsDemo() {
  return (
    <div className="k:grid k:w-full k:gap-4">
      <Breadcrumbs separator="›" label="Docs path">
        <BreadcrumbItem href="#docs">Docs</BreadcrumbItem>
        <BreadcrumbItem href="#docs/components">Components</BreadcrumbItem>
        <BreadcrumbItem>Breadcrumbs</BreadcrumbItem>
      </Breadcrumbs>
      <Breadcrumbs variant="supporting" separator={<span aria-hidden="true">→</span>} label="Settings path">
        <BreadcrumbItem href="#settings">Settings</BreadcrumbItem>
        <BreadcrumbItem href="#settings/team">Team</BreadcrumbItem>
        <BreadcrumbItem>Members</BreadcrumbItem>
      </Breadcrumbs>
    </div>
  );
}

// 显式当前项与按钮形态。
function CurrentDemo() {
  return (
    <Breadcrumbs label="Filter path">
      <BreadcrumbItem onClick={() => {}}>All files</BreadcrumbItem>
      <BreadcrumbItem isCurrent>Recent</BreadcrumbItem>
      <BreadcrumbItem href="#archive">Archive</BreadcrumbItem>
    </Breadcrumbs>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'basic',
    title: 'A trail to the current page',
    description:
      'The nav landmark is named Breadcrumb and the trail is an ordered list. The last crumb is plain text with aria-current="page"; separators are decorative and not announced.',
    render: BasicDemo,
  },
  {
    id: 'variants',
    title: 'Separators and density',
    description:
      'Any node can be a separator (it stays aria-hidden). The supporting variant drops to a smaller size for dense surfaces.',
    render: VariantsDemo,
  },
  {
    id: 'current',
    title: 'Explicit current crumb',
    description:
      'isCurrent marks a crumb that is not last; the automatic last-item fallback is then off. A crumb without href renders as a button when onClick is provided.',
    render: CurrentDemo,
  },
];
