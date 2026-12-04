# @kynthos/ui

Kynthos is a design system for React 19. This preview package contains 105 components and the Kynthos token stylesheet.

> **Preview status.** The `0.6.x` series is the public preview, published on the `next` tag. Its API may change before 1.0. Install it explicitly with `@next`; do not treat it as a stable dependency yet.
>
> **Style isolation (M1).** Tokens are namespaced `--kynthos-*`, utilities carry the `k:` prefix (`k:bg-accent`), themes are set with `data-kynthos-theme` / `data-kynthos-brand`, and every library rule lives in a `kynthos.*` cascade layer. A consumer can keep its own `--surface`, `.flex`, and `button` styles without colliding with Kynthos' tokens or utilities.

## Install

Install the public preview from the `next` tag:

```bash
npm install @kynthos/ui@next
```

React 19 and React DOM 19 are peer dependencies; npm will ask you to install them if they are missing.

The stylesheet is a separate import. Tailwind users should not need the `k:` prefix configured: the shipped CSS already contains every utility the components use.

## Use

```tsx
import '@kynthos/ui/kynthos.css';
import { Button } from '@kynthos/ui/Button';

export function Example() {
  return (
    <Button variant="primary" size="md">
      Continue
    </Button>
  );
}
```

The root entry re-exports every component:

```tsx
import { Button, Dialog, Select } from '@kynthos/ui';
```

The CSS is a separate file. Import `@kynthos/ui/kynthos.css` once at the application root. For tree-shaken imports, prefer a subpath such as `@kynthos/ui/Button`.

## Contents

105 components across:

- Form controls: Input, Textarea, Field, Checkbox, RadioGroup, Switch, Select, Slider, SegmentedControl, SearchInput, DatePicker, DateRangeInput, DateTimeInput, TimePicker, NumberInput, FileInput, Tokenizer, Typeahead, MultiSelector, CheckboxList, FormLayout, InputGroup, NumberStepper, Stepper, FileIcon.
- Action and display: Button, SplitButton, InlineButton, ButtonGroup, Badge, Alert, Card, Kbd, Skeleton, Spinner, ProgressBar, ProgressRing, EmptyState, ErrorText, Token, Timer, Timestamp, Citation, Code, CodeBlock.
- Overlays and navigation: Dialog, AlertDialog, Sheet, Drawer, Lightbox, Popover, Tooltip, InfoTip, HoverCard, DropdownMenu, ContextMenu, MoreMenu, NavMenu, Toast, Collapsible, Resizable, CommandPalette, Tabs, Breadcrumbs, Pagination, SideNav, TopNav, TreeList, MobileNav, Outline, Overlay.
- Data and layout: Calendar, Table, Carousel, Avatar, AvatarGroup, Item, List, MetadataList, StatusDot, OverflowList, Thumbnail, Toolbar, ScrollableArea, Chat, Swipe, PanelHeader, PanelToggle, Stack, Grid, Divider, Icon, VisuallyHidden, Link, Text, Heading, Section, Layout, AppShell, AspectRatio, Center, Blockquote, Markdown, ComplexSelector, PowerSearch.
- Tokens, reset, base styles, and the Tailwind 4 bridge.
- Cascade layers: `kynthos.reset`, `kynthos.theme`, `kynthos.base`, `kynthos.components`, `kynthos.utilities`. Unlayered consumer CSS wins over all of them, which is the intended override path.

The full list with subpath names and brand themes is available from the companion CLI: `npx kynthos list`.

To own the source instead of depending on the published package, the companion CLI can copy components into your project: `npx kynthos add Button Dialog` (add `--force` to overwrite existing files). See the [CLI README](https://github.com/Dela-Agent-Project/kynthos-cli#readme) for details.

## License

Apache-2.0. See `LICENSE`. The license does not grant rights to the Kynthos name or logo.
