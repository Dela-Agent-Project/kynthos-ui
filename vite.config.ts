import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { parseAst, type Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import { demoSourcesPlugin } from './scripts/vite-plugin-demo-sources.ts';

const root = fileURLToPath(new URL('./site', import.meta.url));
const src = fileURLToPath(new URL('./site/src', import.meta.url));
// 文档站是 @kynthos/ui 的第一个消费者。开发态直接指向包源码，
// 不需要每次改组件都先 build 一次包；发布产物仍以 packages/kynthos/dist 为准。
const packageSrc = fileURLToPath(new URL('./packages/kynthos/src', import.meta.url));

// ── demo 元数据（id / title / description）在构建期抽成一个小模块 ──────────────
// 搜索索引要能命中「示例标题」，但示例的渲染组件必须按需加载（105 个 demo 全进首屏
// 会把 entry 撑到 1.7MB）。这里只把 demos 数组里的字符串字段抽出来，render 仍然留在
// 懒加载的 demo 模块里。写法与 scripts/vite-plugin-demo-sources.ts 对齐：必须换成
// 虚拟 id，否则 rolldown 在 load 之前就把查询丢掉。
const META_QUERY = '?demo-meta';
const META_PREFIX = '\0kynthos-demo-meta:';

interface AstNode {
  type: string;
  [key: string]: unknown;
}

function isNode(value: unknown): value is AstNode {
  return typeof value === 'object' && value !== null && typeof (value as AstNode).type === 'string';
}

function identifierName(value: unknown): string | null {
  return isNode(value) && value.type === 'Identifier' && typeof value.name === 'string'
    ? value.name
    : null;
}

/** 只认静态字符串：字面量，或没有插值的模板字符串。 */
function staticString(value: unknown): string | undefined {
  if (!isNode(value)) return undefined;
  if (value.type === 'Literal' && typeof value.value === 'string') return value.value;
  if (value.type !== 'TemplateLiteral') return undefined;
  const expressions = value.expressions;
  if (Array.isArray(expressions) && expressions.length > 0) return undefined;
  const quasis = value.quasis;
  if (!Array.isArray(quasis)) return undefined;
  return quasis
    .map((quasi) => (isNode(quasi) && isNode(quasi.value) ? String(quasi.value.cooked ?? '') : ''))
    .join('');
}

function unwrapExport(statement: AstNode): AstNode | null {
  if (statement.type === 'ExportNamedDeclaration' || statement.type === 'ExportDefaultDeclaration') {
    return isNode(statement.declaration) ? statement.declaration : null;
  }
  return statement;
}

function findDemosDeclaration(body: AstNode[]): AstNode | null {
  const found = body
    .map((statement) => unwrapExport(statement))
    .find((node): node is AstNode => {
      if (node == null || node.type !== 'VariableDeclaration') return false;
      const declarator = (node.declarations as AstNode[])[0];
      return declarator != null && identifierName(declarator.id) === 'demos';
    });
  return found ?? null;
}

export interface DemoMetaEntry {
  id: string;
  title: string;
  description?: string;
  portal?: boolean;
  openVia?: string;
}

/** 从 <Name>.demo.tsx 里抽出 demos 数组的静态字段；缺 id 的条目直接跳过。 */
export function extractDemoMeta(code: string, file: string): DemoMetaEntry[] {
  const ast = parseAst(code, { lang: 'tsx' }) as unknown as { body: AstNode[] };
  const declaration = findDemosDeclaration(ast.body);
  if (declaration == null) return [];
  const declarator = (declaration.declarations as AstNode[])[0];
  const init = declarator != null && isNode(declarator.init) ? declarator.init : null;
  if (init == null || init.type !== 'ArrayExpression' || !Array.isArray(init.elements)) return [];
  const entries: DemoMetaEntry[] = [];
  for (const element of init.elements as unknown[]) {
    if (!isNode(element) || element.type !== 'ObjectExpression') continue;
    const properties = Array.isArray(element.properties) ? (element.properties as AstNode[]) : [];
    const read = (key: string): unknown => {
      const property = properties.find((candidate) => {
        const propertyKey = candidate.key;
        return identifierName(propertyKey) === key || staticString(propertyKey) === key;
      });
      return property?.value;
    };
    const id = staticString(read('id'));
    if (id == null) continue;
    const entry: DemoMetaEntry = { id, title: staticString(read('title')) ?? id };
    const description = staticString(read('description'));
    if (description != null) entry.description = description;
    const portal = read('portal');
    if (isNode(portal) && portal.type === 'Literal' && portal.value === true) entry.portal = true;
    const openVia = staticString(read('openVia'));
    if (openVia != null) entry.openVia = openVia;
    entries.push(entry);
  }
  if (entries.length === 0) throw new Error(`${file}: demos 里没有可抽取的条目`);
  return entries;
}

function demoMetaPlugin(): Plugin {
  let configRoot = process.cwd();

  return {
    name: 'kynthos:demo-meta',
    enforce: 'pre',
    configResolved(config) {
      configRoot = config.root;
    },
    resolveId(source, importer) {
      const index = source.indexOf(META_QUERY);
      if (index === -1) return null;
      const file = source.slice(0, index);
      const base = importer ? path.dirname(importer) : configRoot;
      const absolute =
        path.isAbsolute(file) && existsSync(file)
          ? file
          : path.resolve(file.startsWith('/') ? configRoot : base, file.replace(/^\//, ''));
      return META_PREFIX + absolute;
    },
    async load(id) {
      if (!id.startsWith(META_PREFIX)) return null;
      const file = id.slice(META_PREFIX.length);
      const code = await readFile(file, 'utf8');
      return `export default ${JSON.stringify(extractDemoMeta(code, file))};`;
    },
  };
}

// ── 文档索引（slug / title / summary / 分类 / 状态 / prop 名）在构建期抽成小模块 ──
// 105 份 .doc.ts 全进首屏会把 entry 撑到 700 kB 以上，而任何一个路由只用其中一份。
// 侧栏、组件列表与搜索只需要这些静态字段；完整正文按路由懒加载。
const DOC_QUERY = '?doc-index';
const DOC_PREFIX = '\0kynthos-doc-index:';

export interface DocIndexEntry {
  slug: string;
  name: string;
  title: string;
  summary: string;
  category: string;
  status: string;
  batch: number;
  propNames: string[];
}

function staticNumber(value: unknown): number | undefined {
  if (!isNode(value)) return undefined;
  return value.type === 'Literal' && typeof value.value === 'number' ? value.value : undefined;
}

function propertyValue(node: AstNode, key: string): unknown {
  const properties = Array.isArray(node.properties) ? (node.properties as AstNode[]) : [];
  const property = properties.find((candidate) => {
    const propertyKey = candidate.key;
    return identifierName(propertyKey) === key || staticString(propertyKey) === key;
  });
  return property?.value;
}

/** doc.ts 的默认导出：`const doc = {...}; export default doc;` 或直接 `export default {...}`。 */
function findDocObject(body: AstNode[]): AstNode | null {
  const isObject = (value: unknown): value is AstNode =>
    isNode(value) && value.type === 'ObjectExpression';
  const exported = body.find((statement) => statement.type === 'ExportDefaultDeclaration');
  const declaration = exported != null && isNode(exported.declaration) ? exported.declaration : null;
  if (isObject(declaration)) return declaration;
  const name = declaration != null ? identifierName(declaration) : null;
  if (name == null) return null;
  for (const statement of body) {
    if (statement.type !== 'VariableDeclaration') continue;
    const declarations = Array.isArray(statement.declarations) ? (statement.declarations as AstNode[]) : [];
    for (const declarator of declarations) {
      if (identifierName(declarator.id) === name && isObject(declarator.init)) return declarator.init;
    }
  }
  return null;
}

/** 从 <Name>.doc.ts 抽出索引字段；缺 slug / title 直接报错，避免索引静默残缺。 */
export function extractDocMeta(code: string, file: string): DocIndexEntry {
  const ast = parseAst(code, { lang: 'ts' }) as unknown as { body: AstNode[] };
  const object = findDocObject(ast.body);
  if (object == null) throw new Error(`${file}: 找不到默认导出的文档对象`);
  const slug = staticString(propertyValue(object, 'slug'));
  const title = staticString(propertyValue(object, 'title'));
  if (slug == null || title == null) throw new Error(`${file}: doc 缺少静态的 slug / title`);
  const propNames: string[] = [];
  const props = propertyValue(object, 'props');
  if (isNode(props) && props.type === 'ArrayExpression' && Array.isArray(props.elements)) {
    for (const element of props.elements as unknown[]) {
      if (!isNode(element) || element.type !== 'ObjectExpression') continue;
      const name = staticString(propertyValue(element, 'name'));
      if (name != null) propNames.push(name);
    }
  }
  return {
    slug,
    name: staticString(propertyValue(object, 'name')) ?? title,
    title,
    summary: staticString(propertyValue(object, 'summary')) ?? '',
    category: staticString(propertyValue(object, 'category')) ?? 'display',
    status: staticString(propertyValue(object, 'status')) ?? 'stable',
    batch: staticNumber(propertyValue(object, 'batch')) ?? 0,
    propNames,
  };
}

function docIndexPlugin(): Plugin {
  let configRoot = process.cwd();

  return {
    name: 'kynthos:doc-index',
    enforce: 'pre',
    configResolved(config) {
      configRoot = config.root;
    },
    resolveId(source, importer) {
      const index = source.indexOf(DOC_QUERY);
      if (index === -1) return null;
      const file = source.slice(0, index);
      const base = importer ? path.dirname(importer) : configRoot;
      const absolute =
        path.isAbsolute(file) && existsSync(file)
          ? file
          : path.resolve(file.startsWith('/') ? configRoot : base, file.replace(/^\//, ''));
      return DOC_PREFIX + absolute;
    },
    async load(id) {
      if (!id.startsWith(DOC_PREFIX)) return null;
      const file = id.slice(DOC_PREFIX.length);
      const code = await readFile(file, 'utf8');
      return `export default ${JSON.stringify(extractDocMeta(code, file))};`;
    },
  };
}

export default defineConfig({
  root,
  // site/public 是 wrangler 的部署目录（构建产物），不是 Vite 的静态资源源目录。
  publicDir: false,
  plugins: [demoSourcesPlugin(), demoMetaPlugin(), docIndexPlugin(), react(), tailwindcss()],
  resolve: {
    alias: [
      { find: '@kynthos/ui', replacement: packageSrc },
      { find: '@', replacement: src },
    ],
  },
  build: {
    // wrangler.jsonc 的 assets.directory 指向 ./public，Vite 直接产出到那里。
    outDir: 'public',
    emptyOutDir: true,
    rollupOptions: {
      output: {
        // 手动分包：路由级懒加载之外，把长期不变的第三方依赖与文档数据分开缓存。
        // shiki 相关模块只在 highlight.ts 的动态 import 里出现，落到各自的懒加载
        // chunk，不会被这里的规则拉进首屏。
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (/[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/.test(id)) return 'vendor-react';
            if (/[\\/]node_modules[\\/]radix-ui[\\/]/.test(id) || /[\\/]node_modules[\\/]@radix-ui[\\/]/.test(id)) {
              return 'vendor-radix';
            }
            if (/[\\/]node_modules[\\/]lucide-react[\\/]/.test(id)) return 'vendor-icons';
            if (/[\\/]node_modules[\\/]shiki[\\/]|[\\/]node_modules[\\/]@shikijs[\\/]/.test(id)) return undefined;
            return 'vendor';
          }
          return undefined;
        },
      },
    },
  },
  server: { port: 5173 },
  preview: { port: 4173 },
  test: {
    environment: 'jsdom',
    globals: true,
    include: [
      'src/**/*.test.{ts,tsx}',
      '../packages/kynthos/src/**/*.test.{ts,tsx}',
      '../packages/cli/src/**/*.test.ts',
      '../scripts/**/*.test.ts',
    ],
    setupFiles: ['src/test/setup.ts'],
  },
});
