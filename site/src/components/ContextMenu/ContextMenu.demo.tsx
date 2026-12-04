import { useState } from 'react';
import type { DemoEntry } from '@/docs/types';
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from '@kynthos/ui';

function CardContextDemo() {
  const [lastAction, setLastAction] = useState<string | null>(null);

  return (
    <div>
      <ContextMenu>
        <ContextMenuTrigger asChild>
          <div
            tabIndex={0}
            className="k:max-w-sm k:cursor-default k:select-none k:rounded-card k:border k:border-line k:bg-surface k:p-5 k:outline-none k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-offset-2 k:focus-visible:outline-accent"
          >
            <a
              href="#card-context"
              className="k:text-sm k:font-medium k:text-accent-ink k:underline-offset-4 k:hover:underline"
            >
              Research notes
            </a>
            <p className="k:mt-1 k:text-sm k:text-ink-2">Right click this card for actions.</p>
            <p className="k:mt-3 k:text-xs k:text-ink-3">Keyboard: focus the card and press Shift+F10.</p>
          </div>
        </ContextMenuTrigger>
        <ContextMenuContent aria-label="Card actions">
          <ContextMenuLabel>Card</ContextMenuLabel>
          <ContextMenuItem onSelect={() => setLastAction('Open')}>Open</ContextMenuItem>
          <ContextMenuItem onSelect={() => setLastAction('Rename')}>Rename</ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem onSelect={() => setLastAction('Delete')}>Delete</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      <p role="status" className="k:mt-3 k:text-sm k:text-ink-2">
        {lastAction ? `Last action: ${lastAction}.` : 'No action yet — right click the card.'}
      </p>
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'card-context',
    title: 'Card actions',
    description:
      'Right click or long press the card; the menu opens at the pointer and stays inside the viewport. Selecting a row closes the menu and writes the result below. The card is focusable so Shift+F10 can open the same menu from the keyboard. Portalled demo: it follows the page theme.',
    portal: true,
    openVia: 'context-menu',
    render: CardContextDemo,
  },
];
