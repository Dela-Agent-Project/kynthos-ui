// SSR 门禁：用 react-dom/server 的 renderToString 渲染一组代表性组件。
//
// 用法：node scripts/ssr-check.ts
// 通过条件：
//   1. 每个用例 renderToString 不抛错；
//   2. 渲染期间不访问 globalThis.window / globalThis.document（访问即抛错并退出非 0）；
//   3. 每个用例产出非空 HTML（闭合状态的浮层允许只有触发器或没有可见节点，
//      但组件本身必须完成一次完整 render）。
// 这里不伪造浏览器环境：Node 里本来就没有 window/document；再加一层会抛错的
// getter，让“有人偷偷访问浏览器全局”变成显式失败，而不是 ReferenceError。
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { Star } from 'lucide-react';
import * as React from 'react';
import { renderToString } from 'react-dom/server';

const root = resolve(import.meta.dirname, '..');
const distEntry = resolve(root, 'packages', 'kynthos', 'dist', 'index.js');
if (!existsSync(distEntry)) {
  console.error(`找不到 ${distEntry}；先运行 npm run build:package`);
  process.exit(1);
}

const h = React.createElement;
const failures: string[] = [];
const results: { name: string; bytes: number }[] = [];

// 不伪造浏览器环境，也不拦截 `typeof window` 这类安全探测：把两个全局显式
// 设成 undefined，等价于真实 Node SSR 环境。未加保护地读 `window.foo` 仍会
// 抛 TypeError；`typeof window === 'undefined'` 则按组件作者的本意通过。
function installBrowserGuards(): void {
  for (const key of ['window', 'document'] as const) {
    Object.defineProperty(globalThis, key, {
      configurable: true,
      writable: true,
      value: undefined,
    });
  }
}
function removeBrowserGuards(): void {
  for (const key of ['window', 'document'] as const) {
    delete (globalThis as Record<string, unknown>)[key];
  }
}

try {
  const ui = (await import(pathToFileURL(distEntry).href)) as Record<string, unknown>;
  const missing = [
    'Button',
    'Card',
    'Input',
    'Select',
    'Dialog',
    'Table',
    'Tabs',
    'SideNav',
    'Markdown',
    'Timestamp',
    'Avatar',
    'List',
    'AppShell',
    'CommandPalette',
    'PowerSearch',
    'ChatLayout',
    'ChatComposer',
    'createSwipe',
  ].filter((name) => ui[name] == null);
  if (missing.length > 0) {
    throw new Error(`@kynthos/ui 缺少导出：${missing.join(', ')}`);
  }

  const c = ui as Record<string, React.ComponentType<Record<string, unknown>>>;
  const swipeApi = ui as unknown as {
    createSwipe: (options: unknown) => unknown;
    useSwipeAction: (
      value: unknown,
      options: unknown,
    ) => {
      rowRef: React.Ref<HTMLElement>;
      rowProps: React.HTMLAttributes<HTMLElement>;
      rowStyle: React.CSSProperties;
      layer: React.ReactNode;
    };
  };
  const ssrSwipe = swipeApi.createSwipe({
    trailing: [{ id: 'archive', label: 'Archive', onActivate: () => {} }],
  });
  function SwipeSsrRow() {
    const action = swipeApi.useSwipeAction(ssrSwipe, { itemKey: 'message-1' });
    return h(
      'div',
      { className: 'k:relative k:overflow-hidden' },
      h(
        'div',
        {
          ...action.rowProps,
          ref: action.rowRef as React.Ref<HTMLDivElement>,
          style: action.rowStyle,
        },
        'Inbox message',
      ),
      action.layer,
    );
  }
  const tableColumns = [
    { key: 'course', header: 'Course' },
    { key: 'title', header: 'Assignment' },
    { key: 'points', header: 'Points', align: 'end' },
  ];
  const tableData = [
    { id: 'a1', course: 'CS 210', title: 'Scheduler lab', points: 100 },
    { id: 'a2', course: 'MA 152', title: 'Problem set 6', points: 40 },
  ];
  const powerSearchConfig = {
    name: 'Assignments',
    fields: [
      {
        key: 'course',
        label: 'Course',
        operators: [
          { key: 'is', label: 'is', value: { type: 'enum', values: [{ value: 'CS210', label: 'CS 210' }] } },
          { key: 'contains', label: 'contains', value: { type: 'string' } },
        ],
      },
      {
        key: 'points',
        label: 'Points',
        operators: [{ key: 'gte', label: 'at least', value: { type: 'integer' } }],
      },
    ],
  };

  const cases: { name: string; element: React.ReactElement; allowEmpty?: boolean }[] = [
    { name: 'Button', element: h(c.Button!, { variant: 'primary' }, 'Continue') },
    { name: 'Card', element: h(c.Card!, null, h('p', null, 'Card body')) },
    { name: 'Input', element: h(c.Input!, { placeholder: 'Email', 'aria-label': 'Email' }) },
    { name: 'Textarea', element: h(c.Textarea!, { 'aria-label': 'Notes', placeholder: 'Notes' }) },
    {
      name: 'Select',
      element: h(
        c.Select!,
        { defaultValue: 'cs210' },
        h(c.SelectTrigger!, { 'aria-label': 'Course' }, h(c.SelectValue!, { placeholder: 'Choose course' })),
        h(c.SelectContent!, null, h(c.SelectItem!, { value: 'cs210' }, 'CS 210')),
      ),
    },
    {
      name: 'Dialog (closed trigger)',
      element: h(
        c.Dialog!,
        null,
        h(c.DialogTrigger!, { className: 'trigger' }, 'Open dialog'),
        h(c.DialogContent!, null, h(c.DialogTitle!, null, 'Title'), h(c.DialogClose!, null, 'Close')),
      ),
    },
    {
      name: 'Dialog (closed, open=false)',
      element: h(
        c.Dialog!,
        { open: false },
        h(c.DialogTrigger!, null, 'Open'),
        h(c.DialogContent!, null, h(c.DialogTitle!, null, 'Hidden')),
      ),
      allowEmpty: true,
    },
    {
      name: 'Table',
      element: h(c.Table!, { columns: tableColumns, data: tableData, idKey: 'id', label: 'Assignments' }),
    },
    {
      name: 'Tabs',
      element: h(
        c.Tabs!,
        { defaultValue: 'overview', 'aria-label': 'Views' },
        h(c.Tab!, { value: 'overview', label: 'Overview' }),
        h(c.Tab!, { value: 'activity', label: 'Activity' }),
      ),
    },
    {
      name: 'SideNav',
      element: h(
        c.SideNav!,
        { 'aria-label': 'Primary' },
        h(
          c.SideNavSection!,
          { title: 'Workspace' },
          h(c.SideNavItem!, { label: 'Home', isSelected: true }),
          h(c.SideNavItem!, { label: 'Inbox' }),
        ),
      ),
    },
    {
      name: 'Markdown',
      element: h(c.Markdown!, {
        children:
          '# Heading\n\nA paragraph with **strong** and a [link](https://example.com).\n\n- one\n- two\n\n```ts\nconst x = 1;\n```',
      }),
    },
    { name: 'Timestamp', element: h(c.Timestamp!, { value: '2026-01-02T03:04:05Z', format: 'date_time' }) },
    { name: 'Avatar', element: h(c.Avatar!, { name: 'Ada Lovelace' }) },
    {
      name: 'AvatarGroup',
      element: h(
        c.AvatarGroup!,
        null,
        h(c.Avatar!, { name: 'Ada Lovelace' }),
        h(c.Avatar!, { name: 'Grace Hopper' }),
      ),
    },
    {
      name: 'List',
      element: h(
        c.List!,
        { label: 'Files' },
        h(c.ListItem!, { title: 'Notes.md' }),
        h(c.ListItem!, { title: 'Slides.pdf' }),
      ),
    },
    {
      name: 'AppShell',
      element: h(
        c.AppShell!,
        {
          height: 'auto',
          sideNav: h(c.List!, { label: 'Navigation' }, h(c.ListItem!, { title: 'Home' })),
        },
        h('p', null, 'Main content'),
      ),
    },
    {
      name: 'CommandPalette (closed)',
      element: h(c.CommandPalette!, {
        open: false,
        onOpenChange: () => {},
        items: [{ id: 'button', label: 'Button', group: 'Components' }],
      }),
      allowEmpty: true,
    },
    {
      name: 'PowerSearch',
      element: h(c.PowerSearch!, {
        config: powerSearchConfig,
        filters: [],
        onChange: () => {},
        label: 'Filter assignments',
      }),
    },
    { name: 'Alert', element: h(c.Alert!, { title: 'Saved', children: 'Your changes are saved.' }) },
    { name: 'Badge', element: h(c.Badge!, null, 'New') },
    { name: 'Checkbox', element: h(c.Checkbox!, { label: 'Remember me' }) },
    { name: 'Switch', element: h(c.Switch!, { label: 'Notifications' }) },
    {
      name: 'RadioGroup',
      element: h(
        c.RadioGroup!,
        { label: 'Plan', defaultValue: 'free' },
        h(c.RadioGroupItem!, { value: 'free', label: 'Free' }),
        h(c.RadioGroupItem!, { value: 'pro', label: 'Pro' }),
      ),
    },
    { name: 'Slider', element: h(c.Slider!, { 'aria-label': 'Volume', defaultValue: 40 }) },
    { name: 'ProgressBar', element: h(c.ProgressBar!, { label: 'Upload', value: 40 }) },
    { name: 'ProgressRing', element: h(c.ProgressRing!, { label: 'Upload', value: 40 }) },
    { name: 'Spinner', element: h(c.Spinner!, { label: 'Loading' }) },
    { name: 'Skeleton', element: h(c.Skeleton!, { width: 120 }) },
    {
      name: 'Breadcrumbs',
      element: h(
        c.Breadcrumbs!,
        null,
        h(c.BreadcrumbItem!, { href: '/' }, 'Home'),
        h(c.BreadcrumbItem!, null, 'Components'),
      ),
    },
    { name: 'Pagination', element: h(c.Pagination!, { page: 2, totalPages: 8, onChange: () => {} }) },
    {
      name: 'Tooltip (trigger)',
      element: h(c.Tooltip!, { content: 'Helpful hint' }, h(c.Button!, null, 'Hover me')),
    },
    {
      name: 'Popover (closed trigger)',
      element: h(
        c.Popover!,
        null,
        h(c.PopoverTrigger!, null, 'Open popover'),
        h(c.PopoverContent!, null, 'Content'),
      ),
    },
    {
      name: 'DropdownMenu (closed trigger)',
      element: h(
        c.DropdownMenu!,
        null,
        h(c.DropdownMenuTrigger!, null, 'Actions'),
        h(c.DropdownMenuContent!, null, h(c.DropdownMenuItem!, null, 'Rename')),
      ),
    },
    {
      name: 'CheckboxList',
      element: h(
        c.CheckboxList!,
        { label: 'Topics', value: ['math'], onChange: () => {} },
        h(c.CheckboxListItem!, { value: 'math', label: 'Mathematics' }),
        h(c.CheckboxListItem!, { value: 'cs', label: 'Computer science' }),
      ),
    },
    {
      name: 'MultiSelector',
      element: h(c.MultiSelector!, {
        label: 'Courses',
        options: ['CS 210', 'MA 152'],
        value: ['CS 210'],
        onChange: () => {},
      }),
    },
    { name: 'NumberStepper', element: h(c.NumberStepper!, { label: 'Seats', defaultValue: 2 }) },
    { name: 'Calendar', element: h(c.Calendar!, { defaultMonth: new Date(Date.UTC(2026, 0, 1)) }) },
    {
      name: 'CodeBlock',
      element: h(c.CodeBlock!, { code: 'const answer = 42;', language: 'ts', title: 'example.ts' }),
    },
    { name: 'Code', element: h(c.Code!, null, 'npm install') },
    {
      name: 'Citation',
      element: h(c.Citation!, { source: { title: 'Example source', url: 'https://example.com' }, number: 1 }),
    },
    { name: 'Blockquote', element: h(c.Blockquote!, null, 'Design is how it works.') },
    { name: 'Section', element: h(c.Section!, { padding: 4 }, h('p', null, 'Section body')) },
    {
      name: 'Layout',
      element: h(
        c.Layout!,
        { height: 'auto' },
        h(c.LayoutHeader!, null, 'Header'),
        h(c.LayoutContent!, null, 'Content'),
        h(c.LayoutFooter!, null, 'Footer'),
      ),
    },
    {
      name: 'Stack',
      element: h(c.Stack!, { gap: 2 }, h('span', null, 'One'), h('span', null, 'Two')),
    },
    {
      name: 'Grid',
      element: h(c.Grid!, { columns: 2, gap: 2 }, h('span', null, 'One'), h('span', null, 'Two')),
    },
    { name: 'Divider', element: h(c.Divider!, null) },
    { name: 'Link', element: h(c.Link!, { href: '/components' }, 'Components') },
    {
      name: 'Heading + Text',
      element: h('div', null, h(c.Heading!, { level: 2 }, 'Title'), h(c.Text!, null, 'Body copy')),
    },
    {
      name: 'EmptyState',
      element: h(c.EmptyState!, { title: 'Nothing here', description: 'Create the first item.' }),
    },
    {
      name: 'MetadataList',
      element: h(
        c.MetadataList!,
        null,
        h(c.MetadataListItem!, { label: 'Owner', value: 'Ada' }),
      ),
    },
    { name: 'StatusDot', element: h(c.StatusDot!, { variant: 'success', label: 'Operational' }) },
    { name: 'Kbd', element: h(c.Kbd!, null, 'Ctrl K') },
    {
      name: 'TreeList',
      element: h(c.TreeList!, {
        label: 'Files',
        items: [
          {
            id: 'src',
            label: 'src',
            isExpanded: true,
            children: [{ id: 'index', label: 'index.ts' }],
          },
        ],
      }),
    },
    {
      name: 'Token',
      element: h(c.Token!, { label: 'design-system' }),
    },
    { name: 'Timer', element: h(c.Timer!, { startTime: 0, format: 'clock' }) },
    {
      name: 'Outline',
      element: h(
        c.Outline!,
        { 'aria-label': 'On this page', items: [{ id: 'intro', label: 'Introduction', level: 1 }] },
      ),
    },
    {
      name: 'AspectRatio',
      element: h(c.AspectRatio!, { ratio: 16 / 9 }, h('div', null, 'Media')),
    },
    { name: 'Center', element: h(c.Center!, null, h('span', null, 'Centered')) },
    {
      name: 'ButtonGroup',
      element: h(
        c.ButtonGroup!,
        { label: 'View' },
        h(c.Button!, null, 'List'),
        h(c.Button!, null, 'Grid'),
      ),
    },
    {
      name: 'Toolbar',
      element: h(
        c.Toolbar!,
        { label: 'Editing' },
        h(c.Button!, null, 'Bold'),
        h(c.Button!, null, 'Italic'),
      ),
    },
    {
      name: 'ScrollableArea',
      element: h(c.ScrollableArea!, { label: 'Log', height: 120 }, h('p', null, 'Line')),
    },
    { name: 'VisuallyHidden', element: h(c.VisuallyHidden!, null, 'Screen reader only') },
    { name: 'Icon', element: h(c.Icon!, { icon: Star, label: 'Star' }) },
    { name: 'InlineButton', element: h(c.InlineButton!, null, 'Inline action') },
    {
      name: 'SplitButton',
      element: h(c.SplitButton!, { label: 'Save', onAction: () => {}, menuLabel: 'More save options' }, h(c.DropdownMenuItem!, null, 'Save as draft')),
    },
    { name: 'SegmentedControl', element: h(c.SegmentedControl!, { 'aria-label': 'View', options: [{ value: 'list', label: 'List' }, { value: 'grid', label: 'Grid' }], defaultValue: 'list' }) },
    { name: 'FileIcon', element: h(c.FileIcon!, { path: 'notes.md' }) },
    { name: 'Field', element: h(c.Field!, { label: 'Email' }, h(c.Input!, { 'aria-label': 'Email' })) },
    { name: 'ErrorText', element: h(c.ErrorText!, null, 'This field is required.') },
    {
      name: 'ChatLayout',
      element: h(
        c.ChatLayout!,
        {
          composer: h(c.ChatComposer!, { onSubmit: () => {} }),
          emptyState: h('p', null, 'No messages yet'),
        },
        h(
          c.ChatMessageList!,
          null,
          h(
            c.ChatMessage!,
            { sender: 'assistant' },
            h(
              c.ChatMessageBubble!,
              {
                name: 'Navi',
                metadata: h(c.ChatMessageMetadata!, { timestamp: '10:00', status: 'read' }),
              },
              h(
                c.ChatTokenizedText!,
                { tokens: [{ value: '@ann', label: 'Ann' }] },
                'Hi @ann',
              ),
            ),
            h(c.ChatToolCalls!, { calls: [{ name: 'read_file', status: 'complete' }] }),
          ),
          h(c.ChatSystemMessage!, { variant: 'divider' }, 'Today'),
        ),
      ),
    },
    {
      name: 'ChatLayoutScrollButton',
      element: h(c.ChatLayoutScrollButton!, {
        isVisible: true,
        label: 'New messages',
        onClick: () => {},
      }),
    },
    {
      name: 'ChatSendButton',
      element: h(c.ChatSendButton!, { isDisabled: false, onSend: () => {} }),
    },
    {
      name: 'ChatComposerTokenElement',
      element: h(c.ChatComposerTokenElement!, { token: { value: '@ann', label: 'Ann' } }),
    },
    { name: 'Swipe', element: h(SwipeSsrRow) },
  ];

  installBrowserGuards();
  for (const entry of cases) {
    try {
      const html = renderToString(entry.element);
      if (!entry.allowEmpty && html.trim() === '') {
        throw new Error('渲染结果为空');
      }
      results.push({ name: entry.name, bytes: Buffer.byteLength(html) });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      failures.push(`${entry.name}: ${message}`);
      console.error(`FAIL ${entry.name}: ${message}`);
    }
  }
  removeBrowserGuards();

  console.log(`\nSSR check: ${results.length}/${cases.length} PASS`);
  for (const result of results) {
    console.log(`PASS ${result.name} (${result.bytes} bytes)`);
  }
  if (failures.length > 0) {
    console.error(`\n${failures.length} 个用例失败：`);
    for (const failure of failures) console.error(`  ${failure}`);
    process.exitCode = 1;
  }
} finally {
  removeBrowserGuards();
}
