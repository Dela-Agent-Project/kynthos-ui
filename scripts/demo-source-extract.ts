// 从 <Name>.demo.tsx 里按示例拆出可复制的源码片段。
//
// 文档站的代码视图要像 shadcn 那样「一个示例一段代码」，但我们的 demo 全部写在
// 同一个文件里、共享 import 与模块级辅助声明。这里用 oxc（Vite 自带 parseAst）
// 解析出顶层声明与 demos 数组，按引用闭包把某个示例真正用到的东西挑出来：
//   import（只留被引用的）+ 模块级辅助声明（接口、常量、hook）+ 示例组件本身。
// 不手写扫描器：JSX 文本里的引号与 // 会让朴素的括号匹配出错。
import { parseAst } from 'vite';

export type DemoSourceMap = Record<string, string>;

interface AstNode {
  type: string;
  start: number;
  end: number;
  [key: string]: unknown;
}

interface Declaration {
  node: AstNode;
  names: string[];
  text: string;
}

interface ImportEntry {
  node: AstNode;
  specifiers: AstNode[];
  text: string;
}

/** 按保留下来的 specifier 重写 import 语句；全部保留时直接用原文，省得动格式。 */
function renderImport(code: string, statement: AstNode, specifiers: AstNode[]): string {
  const attributes = statement.attributes ?? statement.assertions;
  if (Array.isArray(attributes) && attributes.length > 0) {
    return code.slice(statement.start, statement.end);
  }
  const source = isNode(statement.source) ? code.slice(statement.source.start, statement.source.end) : '';
  const kind = statement.importKind === 'type' ? 'type ' : '';
  const head: string[] = [];
  const named: string[] = [];
  for (const specifier of specifiers) {
    if (specifier.type === 'ImportSpecifier') {
      named.push(code.slice(specifier.start, specifier.end));
      continue;
    }
    if (specifier.type === 'ImportNamespaceSpecifier') {
      const local = identifierName(specifier.local);
      if (local != null) head.push(`* as ${local}`);
      continue;
    }
    head.push(code.slice(specifier.start, specifier.end));
  }
  if (named.length > 0) head.push(`{ ${named.join(', ')} }`);
  return `import ${kind}${head.join(', ')} from ${source};`;
}

function isNode(value: unknown): value is AstNode {
  return typeof value === 'object' && value !== null && typeof (value as AstNode).type === 'string';
}

function identifierName(value: unknown): string | null {
  if (!isNode(value) || value.type !== 'Identifier') return null;
  return typeof value.name === 'string' ? value.name : null;
}

/** 一个顶层声明对外暴露的名字；解构、默认导出等拿不到名字的返回空数组。 */
function declarationNames(node: AstNode): string[] {
  switch (node.type) {
    case 'FunctionDeclaration':
    case 'ClassDeclaration':
    case 'TSInterfaceDeclaration':
    case 'TSTypeAliasDeclaration': {
      const name = identifierName(node.id);
      return name == null ? [] : [name];
    }
    case 'VariableDeclaration': {
      const declarations = Array.isArray(node.declarations) ? (node.declarations as AstNode[]) : [];
      return declarations
        .map((declaration) => identifierName(declaration.id))
        .filter((name): name is string => name != null);
    }
    default:
      return [];
  }
}

function unwrapExport(statement: AstNode): AstNode | null {
  if (statement.type === 'ExportNamedDeclaration' || statement.type === 'ExportDefaultDeclaration') {
    return isNode(statement.declaration) ? statement.declaration : null;
  }
  return statement;
}

function stringValue(node: unknown): string | null {
  if (!isNode(node) || node.type !== 'Literal') return null;
  return typeof node.value === 'string' ? node.value : null;
}

/**
 * 读出 demos 数组的 id → 组件名映射。
 * 两种写法都要认：`export const demos = […]` 与 `const demos: DemoEntry[] = […]` + `export { demos }`。
 */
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

function readDemoEntries(body: AstNode[], file: string): Array<{ id: string; render: string }> {
  const declaration = findDemosDeclaration(body);
  if (declaration == null) {
    throw new Error(`${file}: 找不到 const demos`);
  }
  const declarator = (declaration.declarations as AstNode[])[0];
  const init = declarator != null && isNode(declarator.init) ? declarator.init : null;
  if (init == null || init.type !== 'ArrayExpression' || !Array.isArray(init.elements)) {
    throw new Error(`${file}: demos 不是数组字面量`);
  }
  const seen = new Set<string>();
  return (init.elements as unknown[]).map((element, index) => {
    if (!isNode(element) || element.type !== 'ObjectExpression') {
      throw new Error(`${file}: demos[${index}] 不是对象字面量`);
    }
    const properties = Array.isArray(element.properties) ? (element.properties as AstNode[]) : [];
    const read = (key: string): unknown => {
      const property = properties.find((candidate) => {
        const propertyKey = candidate.key;
        return identifierName(propertyKey) === key || stringValue(propertyKey) === key;
      });
      return property?.value;
    };
    const id = stringValue(read('id'));
    const render = identifierName(read('render'));
    if (id == null || render == null) {
      throw new Error(`${file}: demos[${index}] 缺少字符串 id 或标识符 render`);
    }
    // id 同时是 DOM id、data-demo 选择器与源码片段的键：必须 kebab-case 且文件内唯一。
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) {
      throw new Error(`${file}: demos[${index}] 的 id "${id}" 不是 kebab-case`);
    }
    if (seen.has(id)) {
      throw new Error(`${file}: demos[${index}] 的 id "${id}" 与前面的条目重复`);
    }
    seen.add(id);
    return { id, render };
  });
}

function references(text: string, name: string): boolean {
  return new RegExp(`(?<![\\w$.])${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w$])`).test(text);
}

/**
 * 返回 demoId → 源码片段。片段只保留该示例真正引用的 import 与模块级声明，
 * 顺序保持原文件顺序，复制出去即可直接使用。
 */
export function extractDemoSources(code: string, file: string): DemoSourceMap {
  const ast = parseAst(code, { lang: 'tsx' }) as unknown as { body: AstNode[] };
  const body = ast.body;
  const entries = readDemoEntries(body, file);
  const demosDeclaration = findDemosDeclaration(body);

  const imports: ImportEntry[] = [];
  const declarations: Declaration[] = [];
  for (const statement of body) {
    if (statement.type === 'ImportDeclaration') {
      const specifiers = Array.isArray(statement.specifiers) ? (statement.specifiers as AstNode[]) : [];
      imports.push({ node: statement, specifiers, text: code.slice(statement.start, statement.end) });
      continue;
    }
    const declaration = unwrapExport(statement);
    if (declaration == null || declaration === demosDeclaration) continue;
    const names = declarationNames(declaration);
    if (names.length === 0) continue;
    declarations.push({ node: declaration, names, text: code.slice(declaration.start, declaration.end) });
  }

  const byName = new Map<string, Declaration>();
  for (const declaration of declarations) {
    for (const name of declaration.names) byName.set(name, declaration);
  }

  const sources: DemoSourceMap = {};
  for (const entry of entries) {
    const root = byName.get(entry.render);
    if (root == null) {
      throw new Error(`${file}: demo "${entry.id}" 的 render "${entry.render}" 不是顶层声明`);
    }

    // 引用闭包：示例组件 → 它提到的模块级声明 → 那些声明提到的声明。
    const included = new Set<Declaration>([root]);
    let grew = true;
    while (grew) {
      grew = false;
      const text = [...included].map((declaration) => declaration.text).join('\n');
      for (const declaration of declarations) {
        if (included.has(declaration)) continue;
        if (declaration.names.some((name) => references(text, name))) {
          included.add(declaration);
          grew = true;
        }
      }
    }

    const bodyText = [...included].map((declaration) => declaration.text).join('\n');
    const importBlock = imports
      .map((entryImport) => {
        // 副作用 import（`import './x.css'`）没有 specifier，整条保留。
        if (entryImport.specifiers.length === 0) return entryImport.text;
        const kept = entryImport.specifiers.filter((specifier) => {
          const local = identifierName(specifier.local);
          return local != null && references(bodyText, local);
        });
        if (kept.length === 0) return null;
        if (kept.length === entryImport.specifiers.length) return entryImport.text;
        return renderImport(code, entryImport.node, kept);
      })
      .filter((text): text is string => text != null)
      .join('\n');
    const declarationBlock = declarations
      .filter((declaration) => included.has(declaration))
      .map((declaration) => declaration.text)
      .join('\n\n');
    sources[entry.id] = [importBlock, declarationBlock].filter((part) => part.length > 0).join('\n\n');
  }

  return sources;
}

/** 片段里引入了却没被用到的本地名；门禁用它挡住「带着一串无关 import」的片段。 */
export function unusedImportLocals(source: string): string[] {
  const ast = parseAst(source, { lang: 'tsx' }) as unknown as { body: AstNode[] };
  const importNodes = ast.body
    .filter((statement) => statement.type === 'ImportDeclaration')
    .sort((left, right) => left.start - right.start);
  if (importNodes.length === 0) return [];

  let rest = '';
  let cursor = 0;
  for (const node of importNodes) {
    rest += source.slice(cursor, node.start);
    cursor = node.end;
  }
  rest += source.slice(cursor);

  const unused: string[] = [];
  for (const node of importNodes) {
    const specifiers = Array.isArray(node.specifiers) ? (node.specifiers as AstNode[]) : [];
    for (const specifier of specifiers) {
      const local = identifierName(specifier.local);
      if (local != null && !references(rest, local)) unused.push(local);
    }
  }
  return unused;
}
