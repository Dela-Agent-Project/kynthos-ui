// Props Playground 的预览垫片与降级名单。
//
// 为什么需要这两张表：Playground 只从 .doc.ts 生成标量控件，但很多组件还要求
// 结构化 props（选项数组、受控值、回调、渲染函数）或 portal/Provider 上下文。
// 缺失时组件会在渲染阶段抛错，页面只剩错误占位，不是真实 demo。处理分两类：
//
// 1. 垫片（PLAYGROUND_SHIMS）：组件本身能内联展示，只是需要合法的结构化默认
//    值。垫片只补 playground 预览与 JSX 展示，不改变组件 API 与文档数据；
//    标量控件仍然优先，用户可以继续调。
// 2. 降级（PLAYGROUND_DEGRADED）：组件必须依赖 portal、Provider 上下文、渲染
//    函数或“打开后才有意义”的交互状态，generated 预览给不出有意义的结果，
//    因此不渲染 createElement，改为英文说明并指向上方的 live demos。
//
// 判断标准：垫片只补“数据形状”，不伪造交互；需要用户先点开浮层、先进入
// Provider、或必须由调用方提供渲染函数才能构成内容面的组件，一律降级。
import { useState, type ComponentType, type ReactNode } from 'react';
import { Search } from 'lucide-react';
import {
  AlertDialog,
  BreadcrumbItem,
  Button,
  ChatComposer,
  ChatLayout,
  ChatMessage,
  ChatMessageBubble,
  ChatMessageList,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  CommandPalette,
  ComplexSelector,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
  DrawerContent,
  DrawerHeader,
  DrawerTrigger,
  Input,
  Lightbox,
  ListItem,
  MetadataListItem,
  MobileNav,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
  RadioGroupItem,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
  Step,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
  Tab,
  Toast,
  ToastProvider,
  ToastViewport,
  TopNavHeading,
  TopNavItem,
} from '@kynthos/ui';

export interface PlaygroundShim {
  props?: Record<string, unknown>;
  children?: ReactNode;
  jsxChildren?: string;
  /** 组合型组件的 .doc.ts 记录的是各子组件的 props，不是根组件的标量
   *  props；true 时不生成自动控件，只展示垫片预览与 JSX。 */
  hideControls?: boolean;
  /**
   * 覆盖预览根组件。受控浮层（open 由父级持有）需要本地状态才能真正打开，
   * 自动生成的 props 给不出触发器，所以由垫片自己包一层「按钮 + 真实组件」。
   */
  Root?: ComponentType<Record<string, unknown>>;
  /** Root 垫片的 Copy JSX 输出：控件生成不出这段源码。 */
  jsx?: string;
}

const OUTLINE_ITEMS = [
  { id: 'preview-overview', label: 'Overview', level: 1 },
  { id: 'preview-install', label: 'Installation', level: 2 },
  { id: 'preview-usage', label: 'Usage', level: 2 },
];

const SEGMENT_OPTIONS = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
];

const MULTI_SELECTOR_OPTIONS = ['Design', 'Engineering', 'Research'];

const TOKENIZER_ITEMS = [
  { id: 'design', label: 'Design' },
  { id: 'engineering', label: 'Engineering' },
  { id: 'research', label: 'Research' },
];

const TREE_ITEMS = [
  {
    id: 'week-1',
    label: 'Week 1',
    children: [
      { id: 'lecture-1', label: 'Lecture 1' },
      { id: 'lab-1', label: 'Lab 1' },
    ],
  },
  {
    id: 'week-2',
    label: 'Week 2',
    children: [{ id: 'lecture-2', label: 'Lecture 2' }],
  },
];

const POWER_SEARCH_CONFIG = {
  name: 'Preview',
  fields: [
    {
      key: 'title',
      label: 'Title',
      operators: [
        { key: 'contains', label: 'contains', value: { type: 'string' } },
      ],
    },
    {
      key: 'text',
      label: 'Any text',
      operators: [
        { key: 'contains', label: 'contains', value: { type: 'string' } },
      ],
    },
  ],
};

const PREVIEW_THUMBNAIL =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' fill='%23c7d2fe'/%3E%3Ccircle cx='32' cy='25' r='11' fill='%234f46e5'/%3E%3Cpath d='M12 58c2-11 10-17 20-17s18 6 20 17z' fill='%234f46e5'/%3E%3C/svg%3E";

const PREVIEW_SWATCHES = ['Design', 'Engineering', 'Research'];

/** 布局类垫片的示例块：只借用 token 类，不引入演示专用样式。 */
function PreviewBlock({ label }: { label: string }) {
  return (
    <div className="k:rounded-card k:border k:border-line k:bg-surface k:px-3 k:py-2 k:text-xs k:text-ink-2">
      {label}
    </div>
  );
}

// 受控浮层垫片：open 必须由父级持有，自动生成的标量控件给不出触发器。
// 每个垫片自带一个按钮 + 真实组件，默认关闭，所以页面截图与无障碍检查
// 都不会被打开的模态层盖住。

function AlertDialogShim() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Open alert dialog
      </Button>
      <AlertDialog
        open={open}
        onOpenChange={setOpen}
        title="Delete this file?"
        description="This action cannot be undone."
        actionLabel="Delete"
        onAction={() => setOpen(false)}
      />
    </>
  );
}

function LightboxShim() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Open lightbox
      </Button>
      <Lightbox
        open={open}
        onOpenChange={setOpen}
        src={PREVIEW_THUMBNAIL}
        alt="Preview portrait"
        caption="Preview caption"
      />
    </>
  );
}

function MobileNavShim() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Open navigation
      </Button>
      <MobileNav
        open={open}
        onOpenChange={setOpen}
        header="Preview"
        label="Preview navigation"
      >
        <nav aria-label="Preview navigation links" className="k:grid k:gap-1 k:p-4">
          {PREVIEW_SWATCHES.map((label) => (
            <span key={label} className="k:px-3 k:py-2 k:text-sm k:text-ink-2">
              {label}
            </span>
          ))}
        </nav>
      </MobileNav>
    </>
  );
}

const PALETTE_ITEMS = [
  { id: 'design', label: 'Design', description: 'Open the design track' },
  { id: 'engineering', label: 'Engineering', description: 'Open the engineering track' },
];

function CommandPaletteShim() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Open command palette
      </Button>
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        items={PALETTE_ITEMS}
        label="Preview command palette"
      />
    </>
  );
}

function ComplexSelectorShim() {
  const [value, setValue] = useState<string | null>(null);
  return (
    <ComplexSelector
      label="Track"
      value={value}
      onChange={setValue}
      triggerLabel={value ?? undefined}
      description="Pick one track."
    >
      {(_current, commit) => (
        <div className="k:grid k:gap-1 k:p-2">
          {PREVIEW_SWATCHES.map((label) => (
            <Button key={label} variant="ghost" onClick={() => commit(label)}>
              {label}
            </Button>
          ))}
        </div>
      )}
    </ComplexSelector>
  );
}

function ToastShim() {
  const [open, setOpen] = useState(false);
  return (
    <ToastProvider>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Show toast
      </Button>
      <Toast
        open={open}
        onOpenChange={setOpen}
        title="Saved"
        description="Your changes are stored."
        tone="success"
      />
      <ToastViewport />
    </ToastProvider>
  );
}

function ChatShim() {
  return (
    <ChatLayout
      className="k:h-64 k:w-full k:max-w-md k:rounded-card k:border k:border-line"
      composer={<ChatComposer onSubmit={() => {}} placeholder="Ask anything" />}
    >
      <ChatMessageList>
        <ChatMessage sender="assistant" name="Kynthos">
          <ChatMessageBubble>Hello! How can I help?</ChatMessageBubble>
        </ChatMessage>
        <ChatMessage sender="user" name="You">
          <ChatMessageBubble>Show me the token layers.</ChatMessageBubble>
        </ChatMessage>
      </ChatMessageList>
    </ChatLayout>
  );
}

const MORE_MENU_ITEMS = [
  { id: 'rename', label: 'Rename' },
  { id: 'duplicate', label: 'Duplicate' },
  { type: 'separator' as const },
  { id: 'delete', label: 'Delete', variant: 'danger' as const },
];

export const PLAYGROUND_SHIMS: Record<string, PlaygroundShim> = {
  // Select 的文档按子组件（SelectTrigger / SelectContent / SelectItem...）组织，
  // 自动控件会把子组件名当成根组件的 prop，生成一个空白画布。这里给出完整的
  // 组合预览与对应 JSX，隐藏这些无法作用于根组件的控件。
  Select: {
    hideControls: true,
    children: (
      <div className="k:w-64">
        <SelectTrigger aria-label="Preview select">
          <SelectValue placeholder="Choose a track" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="design">Design</SelectItem>
          <SelectItem value="engineering">Engineering</SelectItem>
          <SelectItem value="research">Research</SelectItem>
        </SelectContent>
      </div>
    ),
    jsxChildren: `<div className="k:w-64">
  <SelectTrigger aria-label="Preview select">
    <SelectValue placeholder="Choose a track" />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="design">Design</SelectItem>
    <SelectItem value="engineering">Engineering</SelectItem>
    <SelectItem value="research">Research</SelectItem>
  </SelectContent>
</div>`,
  },
  Input: { props: { 'aria-label': 'Preview input', placeholder: 'Type here' } },
  SearchInput: {
    props: { 'aria-label': 'Preview search', placeholder: 'Search courses' },
  },
  Slider: { props: { 'aria-label': 'Preview slider' } },
  Textarea: {
    props: { 'aria-label': 'Preview textarea', placeholder: 'Write a short note' },
  },
  SplitButton: { props: { menuLabel: 'More actions' } },
  Resizable: {
    props: { label: 'Resize preview', controlsId: 'playground-pane', value: 240, min: 160, max: 360 },
  },
  List: {
    children: (
      <>
        <ListItem label="First item" />
        <ListItem label="Second item" />
      </>
    ),
    jsxChildren: '<ListItem label="First item" />\n<ListItem label="Second item" />',
  },
  MetadataList: {
    children: <MetadataListItem label="Campus">MinHang</MetadataListItem>,
    jsxChildren: '<MetadataListItem label="Campus">MinHang</MetadataListItem>',
  },
  Stepper: {
    children: (
      <>
        <Step label="First" step={0} />
        <Step label="Second" step={1} />
      </>
    ),
    jsxChildren: '<Step label="First" step={0} />\n<Step label="Second" step={1} />',
  },
  // Table 的文档 props 里 children 是手写模式的结构（thead/tbody 等）。
  // 自动控件会把标题变成裸文本塞进 table，浏览器报 “text nodes cannot be
  // a child of <table>”；这里给出合法的 section 组合。
  Table: {
    children: (
      <>
        <TableHeader>
          <TableRow>
            <TableHeaderCell>Name</TableHeaderCell>
            <TableHeaderCell align="end">Points</TableHeaderCell>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>Ada Lovelace</TableCell>
            <TableCell align="end">100</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>Grace Hopper</TableCell>
            <TableCell align="end">95</TableCell>
          </TableRow>
        </TableBody>
      </>
    ),
    jsxChildren: `<TableHeader>
  <TableRow>
    <TableHeaderCell>Name</TableHeaderCell>
    <TableHeaderCell align="end">Points</TableHeaderCell>
  </TableRow>
</TableHeader>
<TableBody>
  <TableRow>
    <TableCell>Ada Lovelace</TableCell>
    <TableCell align="end">100</TableCell>
  </TableRow>
</TableBody>`,
  },
  // 以下为 M10 补齐：只提供文档生成器给不出的结构化默认值。
  Citation: {
    props: { source: { title: 'Example source', url: 'https://example.com' } },
  },
  CodeBlock: {
    props: { code: 'const answer = 42;\nconsole.log(answer);' },
  },
  DateRangeInput: {
    props: {
      value: { start: new Date(2026, 0, 5), end: new Date(2026, 0, 12) },
      onValueChange: () => {},
      'aria-label': 'Preview date range',
    },
  },
  Field: {
    children: <Input aria-label="Field control" placeholder="Type here" />,
    jsxChildren: '<Input aria-label="Field control" placeholder="Type here" />',
  },
  FileIcon: { props: { path: 'src/main.tsx' } },
  Icon: { props: { icon: Search } },
  MultiSelector: {
    props: {
      label: 'Topics',
      options: MULTI_SELECTOR_OPTIONS,
      value: ['Design'],
      onChange: () => {},
    },
  },
  Outline: { props: { items: OUTLINE_ITEMS } },
  PowerSearch: {
    props: {
      config: POWER_SEARCH_CONFIG,
      filters: [],
      onChange: () => {},
    },
  },
  SegmentedControl: {
    props: {
      options: SEGMENT_OPTIONS,
      defaultValue: 'week',
      'aria-label': 'Preview segmented control',
    },
  },
  TimePicker: {
    props: {
      value: new Date(2026, 0, 5, 9, 30),
      onValueChange: () => {},
      'aria-label': 'Preview time',
    },
  },
  Tokenizer: {
    props: {
      label: 'Topics',
      searchSource: {
        search: (query: string) =>
          TOKENIZER_ITEMS.filter((item) =>
            item.label.toLowerCase().includes(query.toLowerCase()),
          ),
        bootstrap: () => TOKENIZER_ITEMS,
      },
      value: [],
      onChange: () => {},
    },
  },
  TreeList: {
    props: { items: TREE_ITEMS, label: 'Course files' },
  },
  // 手机专项补齐：默认渲染为空的输入类与组合类组件。
  Skeleton: { props: { className: 'k:h-4 k:w-32' } },
  Heading: {
    props: { level: 2 },
    children: 'Preview heading',
    jsxChildren: 'Preview heading',
  },
  Text: {
    children: 'Preview text with a readable sentence.',
    jsxChildren: 'Preview text with a readable sentence.',
  },
  Link: {
    props: { href: '#preview' },
    children: 'Preview link',
    jsxChildren: 'Preview link',
  },
  Stack: {
    props: { gap: 2 },
    children: (
      <>
        <PreviewBlock label="First item" />
        <PreviewBlock label="Second item" />
      </>
    ),
    jsxChildren: '<PreviewBlock label="First item" />\n<PreviewBlock label="Second item" />',
  },
  Grid: {
    props: { columns: 2, gap: 2 },
    children: (
      <>
        <PreviewBlock label="Cell one" />
        <PreviewBlock label="Cell two" />
        <PreviewBlock label="Cell three" />
        <PreviewBlock label="Cell four" />
      </>
    ),
    jsxChildren: '<PreviewBlock label="Cell one" />\n<PreviewBlock label="Cell two" />',
  },
  Section: {
    children: (
      <p className="k:text-sm k:text-ink-2">
        A section groups related content with consistent padding and optional dividers.
      </p>
    ),
    jsxChildren: 'A section groups related content with consistent padding and optional dividers.',
  },
  Toolbar: {
    props: {
      label: 'Preview toolbar',
      variant: 'surface',
      startContent: <Button size="sm" variant="ghost">Back</Button>,
      endContent: <Button size="sm" variant="outline">Next</Button>,
    },
  },
  Breadcrumbs: {
    children: (
      <>
        <BreadcrumbItem href="#preview-home">Home</BreadcrumbItem>
        <BreadcrumbItem href="#preview-library">Library</BreadcrumbItem>
        <BreadcrumbItem>Current page</BreadcrumbItem>
      </>
    ),
    jsxChildren: `<BreadcrumbItem href="#preview-home">Home</BreadcrumbItem>
<BreadcrumbItem href="#preview-library">Library</BreadcrumbItem>
<BreadcrumbItem>Current page</BreadcrumbItem>`,
  },
  Tabs: {
    props: { value: 'overview', onValueChange: () => {}, 'aria-label': 'Preview tabs' },
    children: (
      <>
        <Tab value="overview" label="Overview" />
        <Tab value="activity" label="Activity" />
        <Tab value="settings" label="Settings" />
      </>
    ),
    jsxChildren: `<Tab value="overview" label="Overview" />
<Tab value="activity" label="Activity" />
<Tab value="settings" label="Settings" />`,
  },
  RadioGroup: {
    props: {
      defaultValue: 'design',
      'aria-label': 'Preview radio group',
      className: 'k:grid k:gap-2',
    },
    children: (
      <>
        {PREVIEW_SWATCHES.map((label) => (
          <div key={label} className="k:flex k:items-center k:gap-2">
            <RadioGroupItem value={label.toLowerCase()} aria-label={label} />
            <span className="k:text-sm k:text-ink-2">{label}</span>
          </div>
        ))}
      </>
    ),
    jsxChildren: `<div className="k:flex k:items-center k:gap-2">
  <RadioGroupItem value="design" aria-label="Design" />
  <span>Design</span>
</div>`,
  },
  Collapsible: {
    children: (
      <Collapsible>
        <CollapsibleTrigger asChild>
          <Button variant="outline">Toggle details</Button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <p className="k:mt-2 k:text-sm k:text-ink-2">
            This content expands when the trigger is activated.
          </p>
        </CollapsibleContent>
      </Collapsible>
    ),
    jsxChildren: `<CollapsibleTrigger asChild>
  <Button variant="outline">Toggle details</Button>
</CollapsibleTrigger>
<CollapsibleContent>Expanded content</CollapsibleContent>`,
  },
  Dialog: {
    children: (
      <>
        <DialogTrigger asChild>
          <Button variant="outline">Open dialog</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogTitle>Preview dialog</DialogTitle>
          <DialogDescription>
            The dialog is closed until you activate the trigger.
          </DialogDescription>
          <DialogClose asChild>
            <Button variant="secondary">Close</Button>
          </DialogClose>
        </DialogContent>
      </>
    ),
    jsxChildren: `<DialogTrigger asChild>
  <Button variant="outline">Open dialog</Button>
</DialogTrigger>
<DialogContent>
  <DialogTitle>Preview dialog</DialogTitle>
  <DialogDescription>Preview content.</DialogDescription>
</DialogContent>`,
  },
  Sheet: {
    children: (
      <>
        <SheetTrigger asChild>
          <Button variant="outline">Open sheet</Button>
        </SheetTrigger>
        <SheetContent>
          <SheetTitle>Preview sheet</SheetTitle>
          <SheetDescription>
            The sheet is closed until you activate the trigger.
          </SheetDescription>
          <SheetClose asChild>
            <Button variant="secondary">Close</Button>
          </SheetClose>
        </SheetContent>
      </>
    ),
    jsxChildren: `<SheetTrigger asChild>
  <Button variant="outline">Open sheet</Button>
</SheetTrigger>
<SheetContent>
  <SheetTitle>Preview sheet</SheetTitle>
  <SheetDescription>Preview content.</SheetDescription>
</SheetContent>`,
  },
  Drawer: {
    children: (
      <>
        <DrawerTrigger asChild>
          <Button variant="outline">Open drawer</Button>
        </DrawerTrigger>
        <DrawerContent>
          <DrawerHeader title="Preview drawer" subtitle="Closed until opened" />
          <p className="k:mt-4 k:text-sm k:text-ink-2">
            The drawer slides in from the edge when the trigger is activated.
          </p>
        </DrawerContent>
      </>
    ),
    jsxChildren: `<DrawerTrigger asChild>
  <Button variant="outline">Open drawer</Button>
</DrawerTrigger>
<DrawerContent>
  <DrawerHeader title="Preview drawer" subtitle="Closed until opened" />
</DrawerContent>`,
  },
  Popover: {
    children: (
      <>
        <PopoverTrigger asChild>
          <Button variant="outline">Open popover</Button>
        </PopoverTrigger>
        <PopoverContent label="Preview popover">
          <p className="k:text-sm k:text-ink-2">
            The popover is closed until you activate the trigger.
          </p>
          <PopoverClose asChild>
            <Button size="sm" variant="secondary" className="k:mt-3">
              Close
            </Button>
          </PopoverClose>
        </PopoverContent>
      </>
    ),
    jsxChildren: `<PopoverTrigger asChild>
  <Button variant="outline">Open popover</Button>
</PopoverTrigger>
<PopoverContent label="Preview popover">Preview content.</PopoverContent>`,
  },
  Avatar: { props: { name: 'Ada Lovelace', size: 'xl' } },
  Thumbnail: {
    props: {
      alt: 'Preview portrait',
      label: 'portrait.png',
      size: 88,
      src: PREVIEW_THUMBNAIL,
    },
  },
  TopNav: {
    props: { heading: <TopNavHeading heading="Preview" /> },
    children: (
      <>
        <TopNavItem label="Home" isSelected />
        <TopNavItem label="Projects" href="#preview-projects" />
        <TopNavItem label="Reports" href="#preview-reports" />
      </>
    ),
    jsxChildren: `<TopNavHeading heading="Preview" />
<TopNavItem label="Home" isSelected />
<TopNavItem label="Projects" href="#preview-projects" />`,
  },
  OverflowList: {
    props: { gap: 1 },
    children: (
      <>
        {PREVIEW_SWATCHES.map((label) => (
          <Button key={label} size="sm" variant="ghost">
            {label}
          </Button>
        ))}
      </>
    ),
    jsxChildren:
      '<Button size="sm" variant="ghost">Design</Button>\n<Button size="sm" variant="ghost">Engineering</Button>',
  },
  // 受控浮层与需要触发器的组件：Root 垫片自带按钮 + 真实组件，默认关闭。
  AlertDialog: {
    hideControls: true,
    Root: AlertDialogShim,
    jsx: `<AlertDialog
  open={open}
  onOpenChange={setOpen}
  title="Delete this file?"
  description="This action cannot be undone."
  actionLabel="Delete"
  onAction={() => setOpen(false)}
/>`,
  },
  Lightbox: {
    hideControls: true,
    Root: LightboxShim,
    jsx: `<Lightbox
  open={open}
  onOpenChange={setOpen}
  src={src}
  alt="Preview portrait"
  caption="Preview caption"
/>`,
  },
  MobileNav: {
    hideControls: true,
    Root: MobileNavShim,
    jsx: `<MobileNav open={open} onOpenChange={setOpen} header="Preview" label="Preview navigation">
  <nav aria-label="Preview navigation links">…</nav>
</MobileNav>`,
  },
  CommandPalette: {
    hideControls: true,
    Root: CommandPaletteShim,
    jsx: `<CommandPalette
  open={open}
  onOpenChange={setOpen}
  items={items}
  label="Preview command palette"
/>`,
  },
  ComplexSelector: {
    hideControls: true,
    Root: ComplexSelectorShim,
    jsx: `<ComplexSelector
  label="Track"
  value={value}
  onChange={setValue}
  triggerLabel={value ?? undefined}
  description="Pick one track."
>
  {(current, commit) => <Options onPick={commit} />}
</ComplexSelector>`,
  },
  Toast: {
    hideControls: true,
    Root: ToastShim,
    jsx: `<ToastProvider>
  <Button variant="outline" onClick={() => setOpen(true)}>Show toast</Button>
  <Toast
    open={open}
    onOpenChange={setOpen}
    title="Saved"
    description="Your changes are stored."
    tone="success"
  />
  <ToastViewport />
</ToastProvider>`,
  },
  Chat: {
    hideControls: true,
    Root: ChatShim,
    jsx: `<ChatLayout composer={<ChatComposer onSubmit={onSubmit} placeholder="Ask anything" />}>
  <ChatMessageList>
    <ChatMessage sender="assistant" name="Kynthos">
      <ChatMessageBubble>Hello! How can I help?</ChatMessageBubble>
    </ChatMessage>
  </ChatMessageList>
</ChatLayout>`,
  },
  // 触发器就是 children 的浮层：垫片给一个真实可聚焦的触发元素与内容。
  Tooltip: {
    props: { content: 'Token roles stay the same across brands.' },
    children: <Button variant="outline">Hover or focus me</Button>,
    jsxChildren: '<Button variant="outline">Hover or focus me</Button>',
  },
  HoverCard: {
    props: {
      content: (
        <p className="k:max-w-56 k:text-sm k:leading-relaxed k:text-ink-2">
          A hover card shows supplementary content without taking focus.
        </p>
      ),
    },
    children: <Button variant="outline">Hover or focus me</Button>,
    jsxChildren: '<Button variant="outline">Hover or focus me</Button>',
  },
  MoreMenu: {
    props: { items: MORE_MENU_ITEMS, label: 'Preview actions' },
  },
};

// 降级名单：key 是 @kynthos/ui 的导出名，value 是给访客看的英文原因。
// 这些组件在 playground 里不渲染 createElement；页面显示说明并隐藏控件/JSX。
// 现在为空：受控浮层与需要触发器的组件都换成了 Root / children 垫片，
// 每个组件页的 playground 都能渲染出真实可交互的预览。保留这张表作为
// 后续组件的逃生口（新增无法垫片的组件时在这里登记原因）。
export const PLAYGROUND_DEGRADED: Record<string, string> = {};

// 预览说明：组件只能由父级打开、且没有可复用的静态触发器时，画布会一直是空的。
// PropsPlayground 把这段英文放在预览区里，不默认打开浮层。
// 不能复用错误兜底文案（a11y 门禁会按 “This prop combination failed to render”
// 匹配整页），这里只描述正常状态。
export const PLAYGROUND_PREVIEW_NOTES: Record<string, string> = {};

/** 降级页的可见说明；英文，指向 live demos，不出现 “failed to render”。 */
export function degradedPlaygroundMessage(title: string, reason: string): string {
  return `The generated preview is not shown for ${title}. ${reason} The live demos above show working examples with real data and interaction.`;
}
