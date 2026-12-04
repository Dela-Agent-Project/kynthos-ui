# Kynthos

Dela 的设计系统：设计 token、React 组件库与文档站。线上地址 [ui.changyo.me](https://ui.changyo.me)。

起点是 Dela 主程序里已经运行两年的 `src/ui`，参照 [astryx](https://github.com/facebook/astryx) 的架构补齐 token 分层、组件 API、状态覆盖与无障碍标准。**不回迁 Dela 主程序**——回迁由用户后续安排，本项目交付的是一套自包含、文档齐全、随时可以搬走的系统。

## 仓库结构

```
Dela_UI/
├── GOAL.md                 计划书：为什么做、阶段、验收标准（本地文档，未入库）
├── AGENTS.md               施工规范：技术栈、目录边界、token 与组件规则（本地文档，未入库）
├── progress.md             进度账本：状态面板 + 倒序流水（本地文档，未入库）
├── astryx/                 参考源码（只读，不进仓库）
├── research/               研读笔记与视觉检查截图（不进仓库）
├── scripts/                lint-styles.ts、check-parity.ts、visual-check.ts
├── packages/kynthos/       可发布包 @kynthos/ui
│   ├── src/tokens/         tokens.css —— token 唯一事实源（--kynthos-*）
│   ├── src/foundations/    reset / base / Tailwind 桥接
│   ├── src/components/     组件实现与测试（每组件一目录）
│   ├── src/<Name>.ts       子路径入口（@kynthos/ui/<Name>）
│   └── src/kynthos.css     库样式入口（级联层 + k: 前缀）
├── site/                   文档站工程（唯一构建目标）
│   ├── src/components/     组件文档与 demo（.doc.ts / .demo.tsx）
│   ├── src/docs/           文档数据契约、注册表、展示片段
│   ├── src/pages/          首页、组件画廊、基础、Token、主题、更新
│   ├── public/             构建产物（wrangler 部署目录）
│   └── wrangler.jsonc      Cloudflare Workers 配置
└── vite.config.ts          Vite + React 19 + Tailwind 4 + vitest
```

## 常用命令

```bash
npm install
npm run dev          # 本地开发（http://localhost:5173）
npm run build        # tsc --noEmit + vite build，产物写 site/public
npm run check        # typecheck + parity + docs-coverage + contrast + lint + vitest + package + SSR + axe
npm run check:a11y -- --theme dark   # 单跑无障碍门禁（默认 light，111 页）
npm run check:docs-coverage          # 单跑组件导出/文档/demo/测试覆盖
npm run build:package # 构建 @kynthos/ui（dist/*.js、*.d.ts、kynthos.css）
npm run visual-check -- --batch <名字> --routes /,/components   # Playwright 截图与对比度抽查
npm run deploy       # build + wrangler deploy（ui.changyo.me）
```

## Token 机制

- 唯一事实源：`packages/kynthos/src/tokens/tokens.css`；所有 token 名带 `--kynthos-` 前缀，组件缺 token 时报主控，不自行造。
- 每个颜色一个 `light-dark(亮, 暗)`；明暗切换只改 `data-kynthos-theme` 与 `color-scheme`。
- 状态色五件套：强填充、弱填充、页面文字 `-ink`、填充上的内容 `--kynthos-on-*`。
- 品牌是数据：`data-kynthos-brand="dela | delight | graphite"` 换一组 token 值，组件代码不变。
- 同一份 token 声明也落在 `[data-kynthos-theme]` / `[data-kynthos-brand]` 上，供局部并排预览。
- 库样式全部在 `@layer kynthos.*`；Tailwind 工具类统一 `k:` 前缀。消费者未分层的 CSS 优先于库样式，接缝与例外见 [packages/kynthos/README.md](./packages/kynthos/README.md)。

## 组件写法

组件实现与测试在 `packages/kynthos/src/components/<Name>/`，文档与 demo 在 `site/src/components/<Name>/`；文档站只从 `@kynthos/ui` 公共入口导入。根元素带 `data-slot` 与稳定类名 `kynthos-<kebab>`，视觉 props 反射为 `data-*`；变体用 `cva`，样式只消费 token。细节与验收口径见 AGENTS.md（本地文档，未入库）。

## 许可

本仓库以 Apache-2.0 发布，见 [LICENSE](./LICENSE)，Copyright 2026 ChangYo。商业使用无需额外授权；Apache-2.0 第 6 条不授予商标许可，`Kynthos` 名称与标识不随代码授权。

组件思路参考 astryx（Meta，MIT），本仓库未复制其成片代码；日后若复制具体片段，会在文件头注明 `Adapted from meta/astryx <路径> (MIT)`。
