import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const root = fileURLToPath(new URL('.', import.meta.url));

// 每个组件一个 src/<Name>.ts 子路径入口；这里自动收集，W1 之后新增组件
// 只要按约定加 barrel 文件，不需要再改构建配置。
const componentEntries = Object.fromEntries(
  readdirSync(fileURLToPath(new URL('./src', import.meta.url)))
    .filter(
      (name) =>
        name.endsWith('.ts') &&
        !name.endsWith('.d.ts') &&
        name !== 'index.ts' &&
        name !== 'styles-entry.ts',
    )
    .map((name) => [name.slice(0, -3), `src/${name}`]),
);

export default defineConfig({
  root,
  // optimize: false —— @tailwindcss/vite 默认在 generate:build 里跑一遍 lightningcss：
  // 它会把开头的 @layer 顺序声明整条丢掉（层序退化成「按出现顺序」），还会把
  // light-dark() 降级成 --lightningcss-* 变量，产物切 color-scheme 时颜色不再翻转。
  // 两者都必须原样留在 dist/kynthos.css 里，所以关掉这一趟优化。
  plugins: [react(), tailwindcss({ optimize: false })],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    // 同理：Vite 8 的 cssMinify 默认走 lightningcss（esbuild 未安装，也不得新增依赖），
    // 压缩阶段同样会丢 @layer 顺序声明。产物 CSS 保持未压缩，换来层序与 light-dark() 可用。
    cssMinify: false,
    lib: {
      entry: {
        index: 'src/index.ts',
        ...componentEntries,
        styles: 'src/styles-entry.ts',
      },
      formats: ['es'],
      fileName: (_format, entryName) => `${entryName}.js`,
      cssFileName: 'kynthos',
    },
    rollupOptions: {
      // Keep React and runtime dependencies out of the bundle. The package
      // declares them, so consumers resolve one copy instead of two.
      external: [
        'react',
        'react-dom',
        'react/jsx-runtime',
        'class-variance-authority',
        'clsx',
        'lucide-react',
        'radix-ui',
        'tailwind-merge',
      ],
    },
  },
});
