import type { DemoEntry } from '@/docs/types';
import { FileIcon } from '@kynthos/ui';

const files = ['README.md', 'screenshot.png', 'notes.txt', 'archive.zip', '.gitignore'];

function FileListDemo() {
  return (
    <ul
      className="k:max-w-sm k:divide-y k:divide-line k:rounded-card k:border k:border-line k:bg-surface"
      aria-label="Project files"
    >
      {files.map((file) => (
        <li key={file} className="k:flex k:min-w-0 k:items-center k:gap-2 k:px-3 k:py-2">
          <FileIcon path={file} />
          <span className="k:min-w-0 k:truncate k:text-sm k:text-ink">{file}</span>
        </li>
      ))}
    </ul>
  );
}

function PathEdgeCasesDemo() {
  const paths = [
    { path: 'C:\\Users\\you\\project\\src\\main.TS', note: 'Windows path, uppercase extension' },
    { path: 'Makefile', note: 'No extension' },
    { path: '.gitignore', note: 'Dotfile, not an extension' },
    { path: 'report.pdf', note: 'Unrecognized extension' },
    { path: 'assets/cover.SVG', note: 'Image with uppercase extension' },
  ];

  return (
    <ul className="k:max-w-md k:divide-y k:divide-line k:rounded-card k:border k:border-line k:bg-surface">
      {paths.map((row) => (
        <li key={row.path} className="k:flex k:min-w-0 k:items-center k:gap-2 k:px-3 k:py-2">
          <FileIcon path={row.path} />
          <span className="k:min-w-0 k:flex-1 k:truncate k:text-sm k:text-ink">{row.path}</span>
          <span className="k:shrink-0 k:text-xs k:text-ink-3">{row.note}</span>
        </li>
      ))}
    </ul>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'file-list',
    title: 'File list',
    description:
      'The icon is a secondary cue; the visible file name carries the meaning. Images, code, and plain files use different outlines, so the kind is readable without color.',
    render: FileListDemo,
  },
  {
    id: 'path-edge-cases',
    title: 'Path edge cases',
    description:
      'Only the last segment matters. Windows backslashes, uppercase extensions, dotfiles, missing extensions, and unknown types all resolve predictably, and every row still gets an icon.',
    render: PathEdgeCasesDemo,
  },
];
