import { Component, FileText, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Button, CommandPalette, Kbd, type CommandPaletteItem } from '@kynthos/ui';
import { cn } from '@/lib/cn';
import { componentDocMetas, getComponentDemoMeta } from '@/docs/registry';
import { splitSegments } from '@/docs/props-rows';
import { CATEGORY_LABELS } from '@/docs/types';
import { navigate } from '@/lib/router';

const PAGE_ENTRIES = [
  {
    path: '/',
    label: 'Home',
    description: 'Live component previews and the install command.',
  },
  {
    path: '/installation',
    label: 'Installation',
    description: 'npm install, kynthos.css, theme and brand setup, token overview.',
  },
  {
    path: '/components',
    label: 'Components',
    description: 'The full component gallery with search and category filters.',
  },
  {
    path: '/foundations',
    label: 'Foundations',
    description: 'Color, type, spacing, motion, and the token layer model.',
  },
  {
    path: '/tokens',
    label: 'Tokens',
    description: 'Every token role with live contrast measurements.',
  },
  {
    path: '/themes',
    label: 'Themes',
    description: 'Seven brand themes, light and dark, plus the live token editor.',
  },
  {
    path: '/changelog',
    label: 'Changelog',
    description: 'Release notes for the documentation site.',
  },
] as const;

/** 全站搜索索引：组件来自 registry（新增组件自动出现），页面是固定文档栏目。 */
function useSearchItems(): CommandPaletteItem[] {
  return useMemo(() => {
    const pages: CommandPaletteItem[] = PAGE_ENTRIES.map((page) => ({
      id: `page:${page.path}`,
      label: page.label,
      description: page.description,
      group: 'Pages',
      icon: <FileText className="k:size-4" />,
      keywords: ['docs', 'documentation', 'page'],
      onSelect: () => navigate(page.path),
    }));

    const components: CommandPaletteItem[] = componentDocMetas.map((doc) => ({
      id: `component:${doc.slug}`,
      label: doc.title,
      description: `${CATEGORY_LABELS[doc.category]} · ${doc.summary}`,
      group: 'Components',
      icon: <Component className="k:size-4" />,
      // prop 名与示例标题只进 keywords：它们命中时得分 50，仍高于描述命中（20），
      // 又不会给命令面板凭空多出几百条条目。
      keywords: [
        doc.name,
        doc.slug,
        doc.category,
        ...doc.propNames.flatMap((name) => splitSegments(name)),
        ...getComponentDemoMeta(doc.slug).map((demo) => demo.title),
      ],
      onSelect: () => navigate(`/components/${doc.slug}`),
    }));

    return [...pages, ...components];
  }, []);
}

interface GlobalSearchProps {
  /** 关闭后是否清空查询；默认由 CommandPalette 处理。 */
  className?: string;
}

/**
 * 顶部搜索入口：按钮 + Ctrl/Cmd+K。
 * 搜索索引只包含文档站能到达的页面与组件；Enter 跳转，Esc 关闭。
 */
function GlobalSearch({ className }: GlobalSearchProps) {
  const [open, setOpen] = useState(false);
  const items = useSearchItems();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((current) => !current);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        data-slot="global-search-trigger"
        // 手机端图标按钮至少 44×44；桌面恢复 sm 档的 28px 高度，保持页头紧凑。
        className={cn(className, 'k:min-h-11 k:min-w-11 k:sm:min-h-0 k:sm:min-w-0')}
      >
        <Search className="k:size-3.5 k:shrink-0" aria-hidden="true" />
        {/* 可见文字本身就是可访问名：桌面端读作 “Search Ctrl K”，
            移动端只保留 sr-only 的 “Search”，避免与 aria-label 产生
            WCAG 2.5.3 的可见文字不一致。 */}
        <span className="k:sr-only k:text-xs k:text-ink-3 k:sm:not-sr-only">Search</span>
        <span className="k:ml-auto k:hidden k:md:inline-flex">
          <Kbd size="sm">Ctrl K</Kbd>
        </span>
      </Button>
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        items={items}
        label="Search documentation"
        placeholder="Search components and pages…"
        emptyText="No matching components or pages"
      />
    </>
  );
}

export { GlobalSearch };
