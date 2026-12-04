import type { DemoEntry } from '@/docs/types';
import { Kbd } from '@kynthos/ui';

function SingleKeyDemo() {
  return (
    <div className="k:flex k:flex-col k:gap-3 k:text-sm k:text-ink-2">
      <div className="k:flex k:flex-wrap k:items-center k:gap-1.5">
        <Kbd>Enter</Kbd>
        <span>submits the answer</span>
      </div>
      <div className="k:flex k:flex-wrap k:items-center k:gap-1.5">
        <Kbd>Esc</Kbd>
        <span>closes the panel</span>
      </div>
      <div className="k:flex k:flex-wrap k:items-center k:gap-1.5">
        <Kbd>/</Kbd>
        <span>jumps to the filter field</span>
      </div>
      <div className="k:flex k:flex-wrap k:items-center k:gap-1.5">
        <Kbd>Tab</Kbd>
        <span>moves to the next control</span>
      </div>
    </div>
  );
}

function CombinationDemo() {
  return (
    <div className="k:flex k:flex-col k:gap-3 k:text-sm k:text-ink-2">
      <div className="k:flex k:flex-wrap k:items-center k:gap-1">
        <Kbd label="Command">⌘</Kbd>
        <span>+</span>
        <Kbd>K</Kbd>
        <span className="k:ml-1.5">opens the command menu</span>
      </div>
      <div className="k:flex k:flex-wrap k:items-center k:gap-1">
        <Kbd>Ctrl</Kbd>
        <span>+</span>
        <Kbd>S</Kbd>
        <span className="k:ml-1.5">saves the draft</span>
      </div>
      <div className="k:flex k:flex-wrap k:items-center k:gap-1">
        <Kbd label="Shift">⇧</Kbd>
        <span>+</span>
        <Kbd label="Command">⌘</Kbd>
        <span>+</span>
        <Kbd>P</Kbd>
        <span className="k:ml-1.5">opens the palette</span>
      </div>
    </div>
  );
}

function ArrowKeysDemo() {
  return (
    <div className="k:flex k:flex-col k:gap-3 k:text-sm k:text-ink-2">
      <div className="k:flex k:flex-wrap k:items-center k:gap-1.5">
        <Kbd label="Up arrow">↑</Kbd>
        <Kbd label="Down arrow">↓</Kbd>
        <Kbd label="Left arrow">←</Kbd>
        <Kbd label="Right arrow">→</Kbd>
        <span className="k:ml-1">move between rows and columns</span>
      </div>
      <div className="k:flex k:flex-wrap k:items-center k:gap-1">
        <Kbd label="Shift">⇧</Kbd>
        <span>+</span>
        <Kbd>Tab</Kbd>
        <span className="k:ml-1.5">moves focus backwards</span>
      </div>
    </div>
  );
}

interface ShortcutKey {
  glyph: string;
  /** 屏幕阅读器读法；符号键必须有，普通字母键可以省略。 */
  label?: string;
}

function InContextDemo() {
  const rows: Array<{ name: string; keys: ShortcutKey[] }> = [
    { name: 'Command menu', keys: [{ glyph: '⌘', label: 'Command' }, { glyph: 'K' }] },
    { name: 'Quick search', keys: [{ glyph: '/' }] },
    { name: 'Save draft', keys: [{ glyph: 'Ctrl' }, { glyph: 'S' }] },
    { name: 'Close dialog', keys: [{ glyph: 'Esc' }] },
  ];

  return (
    <ul className="k:max-w-sm k:divide-y k:divide-line k:rounded-card k:border k:border-line k:bg-surface">
      {rows.map((row) => (
        <li key={row.name} className="k:flex k:items-center k:justify-between k:gap-6 k:px-3 k:py-2">
          <span className="k:text-sm k:text-ink">{row.name}</span>
          <span className="k:flex k:items-center k:gap-1">
            {row.keys.map((key, index) => (
              <span key={`${row.name}-${index}`} className="k:flex k:items-center k:gap-1">
                {index > 0 ? <span className="k:text-xs k:text-ink-3">+</span> : null}
                <Kbd label={key.label}>{key.glyph}</Kbd>
              </span>
            ))}
          </span>
        </li>
      ))}
    </ul>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'single-key',
    title: 'Single keys',
    description:
      'One chip per key, spelled exactly as the key appears on a keyboard. Kbd does not translate Enter, Esc, or any other name; the caller writes the label.',
    render: SingleKeyDemo,
  },
  {
    id: 'combinations',
    title: 'Key combinations',
    description:
      'A combination is several Kbd chips joined by ordinary “+” text. Each chip is announced on its own; a glyph chip gets a label, so ⌘ is read as “Command” and ⇧ as “Shift”. Kbd never guesses the platform—write Ctrl where that is what users press.',
    render: CombinationDemo,
  },
  {
    id: 'arrow-keys',
    title: 'Directional keys',
    description:
      'Arrows are glyphs too. Without a label a screen reader may announce “upwards arrow” or skip the character; label wraps the chip in role="img" with the name “Up arrow”, which assistive technology announces reliably.',
    render: ArrowKeysDemo,
  },
  {
    id: 'in-context',
    title: 'Shortcut hints in a list',
    description:
      'Hints sit beside the command they run and are not clickable. When the row itself is clickable, put the Kbd inside a menu item or Button and leave the interaction to that control.',
    render: InContextDemo,
  },
];
