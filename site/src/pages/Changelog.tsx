import { Badge } from '@kynthos/ui';
import { PACKAGE_VERSION } from '@/docs/links';
import { Page, PageTitle, Panel } from '@/docs/ui';

interface Entry {
  date: string;
  title: string;
  tags: string[];
  items: string[];
  /** 发布时的包版本；只有确实记录了版本号的条目才写。 */
  version?: string;
}

/** 条目锚点：直接由标题派生，标题不变锚点就不变，外部深链不会失效。 */
function entryId(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const ENTRIES: Entry[] = [
  {
    date: '2026-12-01',
    title: 'M6 · Seven themes, search, playground, and live editing',
    version: PACKAGE_VERSION,
    tags: ['M6', 'Themes', 'Docs'],
    items: [
      'Four brands join Dela, Delight, and Graphite: Aurora (glacier teal), Ember (warm copper), Moss (forest green), and Sand (desert gold). Every brand covers surfaces, ink, borders, accent, status roles, tooltips, and scrim in light and dark.',
      'A contrast gate parses the token source and checks 30 pairings per brand and theme: 420 checks in total, with text at 4.5:1 and fills, control borders, and focus rings at 3:1.',
      'Documentation search opens from the header or Ctrl/Cmd+K. It indexes every component and every docs page, shows category and summary, and supports arrow keys, Enter, Escape, and an empty state.',
      'Component pages with generatable props include a Props Playground with generated prop controls, Reset, Copy JSX, and an error boundary that isolates a failing prop combination.',
      'The Themes page gains a live token editor for accent, surface, field, ink, and radius. Overrides are temporary, never touch the saved brand, and export as a :root block.',
      'The footer shows the current package version and links to this changelog.',
    ],
  },
  {
    date: '2026-12-01',
    title: 'Phase 3 · The docs front door',
    tags: ['Phase 3', 'Docs', 'Deploy'],
    items: [
      'The landing page opens with a live bento of real demos drawn from the component registry, and a brand strip that applies each brand to the whole site.',
      'Every component entry opens a page with docs, live demos, states, accessibility notes, and theming hooks.',
      'Foundations, Tokens, and Themes carry real guidance; no section is a placeholder, and the main navigation wraps cleanly at 375px with no horizontal scrolling.',
      'Phase 2 closeout is recorded in the alignment notes: 39 Dela components migrated, two Kynthos-only additions, and five documented exclusions.',
    ],
  },
  {
    date: '2026-12-01',
    title: 'Batch 7 · Panels, files, and time',
    tags: ['Phase 2', 'Components', 'Deploy'],
    items: [
      'Resizable, FileIcon, PanelHeader, PanelToggle, and TimePicker ship with docs, live demos, and behaviour tests.',
      'Resizable exposes a focusable window splitter with a 24px hit area, pointer capture, arrow/Page/Home/End keys, double-click reset, and a controlled value that is always clamped.',
      'FileIcon chooses image, code, or text from the last path segment; the three outlines and the visible file name carry meaning without relying on color.',
      'PanelHeader and PanelToggle keep panel chrome separate from the controls inside it; PanelToggle names itself “Expand/Collapse {label}” and keeps aria-controls pointing at a mounted region.',
      'TimePicker opens two labelled spinbutton wheels in a popover, preserves the date, seconds, and milliseconds, and never closes on a pick.',
      'Phase 2 is closed: 39 Dela components are in Kynthos, plus two Kynthos-only components (ProgressBar and RadioGroup). The five remaining Dela UI files (ConnectCard, DesktopOnlyNotice, DownloadProgress, HtmlFrame, Shimmer) are recorded as exclusions in the alignment notes, not forgotten.',
      'The batch 7 gallery is live at ui.changyo.me.',
    ],
  },
  {
    date: '2026-12-01',
    title: 'Batch 6 · Sheets, toasts, and composite controls',
    tags: ['Phase 2', 'Components', 'Deploy'],
    items: [
      'Sheet, Toast, Stepper, SplitButton, SearchInput, and Lightbox ship with docs, live demos, and behaviour tests.',
      'Sheet is a bottom sheet with a real focus trap, Escape and scrim dismissal, an explicit close button, and focus returning to its trigger.',
      'Toast is declarative and store-free: one hidden live region announces title, description, and action text; success and neutral announce politely, while danger asserts.',
      'Stepper exposes a true spinbutton: typed drafts commit on blur or Enter, Escape discards them, and arrows, Page keys, Home, and End all clamp to the range.',
      'SplitButton keeps one variant and size across both halves, so heights and dividers stay aligned in all five variants; each half can be disabled separately.',
      'SearchInput wraps Input without hiding it: Field labels, hints, errors, and every native ARIA prop reach the real search box.',
      'Lightbox is a controlled full-screen viewer; the image, caption, close button, backdrop, and focus return all have explicit behaviour.',
      'The batch 6 gallery is live at ui.changyo.me.',
    ],
  },
  {
    date: '2026-12-01',
    title: 'Batch 5 · Forms, feedback, and disclosure',
    tags: ['Phase 2', 'Components', 'Deploy'],
    items: [
      'Textarea, Slider, SegmentedControl, Spinner, ProgressRing, and Collapsible ship with docs, live demos, and behaviour tests.',
      'Slider’s empty rail carries a 1px line-control outline, so the track stays visible at zero fill in every brand and theme.',
      'SegmentedControl uses one Tab stop and commits arrow-key navigation; disabled groups explain themselves without leaving the accessibility tree.',
      'Spinner gains an inherit tone that follows the surrounding foreground and omits its track, so busy rings stay visible inside filled buttons.',
      'ProgressRing shares ProgressBar’s value rules; unknown progress rotates a dashed ring without fading the arc below its contrast floor.',
      'Collapsible runs a real 200ms grid transition, removes closed content from the tab order, and returns focus to its trigger.',
      'The batch 5 gallery is live at ui.changyo.me.',
    ],
  },
  {
    date: '2026-12-01',
    title: 'Batch 4 · Feedback and display',
    tags: ['Phase 2', 'Components', 'Deploy'],
    items: [
      'Alert, EmptyState, ErrorText, Kbd, Skeleton, and ProgressBar ship with docs, live demos, and behaviour tests.',
      'Progress fills clear 3:1 against the track in every tone, brand, and theme, and the outlined track keeps the empty portion visible.',
      'Glyph keys such as ⌘ get a reliable spoken name through a named image wrapper; aria-hidden still works with and without a label.',
      'Long file names and IDs wrap inside empty states and progress labels, so narrow layouts no longer scroll sideways.',
      'Skeletons and indeterminate bars share token-driven pulse timing, and unknown progress keeps a visible “In progress” label when motion is reduced.',
      'The batch 4 gallery is live at ui.changyo.me.',
    ],
  },
  {
    date: '2026-12-01',
    title: 'Batch 3 · Form controls and dates',
    tags: ['Phase 2', 'Components', 'Deploy'],
    items: [
      'Select, Checkbox, RadioGroup, Switch, DatePicker, and Calendar ship with docs, live demos, and behaviour tests.',
      'Checkbox and radio hit areas measure 26px in the browser, and the visual check now fails any control below the 24px target floor.',
      'Select exposes aria-selected on every option, so the chosen row stays announced after keyboard focus moves away.',
      'Field can wrap Select and RadioGroup: the visible label, hint, and error reach the real focusable control, and a group error reddens the selected radio too.',
      'The batch 3 gallery is live at ui.changyo.me.',
    ],
  },
  {
    date: '2026-12-01',
    title: 'Batch 2 · Overlays and menus',
    tags: ['Phase 2', 'Components', 'Deploy'],
    items: [
      'Dialog, DropdownMenu, ContextMenu, Tooltip, HoverCard, and Popover ship with docs, live demos, and behaviour tests.',
      'Menu rows share one token-based highlight for pointer and keyboard; disabled rows stay visible and inert.',
      'Portal demos now get screenshot evidence for open, hover, and focus states in all three brands.',
      'Tooltip waits for focus-triggered scrolling to settle before it shows, so keyboard users keep the hint on small screens.',
      'The batch 2 gallery is live at ui.changyo.me.',
    ],
  },
  {
    date: '2026-11-30',
    title: 'Batch 1 · Six high-frequency components',
    tags: ['Phase 2', 'Components', 'Deploy'],
    items: [
      'Button, Input, Field, Badge, Card, and InlineButton ship with docs, live demos, and behaviour tests.',
      'Hover fills are dedicated tokens, disabled reasons reach the accessibility tree, and placeholder contrast clears 4.5:1 in every brand.',
      'The whole site now speaks English for an international audience.',
      'The site is deployed at ui.changyo.me with the batch 1 component gallery live.',
    ],
  },
  {
    date: '2026-11-30',
    title: 'Phase 1 · Scaffold and Token v2 live',
    tags: ['Phase 1', 'Tokens', 'Deploy'],
    items: [
      'The site/ workspace is live: Vite + React 19 + Tailwind 4 + vitest, with a working documentation shell.',
      'tokens.css v2: every color is a single light-dark(light, dark) value, all four status roles exist, and three brands ship: dela, delight, graphite.',
      'Token page: theme switching, brand switching, and a live contrast audit computed in the browser.',
      'ui.changyo.me moved from a placeholder to a working documentation site.',
    ],
  },
  {
    date: '2026-11-30',
    title: 'Phase 0 · Research, alignment, and construction rules',
    tags: ['Phase 0', 'Docs'],
    items: [
      'Read through astryx: token layers, the light-dark theme mechanism, component anatomy, and the docs data pipeline.',
      'Produced the astryx research notes, the alignment checklist, and AGENTS.md.',
      'Established Playwright screenshot checks and the parallel batch workflow.',
    ],
  },
  {
    date: '2026-11-30',
    title: 'Placeholder site live at ui.changyo.me',
    tags: ['Deploy'],
    items: [
      'Cloudflare Workers static assets, custom domain bound, public HTTP 200.',
      'The placeholder showed the project positioning, build status, and both color themes.',
    ],
  },
];

export function ChangelogPage() {
  return (
    <Page>
      <PageTitle>Changelog</PageTitle>
      <p className="k:mt-3 k:max-w-2xl k:text-base k:leading-relaxed k:text-ink-2">
        Release notes for the documentation site and the component library. Every entry has a stable
        anchor, so a milestone can be linked directly.
      </p>
      <ol className="k:mt-8 k:space-y-4">
        {ENTRIES.map((entry) => {
          const id = entryId(entry.title);
          return (
            <li key={id}>
              <Panel className="k:flex k:flex-col k:gap-3 k:sm:flex-row k:sm:gap-8">
                <div className="k:shrink-0">
                  <time dateTime={entry.date} className="k:font-mono k:text-xs k:text-ink-3">
                    {entry.date}
                  </time>
                  {entry.version != null ? (
                    <div className="k:mt-2">
                      <Badge tone="accent" size="2xs">
                        v{entry.version}
                      </Badge>
                    </div>
                  ) : null}
                  <div className="k:mt-2 k:flex k:flex-wrap k:gap-1.5">
                    {entry.tags.map((tag) => (
                      <span
                        key={tag}
                        className="k:inline-flex k:items-center k:rounded-full k:bg-inset k:px-2 k:py-0.5 k:text-xs k:text-ink-2"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="k:min-w-0">
                  <h2 id={id} className="k:scroll-mt-24 k:text-sm k:font-medium k:text-ink">
                    {entry.title}{' '}
                    <a
                      href={`#${id}`}
                      aria-label={`Permalink to ${entry.title}`}
                      className="k:font-mono k:text-xs k:text-ink-3 k:hover:text-accent-ink"
                    >
                      #
                    </a>
                  </h2>
                  <ul className="k:mt-2 k:grid k:gap-1.5">
                    {entry.items.map((item) => (
                      <li key={item} className="k:flex k:gap-2 k:text-sm k:leading-relaxed k:text-ink-2">
                        <span aria-hidden="true" className="k:mt-2 k:size-1 k:shrink-0 k:rounded-full k:bg-ink-3" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </Panel>
            </li>
          );
        })}
      </ol>
    </Page>
  );
}
