import { useState } from 'react';
import type { DemoEntry } from '@/docs/types';
import {
  Button,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@kynthos/ui';


function FileActionsDemo() {
  const [lastAction, setLastAction] = useState<string | null>(null);

  return (
    <div>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline">File actions</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuLabel>File</DropdownMenuLabel>
          <DropdownMenuItem onSelect={() => setLastAction('Rename')}>Rename</DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setLastAction('Duplicate')}>Duplicate</DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setLastAction('Download')}>Download</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => setLastAction('Delete')}>Delete</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <p role="status" className="k:mt-3 k:text-sm k:text-ink-2">
        {lastAction ? `Last action: ${lastAction}.` : 'No action yet — open the menu and choose one.'}
      </p>
    </div>
  );
}

// 勾选行、单选行、分组、子菜单与危险行。
function RichMenuDemo() {
  const [showGrid, setShowGrid] = useState(true);
  const [sort, setSort] = useState('name');
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">View options</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuGroup label="Canvas">
          <DropdownMenuCheckboxItem checked={showGrid} onCheckedChange={setShowGrid}>
            Show grid
          </DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem checked={false} disabled>
            Show rulers
          </DropdownMenuCheckboxItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>Sort by</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
          <DropdownMenuRadioItem value="name">Name</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="date">Date modified</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>Export as</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem>PDF</DropdownMenuItem>
            <DropdownMenuItem>CSV</DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuItem variant="danger">Delete view</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'file-actions',
    title: 'File actions',
    description:
      'The trigger is a Button merged with asChild. onSelect runs the action, the menu closes, and the result is written below; Delete sits after a separator because it is destructive. Portalled demo: it follows the page theme.',
    portal: true,
    openVia: 'click',
    render: FileActionsDemo,
  },
  {
    id: 'rich',
    title: 'Checkboxes, radios, groups and submenus',
    description:
      'Checkbox rows report aria-checked, radio rows report one value, a labelled group names itself for screen readers, the submenu opens with ArrowRight, and the danger row uses danger-ink with a danger-tint highlight.',
    portal: true,
    openVia: 'click',
    render: RichMenuDemo,
  },
];
