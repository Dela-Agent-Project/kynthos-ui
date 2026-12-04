// 把 `*.demo.tsx?demo-sources` 变成一个按需加载的虚拟模块：导出 demoId → 源码片段。
// 片段在构建期用 AST 拆好（scripts/demo-source-extract.ts），浏览器不背解析器，
// 也不用把 334 段源码塞进首屏包——只有用户点开某个示例的 Code 时才加载这个文件。
//
// 必须换成虚拟 id：rolldown 在 load 之前就把 `?demo-sources` 查询丢掉，
// 直接挂在真实文件上的 load 钩子根本不会触发，产物里会被塞进原始 demo 模块。
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { Plugin } from 'vite';
import { extractDemoSources } from './demo-source-extract.ts';

const QUERY = '?demo-sources';
const VIRTUAL_PREFIX = '\0kynthos-demo-sources:';

export function demoSourcesPlugin(): Plugin {
  let root = process.cwd();

  return {
    name: 'kynthos:demo-sources',
    enforce: 'pre',
    configResolved(config) {
      root = config.root;
    },
    resolveId(source, importer) {
      const index = source.indexOf(QUERY);
      if (index === -1) return null;
      const file = source.slice(0, index);
      const base = importer ? path.dirname(importer) : root;
      // glob 在 dev 下给出 `/src/...`（相对 root），在 build 下给出相对 importer 的路径。
      const absolute =
        path.isAbsolute(file) && existsSync(file)
          ? file
          : path.resolve(file.startsWith('/') ? root : base, file.replace(/^\//, ''));
      return VIRTUAL_PREFIX + absolute;
    },
    async load(id) {
      if (!id.startsWith(VIRTUAL_PREFIX)) return null;
      const file = id.slice(VIRTUAL_PREFIX.length);
      const code = await readFile(file, 'utf8');
      const sources = extractDemoSources(code, file);
      return `export default ${JSON.stringify(sources)};`;
    },
  };
}
