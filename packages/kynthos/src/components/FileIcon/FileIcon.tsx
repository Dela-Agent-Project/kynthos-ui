import { FileCode2, FileImage, FileText } from 'lucide-react';
import type * as React from 'react';
import { cn } from '../../lib/cn';

// 扩展名只决定图标形状，不承担语义：真正的文件名文字由调用方渲染。
// 三个 lucide 图标的轮廓差异足够大，不依赖颜色区分图片、代码与普通文件。
const imageExtensions = new Set(['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg']);
const codeExtensions = new Set([
  'ts',
  'tsx',
  'js',
  'jsx',
  'mjs',
  'cjs',
  'py',
  'ipynb',
  'c',
  'h',
  'cpp',
  'java',
  'cs',
  'go',
  'rs',
  'rb',
  'php',
  'swift',
  'kt',
  'sh',
  'bat',
  'ps1',
  'sql',
  'html',
  'css',
  'scss',
  'vue',
  'svelte',
  'json',
  'jsonc',
  'yml',
  'yaml',
  'toml',
  'xml',
]);

type FileKind = 'image' | 'code' | 'text';

// 取最后一段文件名：同时兼容 / 与 Windows 的 \。
// dot > 0 让 dotfile（.gitignore）和末尾点号不再被当成扩展名；
// 无扩展名、空路径、目录路径都归入 text。
function getFileKind(path: string): FileKind {
  const base = path.slice(Math.max(path.lastIndexOf('/'), path.lastIndexOf('\\')) + 1);
  const dot = base.lastIndexOf('.');
  const extension = dot > 0 ? base.slice(dot + 1).toLowerCase() : '';
  if (imageExtensions.has(extension)) return 'image';
  if (codeExtensions.has(extension)) return 'code';
  return 'text';
}

type FileIconProps = React.ComponentProps<typeof FileText> & {
  /** 文件路径；只读取最后一段的扩展名，\\ 与 / 分隔符等价。 */
  path: string;
};

function FileIcon({ path, className, ...props }: FileIconProps) {
  const kind = getFileKind(path);
  const Icon = kind === 'image' ? FileImage : kind === 'code' ? FileCode2 : FileText;

  return (
    <Icon
      {...props}
      // 默认装饰：图标与文件名并排时，读屏不应重复念一遍形状。
      // 调用方可以显式传 aria-hidden={false} 覆盖，但那时需要自己补名字。
      aria-hidden={props['aria-hidden'] ?? true}
      className={cn('kynthos-file-icon k:size-3.5 k:shrink-0 k:text-ink-3', className)}
      data-slot="file-icon"
      data-file-kind={kind}
    />
  );
}

export { FileIcon };
export type { FileIconProps, FileKind };
