import { Download, FileText, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { DemoEntry } from '@/docs/types';
import { DropdownMenuItem, DropdownMenuSeparator, SplitButton } from '@kynthos/ui';


// 两个 demo 共用同一组菜单项，避免菜单内容与文案漂移。
function SaveMenuItems({ onPick }: { onPick: (action: string) => void }) {
  return (
    <>
      <DropdownMenuItem onSelect={() => onPick('Saved as draft')}>
        <FileText className="k:size-3.5" aria-hidden="true" />
        Save as draft
      </DropdownMenuItem>
      <DropdownMenuItem onSelect={() => onPick('Exported')}>
        <Download className="k:size-3.5" aria-hidden="true" />
        Export
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem onSelect={() => onPick('Deleted')} className="k:text-danger-ink">
        <Trash2 className="k:size-3.5" aria-hidden="true" />
        Delete
      </DropdownMenuItem>
    </>
  );
}

function SaveDemo() {
  const [lastAction, setLastAction] = useState<string | null>(null);

  return (
    <div>
      <SplitButton
        label="Save"
        menuLabel="More save options"
        onAction={() => setLastAction('Saved')}
      >
        <SaveMenuItems onPick={setLastAction} />
      </SplitButton>
      <p role="status" className="k:mt-3 k:text-sm k:text-ink-2">
        {lastAction ? `Last action: ${lastAction}.` : 'Use the main action or open the menu.'}
      </p>
    </div>
  );
}

const variantCases = [
  { variant: 'primary', label: 'Primary' },
  { variant: 'secondary', label: 'Secondary' },
  { variant: 'outline', label: 'Outline' },
  { variant: 'ghost', label: 'Ghost' },
  { variant: 'danger', label: 'Danger' },
] as const;

function VariantsDemo() {
  return (
    <div className="k:flex k:flex-wrap k:items-center k:gap-3">
      {variantCases.map(({ variant, label }) => (
        <SplitButton
          key={variant}
          label={label}
          menuLabel={`More ${variant} options`}
          variant={variant}
          onAction={() => undefined}
        >
          <SaveMenuItems onPick={() => undefined} />
        </SplitButton>
      ))}
    </div>
  );
}

function MenuOnlyDemo() {
  return (
    <div>
      <SplitButton
        label="Save"
        menuLabel="More save options"
        disabled
        onAction={() => undefined}
      >
        <SaveMenuItems onPick={() => undefined} />
      </SplitButton>
      <p className="k:mt-3 k:text-sm k:text-ink-2">
        The main action is disabled in this frame so the menu trigger is the first focusable
        control. Open it to review the rows, including the danger row.
      </p>
    </div>
  );
}

function DisabledDemo() {
  return (
    <div className="k:flex k:flex-wrap k:items-start k:gap-3">
      <SplitButton
        label="Save"
        menuLabel="More save options"
        disabled
        onAction={() => undefined}
      >
        <DropdownMenuItem>Save as draft</DropdownMenuItem>
        <DropdownMenuItem>Export</DropdownMenuItem>
      </SplitButton>
      <SplitButton
        label="Share"
        menuLabel="More share options"
        menuDisabled
        menuDisabledMessage="You do not have permission to change sharing"
        onAction={() => undefined}
      >
        <DropdownMenuItem>Share with a link</DropdownMenuItem>
      </SplitButton>
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'save',
    title: 'Save with a menu',
    description:
      'The left side runs the primary action; the right side opens secondary actions. Delete sits after a separator and uses the danger text role because it is destructive. The menu panel is portalled, so it follows the page theme when opened here.',
    render: SaveDemo,
  },
  {
    id: 'variants',
    title: 'Five variants',
    description:
      'The same menu under each visual variant. The divider is a token role, not a raw color: primary and danger use border-on-accent and border-on-danger (the content-on-fill roles), secondary uses border-ink-3 because line-control measures 2.92:1 against the fill surface in the graphite light theme (and barely clears 3:1 in the other two brands), while outline and ghost use border-line-control. The menu panel is portalled and follows the page theme when opened.',
    render: VariantsDemo,
  },
  {
    id: 'menu-only',
    title: 'Menu only',
    description:
      'A frame focused on the menu: the main action is disabled here so the menu trigger is the first control. Open it to check the item treatment without the split halves competing for attention. Portalled demo: it follows the page theme.',
    portal: true,
    openVia: 'click',
    render: MenuOnlyDemo,
  },
  {
    id: 'disabled',
    title: 'Disabled combinations',
    description:
      'disabled turns off only the main action while the menu stays usable. menuDisabled turns off only the menu trigger and explains why through title and accessible description. The menu panel is portalled and follows the page theme when opened.',
    render: DisabledDemo,
  },
];
