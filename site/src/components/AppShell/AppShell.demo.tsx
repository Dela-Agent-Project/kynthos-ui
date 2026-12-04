import { useState } from 'react';
import { AppShell, Badge, Button, Heading, Text } from '@kynthos/ui';
import type { DemoEntry } from '@/docs/types';

const sections = [
  { id: 'overview', label: 'Overview' },
  { id: 'assignments', label: 'Assignments' },
  { id: 'notes', label: 'Lecture notes' },
  { id: 'settings', label: 'Settings' },
];

function ShellNav({ active, onSelect }: { active: string; onSelect: (id: string) => void }) {
  return (
    <nav aria-label="Workspace" className="k:w-40 k:shrink-0 k:p-2">
      <p className="k:px-2 k:pb-2 k:text-xs k:font-medium k:text-ink-3">Course workspace</p>
      <ul className="k:space-y-0.5">
        {sections.map((section) => (
          <li key={section.id}>
            <button
              aria-current={active === section.id ? 'page' : undefined}
              className={`k:w-full k:rounded-control k:px-2 k:py-1.5 k:text-start k:text-sm ${
                active === section.id
                  ? 'k:bg-accent-tint k:font-medium k:text-accent-ink'
                  : 'k:text-ink-2 k:hover:bg-hover'
              }`}
              onClick={() => onSelect(section.id)}
              type="button"
            >
              {section.label}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function ShellDemo() {
  const [active, setActive] = useState('overview');
  return (
    <div className="k:h-96 k:w-full k:overflow-hidden k:rounded-card k:border k:border-line">
      <AppShell
        banner={
          <div className="k:bg-accent-tint k:px-4 k:py-2 k:text-xs k:font-medium k:text-accent-ink">
            Enrollment closes on Friday at 17:00.
          </div>
        }
        className="k:h-full"
        contentPadding={4}
        height="fill"
        mainLabel="Course workspace"
        sideNav={<ShellNav active={active} onSelect={setActive} />}
        topNav={
          <div className="k:flex k:h-12 k:items-center k:justify-between k:gap-3 k:px-4">
            <div className="k:flex k:items-center k:gap-2">
              <span className="k:size-2 k:rounded-full k:bg-accent" />
              <span className="k:text-sm k:font-semibold k:text-ink">Kynthos Learn</span>
              <Badge tone="neutral">Spring</Badge>
            </div>
            <Button size="sm" variant="ghost">
              Help
            </Button>
          </div>
        }
        variant="elevated"
      >
        <div className="k:mx-auto k:max-w-2xl">
          <Heading level={3}>{sections.find((section) => section.id === active)?.label}</Heading>
          <Text className="k:mt-1" type="supporting">
            The banner and navigation are slots. Only main scrolls, so navigation stays in place.
          </Text>
          <div className="k:mt-4 k:grid k:gap-3">
            {['Problem set 6', 'Scheduler lab'].map((title, index) => (
              <div className="k:rounded-card k:border k:border-line k:bg-surface k:p-3" key={title}>
                <p className="k:text-sm k:font-medium k:text-ink">{title}</p>
                <p className="k:mt-1 k:text-xs k:text-ink-3">Due in {index + 2} days</p>
              </div>
            ))}
          </div>
        </div>
      </AppShell>
    </div>
  );
}

function MobileShellDemo() {
  const [active, setActive] = useState('overview');
  return (
    <div className="k:mx-auto k:h-96 k:w-full k:max-w-sm k:overflow-hidden k:rounded-card k:border k:border-line">
      <AppShell
        className="k:h-full"
        contentPadding={4}
        height="fill"
        mainLabel="Mobile course workspace"
        mobileNav={{ defaultIsMobile: true, header: 'Workspace' }}
        sideNav={<ShellNav active={active} onSelect={setActive} />}
        topNav={
          <div className="k:flex k:items-center k:gap-2">
            <span className="k:size-2 k:rounded-full k:bg-accent" />
            <span className="k:text-sm k:font-semibold k:text-ink">Kynthos Learn</span>
          </div>
        }
        variant="surface"
      >
        <Heading level={3}>{sections.find((section) => section.id === active)?.label}</Heading>
        <Text className="k:mt-1" type="supporting">
          Resize below the md breakpoint, or open this demo in a narrow frame, and the side navigation
          becomes a modal drawer behind the menu button.
        </Text>
        <div className="k:mt-4 k:space-y-2">
          {['Submit lab report', 'Read chapter 7', 'Office hours at 14:00'].map((task) => (
            <div className="k:rounded-card k:border k:border-line k:bg-surface k:p-3 k:text-sm k:text-ink" key={task}>
              {task}
            </div>
          ))}
        </div>
      </AppShell>
    </div>
  );
}

const demos: DemoEntry[] = [
  {
    id: 'app-shell-desktop',
    title: 'Application shell',
    description:
      'Banner, top bar, side navigation, and a scrolling main region. The shell owns the frame; each navigation component stays replaceable.',
    render: ShellDemo,
  },
  {
    id: 'app-shell-mobile',
    title: 'Mobile drawer',
    description:
      'defaultIsMobile forces the small-screen layout for this preview. sideNav moves into a modal drawer opened by the menu button, while topNav stays in the compact bar.',
    render: MobileShellDemo,
  },
];

export { demos };
