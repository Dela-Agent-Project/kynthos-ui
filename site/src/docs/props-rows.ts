/**
 * .doc.ts 里有一批 prop 把多个名字打包进同一行（`actionLabel / onAction`、
 * `width / height / maxWidth / minHeight`）。数据归组件 agent，站点不改它；
 * 这里只在渲染层把「/」分隔的片段拆成逐行显示，让表格里一行只读一个 prop，
 * 不去猜测或改写任何名字。
 */
const SEPARATOR = /\s+\/\s+/;

export function splitSegments(value: string | undefined): string[] {
  if (value == null) return [];
  const parts = value
    .split(SEPARATOR)
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
  return parts.length > 1 ? parts : [value];
}
