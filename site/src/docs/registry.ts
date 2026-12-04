// 组件注册表：import.meta.glob 自动收集，新增组件不需要改这里，也不需要在页面里列清单。
import { use } from 'react';
import type { ComponentDoc, DemoEntry, DemoMeta, DocMeta } from './types';

// 文档索引在构建期抽好（vite.config.ts 的 docIndexPlugin）：侧栏、组件列表与搜索
// 只用这些静态字段；完整正文按路由懒加载——105 份 doc 全进首屏会把 entry 撑到 700 kB 以上。
const docMetaModules = import.meta.glob<DocMeta>('../components/*/*.doc.ts', {
  eager: true,
  query: '?doc-index',
  import: 'default',
});

const docModules = import.meta.glob<{ default: ComponentDoc }>('../components/*/*.doc.ts');

// demo 元数据（id / title / description）在构建期抽好（vite.config.ts 的
// demoMetaPlugin）：体积小，搜索索引与示例目录都用它，不必为此加载渲染组件。
// `import: 'default'` 已经把 default 解包：这里拿到的直接就是 DemoMeta[]。
const demoMetaModules = import.meta.glob<DemoMeta[]>(
  '../components/*/*.demo.tsx',
  {
    eager: true,
    query: '?demo-meta',
    import: 'default',
  },
);

// demo 的渲染组件按需加载：105 个 demo 全进首屏会把 entry 撑到 1.7MB，
// 而任何一个路由最多只用到其中几个。
const demoModules = import.meta.glob<{ demos: DemoEntry[] }>('../components/*/*.demo.tsx');

// demo 源码按需加载：只有用户点开某个示例的 Code 视图时才请求，不进默认包。
// 插件 scripts/vite-plugin-demo-sources.ts 在构建期把每个示例拆成独立片段。
// `import: 'default'` 已经把 default 解包了：loader 直接 resolve 成 demoId → 源码。
const demoSourceModules = import.meta.glob<Record<string, string>>(
  '/src/components/*/*.demo.tsx',
  {
    query: '?demo-sources',
    import: 'default',
  },
);

const demoCache = new Map<string, Promise<DemoEntry[]>>();
const demoSourceCache = new Map<string, Promise<Record<string, string>>>();

export const componentDocMetas: DocMeta[] = Object.values(docMetaModules).sort(
  (a, b) => a.batch - b.batch || a.title.localeCompare(b.title, 'en'),
);

export function getComponentDocMeta(slug: string): DocMeta | undefined {
  return componentDocMetas.find((doc) => doc.slug === slug);
}

const docCache = new Map<string, Promise<ComponentDoc>>();

/** 按需加载某个组件的完整文档；按 slug 缓存，同一页面只请求一次。 */
export function loadComponentDoc(slug: string): Promise<ComponentDoc> {
  const cached = docCache.get(slug);
  if (cached) return cached;
  const entry = Object.entries(docModules).find(([path]) => matchesSlug(path, slug));
  if (!entry) return Promise.reject(new Error(`No doc found for "${slug}".`));
  const source = entry[1]().then((module) => module.default);
  docCache.set(slug, source);
  return source;
}

/** Suspense 友好的读取：组件页通过它拿完整文档。 */
export function useComponentDoc(slug: string): ComponentDoc {
  return use(loadComponentDoc(slug));
}

// slug 是 kebab-case（dropdown-menu），目录是 PascalCase（DropdownMenu）。
function matchesSlug(path: string, slug: string): boolean {
  const dir = path.split('/').at(-2) ?? '';
  return dir.toLowerCase() === slug.replaceAll('-', '').toLowerCase();
}

/** 同步可读的示例元数据（不含 render）；搜索索引与锚点目录用它。 */
export function getComponentDemoMeta(slug: string): DemoMeta[] {
  const entry = Object.entries(demoMetaModules).find(([path]) => matchesSlug(path, slug));
  return entry?.[1] ?? [];
}

/** 按需加载某个组件的全部示例；按 slug 缓存，同一页面只请求一次。 */
export function loadComponentDemos(slug: string): Promise<DemoEntry[]> {
  const cached = demoCache.get(slug);
  if (cached) return cached;
  const entry = Object.entries(demoModules).find(([path]) => matchesSlug(path, slug));
  // 没有 demo 的组件返回空数组而不是 reject：Suspense 边界里一个未处理的
  // rejection 会变成控制台错误，而门禁按控制台报错判失败。
  const source = entry ? entry[1]().then((module) => module.demos) : Promise.resolve<DemoEntry[]>([]);
  demoCache.set(slug, source);
  return source;
}

/** Suspense 友好的读取：组件页与首屏拼贴都通过它拿示例。 */
export function useComponentDemos(slug: string): DemoEntry[] {
  return use(loadComponentDemos(slug));
}

export function useComponentDemo(slug: string, id: string): DemoEntry | undefined {
  return use(loadComponentDemos(slug)).find((demo) => demo.id === id);
}

/** 读取组件 demo 的分示例源码片段（demoId → 源码）；按 slug 缓存，同一页面只加载一次。 */
export function loadDemoSources(slug: string): Promise<Record<string, string>> {
  const cached = demoSourceCache.get(slug);
  if (cached) return cached;
  const entry = Object.entries(demoSourceModules).find(([path]) => matchesSlug(path, slug));
  if (!entry) return Promise.reject(new Error(`No demo source found for "${slug}".`));
  const source = entry[1]();
  demoSourceCache.set(slug, source);
  return source;
}

export function componentCountByCategory(): Map<string, number> {
  const counts = new Map<string, number>();
  for (const doc of componentDocMetas) {
    counts.set(doc.category, (counts.get(doc.category) ?? 0) + 1);
  }
  return counts;
}
