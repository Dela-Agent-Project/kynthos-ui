import { Building2, Check, Globe, User } from 'lucide-react';
import { NavMenu, NavMenuItem } from '@kynthos/ui';
import type { DemoEntry } from '@/docs/types';

function HeadingDemo() {
  return (
    <div className="k:flex k:items-center k:gap-1 k:rounded-card k:border k:border-line k:bg-surface k:px-3 k:py-2">
      <Building2 aria-hidden="true" className="k:size-4 k:text-ink-3" />
      <span className="k:text-sm k:font-semibold k:text-ink">Acme Console</span>
      <NavMenu label="Workspace menu">
        <NavMenuItem isSelected label="Acme production" onClick={() => {}} />
        <NavMenuItem description="Staging environment" label="Acme staging" onClick={() => {}} />
        <NavMenuItem description="Personal sandbox" label="Playground" onClick={() => {}} />
      </NavMenu>
    </div>
  );
}

function AccountDemo() {
  return (
    <div className="k:flex k:items-center k:gap-1">
      <span className="k:text-sm k:text-ink">ada@acme.test</span>
      <NavMenu label="Account menu">
        <NavMenuItem icon={<User className="k:size-4" />} label="Profile" />
        <NavMenuItem icon={<Globe className="k:size-4" />} label="Language: English" />
        <NavMenuItem icon={<Check className="k:size-4" />} isSelected label="Signed in as owner" />
        <NavMenuItem href="#sign-out" label="Sign out" />
      </NavMenu>
    </div>
  );
}

function StatesDemo() {
  return (
    <div className="k:flex k:flex-wrap k:items-center k:gap-6">
      <NavMenu label="Text trigger" trigger="Product" />
      <NavMenu label="Menu with a disabled row">
        <NavMenuItem label="Overview" />
        <NavMenuItem isDisabled label="Changelog (locked)" />
        <NavMenuItem href="#docs" label="Docs" />
      </NavMenu>
    </div>
  );
}

const demos: DemoEntry[] = [
  {
    id: 'nav-menu-heading',
    title: 'Heading switch',
    description: 'Place the chevron beside a workspace title; the current workspace carries aria-current.',
    openVia: 'click',
    portal: true,
    render: HeadingDemo,
  },
  {
    id: 'nav-menu-account',
    title: 'Account menu',
    description: 'Rows with icons, a selected marker, and a plain link row.',
    openVia: 'click',
    portal: true,
    render: AccountDemo,
  },
  {
    id: 'nav-menu-states',
    title: 'Trigger and row states',
    description: 'A text trigger, a disabled row, and a link row in one menu.',
    openVia: 'click',
    portal: true,
    render: StatesDemo,
  },
];

export { demos };
