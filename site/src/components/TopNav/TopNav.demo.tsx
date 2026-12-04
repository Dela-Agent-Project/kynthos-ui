import { useState } from 'react';
import { Bell, Search } from 'lucide-react';
import { Button, TopNav, TopNavHeading, TopNavItem } from '@kynthos/ui';
import type { DemoEntry } from '@/docs/types';

const destinations = [
  { id: 'home', label: 'Home' },
  { id: 'projects', label: 'Projects' },
  { id: 'reports', label: 'Reports' },
  { id: 'team', label: 'Team' },
];

// 受控当前页：点击条目切换 aria-current 与下划线。
function BasicDemo() {
  const [active, setActive] = useState('home');
  return (
    <div className="k:w-full k:overflow-hidden k:rounded-card k:border k:border-line">
      <TopNav
        heading={
          <TopNavHeading
            logo={
              <span className="k:flex k:size-6 k:items-center k:justify-center k:rounded-chip k:bg-accent k:text-xs k:font-semibold k:text-on-accent">
                A
              </span>
            }
            heading="Acme"
            subheading="Production"
          />
        }
        endContent={<Button size="sm">Sign in</Button>}
      >
        {destinations.map((destination) => (
          <TopNavItem
            key={destination.id}
            label={destination.label}
            isSelected={active === destination.id}
            onClick={() => setActive(destination.id)}
          />
        ))}
      </TopNav>
    </div>
  );
}

// 三区布局：中间搜索框，右侧图标按钮；窄屏时整条换行。
function CenterDemo() {
  return (
    <div className="k:w-full k:overflow-hidden k:rounded-card k:border k:border-line">
      <TopNav
        heading={<TopNavHeading heading="Acme" />}
        centerContent={
          <label className="k:flex k:h-8 k:w-56 k:items-center k:gap-1.5 k:rounded-control k:border k:border-line-control k:bg-field k:px-2">
            <Search className="k:size-3.5 k:text-ink-3" aria-hidden="true" />
            <input
              type="search"
              aria-label="Search"
              placeholder="Search documents"
              className="k:min-w-0 k:flex-1 k:bg-transparent k:text-xs k:text-ink k:outline-none k:placeholder:text-ink-3 k:pointer-coarse:text-base"
            />
          </label>
        }
        endContent={
          <button
            type="button"
            aria-label="Notifications"
            className="k:inline-flex k:size-control-md k:items-center k:justify-center k:rounded-control k:text-ink-3 k:hover:bg-hover k:hover:text-ink"
          >
            <Bell className="k:size-4" aria-hidden="true" />
          </button>
        }
      >
        <TopNavItem label="Home" isSelected />
        <TopNavItem label="Projects" href="#projects" />
        <TopNavItem label="Reports" href="#reports" />
      </TopNav>
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'basic',
    title: 'Brand, destinations and account action',
    description:
      'A controlled bar: the current destination carries aria-current="page" and the accent underline. The brand lockup links nothing by default; pass headingHref to make it a link.',
    render: BasicDemo,
  },
  {
    id: 'center',
    title: 'Three-region layout',
    description:
      'centerContent switches to a three-region bar with search in the middle and icon-only actions at the end. The bar wraps when the groups no longer fit one row.',
    render: CenterDemo,
  },
];
