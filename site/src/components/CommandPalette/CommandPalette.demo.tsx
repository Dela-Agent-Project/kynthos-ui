import { useState } from 'react';
import { FilePlus, FolderPlus, Settings, Trash2, UserPlus } from 'lucide-react';
import { Button, CommandPalette } from '@kynthos/ui';
import type { CommandPaletteItem } from '@kynthos/ui';
import type { DemoEntry } from '@/docs/types';

const commands: CommandPaletteItem[] = [
  {
    id: 'new-file',
    label: 'New file',
    description: 'Create an empty file in the current folder',
    group: 'Create',
    shortcut: '⌘N',
    icon: <FilePlus className="k:size-4" />,
    keywords: ['document', 'add'],
  },
  {
    id: 'new-folder',
    label: 'New folder',
    group: 'Create',
    shortcut: '⇧⌘N',
    icon: <FolderPlus className="k:size-4" />,
    keywords: ['directory', 'add'],
  },
  {
    id: 'invite',
    label: 'Invite teammate',
    description: 'Send an invitation to your workspace',
    group: 'People',
    icon: <UserPlus className="k:size-4" />,
    keywords: ['member', 'share'],
  },
  {
    id: 'settings',
    label: 'Open settings',
    description: 'Preferences, keybindings and integrations',
    group: 'Navigate',
    shortcut: '⌘,',
    icon: <Settings className="k:size-4" />,
    keywords: ['preferences', 'config'],
  },
  {
    id: 'delete-workspace',
    label: 'Delete workspace',
    description: 'Unavailable while the workspace is shared',
    group: 'Danger',
    icon: <Trash2 className="k:size-4" />,
    isDisabled: true,
  },
];

function BasicDemo() {
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState('No command run yet.');
  return (
    <div className="k:flex k:flex-col k:items-start k:gap-3">
      <Button onClick={() => setOpen(true)}>Open command palette</Button>
      <p role="status" className="k:text-xs k:text-ink-3">
        {last}
      </p>
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        items={commands}
        onSelect={(item) => setLast(`Ran: ${item.label}`)}
      />
    </div>
  );
}

function FooterDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div className="k:flex k:flex-col k:items-start k:gap-3">
      <Button variant="outline" onClick={() => setOpen(true)}>
        Open with custom footer
      </Button>
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        items={commands.slice(0, 3)}
        label="Create commands"
        placeholder="What do you want to create?"
        emptyText="No create command matches that search."
        footer={<span>3 commands · changes apply to the current folder</span>}
        width={520}
      />
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'basic',
    title: 'Search, groups and shortcuts',
    description:
      'Open with the button and type to filter. Arrow keys skip the disabled danger command, Enter runs the highlighted one, and Escape closes the dialog. The status line reports the chosen command.',
    portal: true,
    openVia: 'click',
    render: BasicDemo,
  },
  {
    id: 'footer',
    title: 'Custom footer and empty state',
    description:
      'footer replaces the keyboard hints, emptyText explains a miss, and the narrower width keeps a short command list compact.',
    portal: true,
    openVia: 'click',
    render: FooterDemo,
  },
];
