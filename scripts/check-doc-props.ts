// 文档 props 对账门禁：doc.ts 里写的每个 prop 名，必须在「组件源码 + React/Radix 类型」
// 里真实出现过。抓的是改名、删除、拼错之后文档没跟上的情况。
// 同一份门禁也对账 theming 钩子（必须在样式里存在）与 related 链接（必须能解析到
// 公开组件，否则组件页的 Related 会渲染成不可点的死链）。
// TypeScript 7（原生版）不再提供 JS compiler API，所以这里用 oxc 做语法级索引：
// 收集 interface / type 字面量 / 对象解构与对象字面量里的键名，再与文档比对。
// 用法：node scripts/check-doc-props.ts
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseAst } from 'vite';

const root = resolve(import.meta.dirname, '..');
const pkgDir = join(root, 'packages', 'kynthos');
const pkgSrc = join(pkgDir, 'src');
const siteComponents = join(root, 'site', 'src', 'components');

interface AstNode {
  type: string;
  [key: string]: unknown;
}

function isNode(value: unknown): value is AstNode {
  return typeof value === 'object' && value !== null && typeof (value as AstNode).type === 'string';
}

const KEYED_TYPES = new Set(['TSPropertySignature', 'TSMethodSignature', 'Property']);

/** 声明名也算「存在」：文档会在 props 表里写导出的 hook / 格式化助手（如 formatRange）。 */
const DECLARATION_TYPES = new Set([
  'FunctionDeclaration',
  'ClassDeclaration',
  'VariableDeclarator',
  'TSInterfaceDeclaration',
  'TSTypeAliasDeclaration',
  'TSEnumDeclaration',
]);

function keyName(node: AstNode): string | null {
  const key = node.key;
  if (!isNode(key)) return null;
  if (key.type === 'Identifier' && typeof key.name === 'string') return key.name;
  if (key.type === 'Literal' && typeof key.value === 'string') return key.value;
  return null;
}

/** 语法级索引：一份源码里出现过的所有属性键名与声明名。 */
function keysOf(code: string, lang: 'ts' | 'tsx'): Set<string> {
  const ast = parseAst(code, { lang }) as unknown as { body?: AstNode[] };
  const out = new Set<string>();
  const visit = (node: unknown): void => {
    if (!isNode(node)) return;
    if (KEYED_TYPES.has(node.type)) {
      const name = keyName(node);
      if (name != null) out.add(name);
    }
    if (DECLARATION_TYPES.has(node.type)) {
      const id = node.id;
      if (isNode(id) && id.type === 'Identifier' && typeof id.name === 'string') out.add(id.name);
    }
    for (const value of Object.values(node)) {
      if (Array.isArray(value)) {
        for (const item of value) visit(item);
      } else if (isNode(value)) {
        visit(value);
      }
    }
  };
  for (const statement of ast.body ?? []) visit(statement);
  return out;
}

function sourceFiles(dir: string, include: (file: string) => boolean): string[] {
  if (!existsSync(dir)) return [];
  const files: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      files.push(...sourceFiles(full, include));
      continue;
    }
    if (include(full)) files.push(full);
  }
  return files;
}

const isTypeScript = (file: string): boolean => /\.tsx?$/.test(file);
const isComponentSource = (file: string): boolean =>
  /\.tsx?$/.test(file) && !/\.(test|demo|doc)\.tsx?$/.test(file);

function merge(target: Set<string>, source: Set<string>): void {
  for (const key of source) target.add(key);
}

function indexFiles(files: string[]): Set<string> {
  const keys = new Set<string>();
  for (const file of files) {
    merge(keys, keysOf(readFileSync(file, 'utf8'), file.endsWith('.tsx') ? 'tsx' : 'ts'));
  }
  return keys;
}

interface PackageManifest {
  exports?: Record<string, unknown>;
}

const manifest = JSON.parse(readFileSync(join(pkgDir, 'package.json'), 'utf8')) as PackageManifest;
const componentNames = Object.keys(manifest.exports ?? {})
  .filter((key) => /^\.\/[A-Z][A-Za-z0-9]*$/.test(key))
  .map((key) => key.slice(2))
  .sort();

const packageKeys = indexFiles(sourceFiles(pkgSrc, isComponentSource));
const reactKeys = indexFiles(sourceFiles(join(root, 'node_modules', '@types', 'react'), isTypeScript));
const radixKeys = indexFiles([
  ...sourceFiles(join(root, 'node_modules', 'radix-ui'), isTypeScript),
  ...sourceFiles(join(root, 'node_modules', '@radix-ui'), isTypeScript),
]);
const inheritedKeys = new Set<string>([...reactKeys, ...radixKeys]);
const knownKeys = new Set<string>([...packageKeys, ...inheritedKeys]);

/**
 * doc.ts 的 name 往往把一组 prop 写在一起（"width / height"、"Tab: value / label"、
 * "options.leading"、"items[].onClick"），所以要先拆成单个标识符再比对。
 * 组件名前缀（Tab:）、调用签名（createSwipe(options)）、下标（items[]）、
 * 路径前缀（options.）与 data-* 都不算 prop 名。
 */
const IGNORED_TOKENS = new Set([
  'rest',
  'props',
  'options',
  'items',
  'args',
  'params',
  'self',
  // 文档里描述「原生属性」这类整组 prop 的散文词，不是 prop 名。
  'and',
  'or',
  'native',
  'other',
  'others',
  'all',
  'div',
  'span',
  'button',
  'input',
  'composition',
  'html',
  'element',
  'elements',
  'attributes',
  'aria',
]);

function propTokens(raw: string): string[] {
  const colon = raw.indexOf(':');
  let text = colon >= 0 ? raw.slice(colon + 1) : raw;
  text = text.replaceAll('[]', ' ');
  text = text.replace(/[A-Za-z_$][\w$]*\s*\([^)]*\)/g, ' ');
  text = text.replace(/[A-Za-z_$][\w$]*\s*\.\s*/g, ' ');
  const tokens = text.match(/[A-Za-z_$][A-Za-z0-9_$-]*/g) ?? [];
  return tokens.filter(
    (token) =>
      !IGNORED_TOKENS.has(token) &&
      !token.startsWith('data-') &&
      !/^[A-Z]/.test(token) &&
      !token.endsWith('-'),
  );
}

interface DocProp {
  name: string;
  type: string;
  description: string;
}

/** doc.ts 里 props 数组的 name / type / description。 */
function documentedProps(name: string): DocProp[] | undefined {
  const file = join(siteComponents, name, `${name}.doc.ts`);
  if (!existsSync(file)) return undefined;
  const code = readFileSync(file, 'utf8');
  const ast = parseAst(code, { lang: 'ts' }) as unknown as { body?: AstNode[] };
  const entries: DocProp[] = [];
  const literalOf = (node: AstNode, key: string): string => {
    const properties = node.properties;
    if (!Array.isArray(properties)) return '';
    for (const property of properties) {
      if (!isNode(property) || property.type !== 'Property' || keyName(property) !== key) continue;
      const value = property.value;
      if (isNode(value) && value.type === 'Literal' && typeof value.value === 'string') return value.value;
    }
    return '';
  };
  const visit = (node: unknown): void => {
    if (!isNode(node)) return;
    if (node.type === 'Property' && keyName(node) === 'props' && isNode(node.value) && node.value.type === 'ArrayExpression') {
      const elements = node.value.elements;
      if (Array.isArray(elements)) {
        for (const element of elements) {
          if (!isNode(element) || element.type !== 'ObjectExpression') continue;
          const propName = literalOf(element, 'name');
          if (propName === '') continue;
          entries.push({
            name: propName,
            type: literalOf(element, 'type'),
            description: literalOf(element, 'description'),
          });
        }
      }
    }
    for (const value of Object.values(node)) {
      if (Array.isArray(value)) {
        for (const item of value) visit(item);
      } else if (isNode(value)) {
        visit(value);
      }
    }
  };
  for (const statement of ast.body ?? []) visit(statement);
  return entries;
}

/** doc.ts 顶层对象的字符串字段（slug / name 等）；靠 slug 键认出文档对象。 */
function docTopLevelStrings(name: string): Record<string, string> {
  const file = join(siteComponents, name, `${name}.doc.ts`);
  if (!existsSync(file)) return {};
  const ast = parseAst(readFileSync(file, 'utf8'), { lang: 'ts' }) as unknown as { body?: AstNode[] };
  const out: Record<string, string> = {};
  const visit = (node: unknown): void => {
    if (!isNode(node)) return;
    if (node.type === 'ObjectExpression') {
      const properties = node.properties;
      if (
        Array.isArray(properties) &&
        properties.some((property) => isNode(property) && keyName(property) === 'slug')
      ) {
        for (const property of properties) {
          if (!isNode(property) || property.type !== 'Property') continue;
          const key = keyName(property);
          const value = property.value;
          if (key != null && isNode(value) && value.type === 'Literal' && typeof value.value === 'string') {
            out[key] = value.value;
          }
        }
      }
    }
    for (const value of Object.values(node)) {
      if (Array.isArray(value)) {
        for (const item of value) visit(item);
      } else if (isNode(value)) {
        visit(value);
      }
    }
  };
  for (const statement of ast.body ?? []) visit(statement);
  return out;
}

/** doc.ts 里 related 数组的每一项（slug 或导出名）。 */
function documentedRelated(name: string): string[] {
  const file = join(siteComponents, name, `${name}.doc.ts`);
  if (!existsSync(file)) return [];
  const ast = parseAst(readFileSync(file, 'utf8'), { lang: 'ts' }) as unknown as { body?: AstNode[] };
  const values: string[] = [];
  const visit = (node: unknown): void => {
    if (!isNode(node)) return;
    if (
      node.type === 'Property' &&
      keyName(node) === 'related' &&
      isNode(node.value) &&
      node.value.type === 'ArrayExpression'
    ) {
      const elements = node.value.elements;
      if (Array.isArray(elements)) {
        for (const element of elements) {
          if (isNode(element) && element.type === 'Literal' && typeof element.value === 'string') {
            values.push(element.value);
          }
        }
      }
    }
    for (const value of Object.values(node)) {
      if (Array.isArray(value)) {
        for (const item of value) visit(item);
      } else if (isNode(value)) {
        visit(value);
      }
    }
  };
  for (const statement of ast.body ?? []) visit(statement);
  return values;
}

/** doc.ts 里 theming 数组的 hook 字段（稳定类名与 data-* 钩子）。 */
function documentedTheming(name: string): string[] {
  const file = join(siteComponents, name, `${name}.doc.ts`);
  if (!existsSync(file)) return [];
  const code = readFileSync(file, 'utf8');
  const ast = parseAst(code, { lang: 'ts' }) as unknown as { body?: AstNode[] };
  const hooks: string[] = [];
  const visit = (node: unknown): void => {
    if (!isNode(node)) return;
    if (node.type === 'Property' && keyName(node) === 'theming' && isNode(node.value) && node.value.type === 'ArrayExpression') {
      const elements = node.value.elements;
      if (Array.isArray(elements)) {
        for (const element of elements) {
          if (!isNode(element) || element.type !== 'ObjectExpression') continue;
          const properties = element.properties;
          if (!Array.isArray(properties)) continue;
          for (const property of properties) {
            if (!isNode(property) || property.type !== 'Property' || keyName(property) !== 'hook') continue;
            const value = property.value;
            if (isNode(value) && value.type === 'Literal' && typeof value.value === 'string') hooks.push(value.value);
          }
        }
      }
    }
    for (const value of Object.values(node)) {
      if (Array.isArray(value)) {
        for (const item of value) visit(item);
      } else if (isNode(value)) {
        visit(value);
      }
    }
  };
  for (const statement of ast.body ?? []) visit(statement);
  return hooks;
}

/** hook 字符串里的稳定类名与 data-* 属性名。 */
function hookSelectors(hook: string): string[] {
  const classes = [...hook.matchAll(/\.([A-Za-z0-9_-]+)/g)].map((match) => match[1] ?? '');
  const attributes = [...hook.matchAll(/\b(data-[a-z0-9-]+)/g)].map((match) => match[1] ?? '');
  return [...classes, ...attributes].filter((selector) => selector !== '');
}

const packageText = sourceFiles(pkgSrc, (file) => /\.(tsx?|css)$/.test(file) && !/\.test\.tsx?$/.test(file))
  .map((file) => readFileSync(file, 'utf8'))
  .join('\n');

const failures: string[] = [];
const warnings: string[] = [];
let documentedTotal = 0;
let hookTotal = 0;
let relatedTotal = 0;

// related 里混用 slug 与导出名；两种写法都要能解析到公开组件，否则 Related 会渲染成死链。
const knownSlugs = new Set(
  componentNames.map((name) => docTopLevelStrings(name).slug).filter((slug) => slug != null),
);
const knownNames = new Set(componentNames);

for (const name of componentNames) {
  const documented = documentedProps(name);
  if (documented == null) {
    failures.push(`${name}：缺少 site/src/components/${name}/${name}.doc.ts`);
    continue;
  }
  const componentFiles = sourceFiles(join(pkgSrc, 'components', name), isComponentSource);
  const ownKeys = indexFiles(componentFiles);
  const foreign: string[] = [];
  for (const entry of documented) {
    documentedTotal += 1;
    // 文档明确写「v1 不支持」的 prop 是在告诉读者别用，不参与对账。
    if (/not supported|不支持/i.test(`${entry.type} ${entry.description}`)) continue;
    for (const prop of propTokens(entry.name)) {
      if (!knownKeys.has(prop)) {
        failures.push(`${name}：文档写了整个代码库都不存在的 prop "${prop}"（来自 "${entry.name}"）`);
        continue;
      }
      if (!ownKeys.has(prop) && !inheritedKeys.has(prop)) foreign.push(prop);
    }
  }
  if (foreign.length > 0) {
    warnings.push(`${name}：文档写了、组件目录里没有同名 prop（可能来自别处）→ ${foreign.join(', ')}`);
  }
  for (const hook of documentedTheming(name)) {
    for (const selector of hookSelectors(hook)) {
      hookTotal += 1;
      if (!packageText.includes(selector)) {
        failures.push(`${name}：文档写的主题钩子 "${selector}" 在代码里不存在（来自 "${hook}"）`);
      }
    }
  }
  for (const value of documentedRelated(name)) {
    relatedTotal += 1;
    if (!knownSlugs.has(value) && !knownNames.has(value)) {
      failures.push(`${name}：related 里的 "${value}" 不是任何公开组件的 slug 或导出名（Related 会渲染成死链）`);
    }
  }
}

for (const warning of warnings) console.warn(`  ! ${warning}`);
if (failures.length > 0) {
  console.error(
    `check-doc-props 失败：${failures.length} 个问题（${componentNames.length} 个公开组件，${documentedTotal} 条文档 prop，${hookTotal} 个主题钩子，${relatedTotal} 条 related）`,
  );
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}
console.log(
  `check-doc-props 通过：${componentNames.length} 个公开组件的 ${documentedTotal} 条文档 prop、${hookTotal} 个主题钩子与 ${relatedTotal} 条 related 链接全部能在代码里找到（${warnings.length} 条待人工确认）。`,
);
