import { useState } from 'react';
import {
  Folder,
  Home,
  Inbox,
  Plus,
  Settings,
  Users,
} from 'lucide-react';
import {
  Badge,
  SideNav,
  SideNavCollapseButton,
  SideNavHeading,
  SideNavItem,
  SideNavSection,
} from '@kynthos/ui';
import type { DemoEntry } from '@/docs/types';

const destinations = [
  { id: 'home', label: 'Home', icon: <Home className="k:size-4" aria-hidden="true" /> },
  { id: 'inbox', label: 'Inbox', icon: <Inbox className="k:size-4" aria-hidden="true" /> },
  { id: 'projects', label: 'Projects', icon: <Folder className="k:size-4" aria-hidden="true" /> },
  { id: 'team', label: 'Team', icon: <Users className="k:size-4" aria-hidden="true" /> },
  { id: 'settings', label: 'Settings', icon: <Settings className="k:size-4" aria-hidden="true" /> },
];

// 受控选中：点击条目切换当前页，aria-current 与高亮同步变化。
function BasicDemo() {
  const [active, setActive] = useState('inbox');
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div className="k:h-96 k:overflow-hidden k:rounded-card k:border k:border-line">
      <SideNav
        collapsible={{ isCollapsed: collapsed, onCollapsedChange: setCollapsed }}
        header={<SideNavHeading heading="Acme Console" superheading="Acme" subheading="Production" />}
        topContent={
          <button
            type="button"
            aria-label="New project"
            className={`k:flex k:w-full k:items-center k:justify-center k:gap-1.5 k:rounded-control k:border k:border-line k:bg-surface k:py-1.5 k:text-xs k:font-medium k:text-ink k:hover:bg-hover ${
              collapsed ? 'k:px-0' : 'k:px-2'
            }`}
          >
            <Plus className="k:size-3.5 k:shrink-0" aria-hidden="true" />
            {collapsed ? null : <span className="k:truncate">New project</span>}
          </button>
        }
        footer={<p className="k:text-2xs k:text-ink-3">Signed in as ada@acme.test</p>}
        footerIcons={
          <button
            type="button"
            aria-label="Workspace settings"
            className="k:inline-flex k:size-control-sm k:items-center k:justify-center k:rounded-control k:text-ink-3 k:hover:bg-hover k:hover:text-ink"
          >
            <Settings className="k:size-4" aria-hidden="true" />
          </button>
        }
      >
        <SideNavSection title="Workspace">
          <SideNavItem
            label="Home"
            icon={destinations[0]?.icon}
            isSelected={active === 'home'}
            onClick={() => setActive('home')}
          />
          <SideNavItem
            label="Inbox"
            icon={destinations[1]?.icon}
            isSelected={active === 'inbox'}
            endContent={<Badge variant="count" count={4} label="4 unread" />}
            onClick={() => setActive('inbox')}
          />
          <SideNavItem
            label="Projects"
            icon={destinations[2]?.icon}
            collapsible
            onClick={() => setActive('projects')}
          >
            <SideNavItem
              label="Website"
              isSelected={active === 'website'}
              onClick={() => setActive('website')}
            />
            <SideNavItem
              label="Mobile app"
              isSelected={active === 'mobile'}
              onClick={() => setActive('mobile')}
            />
          </SideNavItem>
        </SideNavSection>
        <SideNavSection title="Organization">
          <SideNavItem
            label="Team"
            icon={destinations[3]?.icon}
            isSelected={active === 'team'}
            onClick={() => setActive('team')}
          />
          <SideNavItem
            label="Settings"
            icon={destinations[4]?.icon}
            isSelected={active === 'settings'}
            onClick={() => setActive('settings')}
          />
          <SideNavItem label="Billing" isDisabled />
        </SideNavSection>
      </SideNav>
    </div>
  );
}

// 受控折叠 + 侧栏外部的折叠按钮：两者共享同一状态。
function RailDemo() {
  const [isCollapsed, setIsCollapsed] = useState(true);
  return (
    <div className="k:flex k:items-start k:gap-3">
      <div className="k:h-80 k:overflow-hidden k:rounded-card k:border k:border-line">
        <SideNav
          collapsible={{ isCollapsed, onCollapsedChange: setIsCollapsed, hasButton: false }}
          header={<SideNavHeading heading="Acme" />}
        >
          <SideNavSection title="Workspace">
            {destinations.slice(0, 4).map((destination) => (
              <SideNavItem
                key={destination.id}
                label={destination.label}
                icon={destination.icon}
                isSelected={destination.id === 'home'}
              />
            ))}
          </SideNavSection>
        </SideNav>
      </div>
      <SideNavCollapseButton
        collapsible={{ isCollapsed, onCollapsedChange: setIsCollapsed }}
        label="Toggle navigation"
      />
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'basic',
    title: 'Sections, nesting and a live current page',
    description:
      'The selected destination carries aria-current="page". Projects uses the disclosure pattern: its toggle owns aria-expanded/aria-controls, and the nested links leave the tab order while closed.',
    render: BasicDemo,
  },
  {
    id: 'rail',
    title: 'Controlled icon rail',
    description:
      'An external SideNavCollapseButton shares the controlled config with the rail. Labels become sr-only, so the icon-only state still announces every destination.',
    render: RailDemo,
  },
];
