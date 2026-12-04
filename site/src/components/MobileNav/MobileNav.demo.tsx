import { useState } from 'react';
import { Folder, Home, Inbox, Settings, Users } from 'lucide-react';
import { MobileNav, SideNav, SideNavItem, SideNavSection } from '@kynthos/ui';
import type { DemoEntry } from '@/docs/types';

function NavigationDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div className="k:flex k:flex-col k:items-start k:gap-2">
      <button
        className="k:rounded-control k:border k:border-line k:bg-surface k:px-3 k:py-1.5 k:text-sm k:font-medium k:text-ink k:hover:bg-hover"
        onClick={() => setOpen(true)}
        type="button"
      >
        Open navigation
      </button>
      <p className="k:text-xs k:text-ink-3">
        In a real app this button sits in the compact top bar; the drawer opens below the md breakpoint.
      </p>
      <MobileNav header="Acme Console" open={open} onOpenChange={setOpen}>
        <SideNav header={<div className="k:px-3 k:py-2 k:text-sm k:font-semibold">Acme Console</div>}>
          <SideNavSection title="Workspace">
            <SideNavItem icon={<Home className="k:size-4" aria-hidden="true" />} isSelected label="Home" />
            <SideNavItem
              endContent={<span className="k:text-2xs k:text-ink-3">4</span>}
              icon={<Inbox className="k:size-4" aria-hidden="true" />}
              label="Inbox"
            />
            <SideNavItem icon={<Folder className="k:size-4" aria-hidden="true" />} label="Projects" />
            <SideNavItem icon={<Users className="k:size-4" aria-hidden="true" />} label="Team" />
          </SideNavSection>
          <SideNavSection title="Account">
            <SideNavItem icon={<Settings className="k:size-4" aria-hidden="true" />} label="Settings" />
          </SideNavSection>
        </SideNav>
      </MobileNav>
    </div>
  );
}

const demos: DemoEntry[] = [
  {
    id: 'mobile-nav-drawer',
    title: 'Navigation drawer',
    description: 'A SideNav inside a controlled drawer, with the header fixed above the scrolling list.',
    openVia: 'click',
    portal: true,
    render: NavigationDemo,
  },
];

export { demos };
