import { ArrowLeft } from 'lucide-react';
import { Page, PageTitle } from '@/docs/ui';
import { Link } from '@/lib/router';
import { GlobalSearch } from '@/search/GlobalSearch';

export function NotFoundPage() {
  return (
    <Page>
      <PageTitle>This page does not exist</PageTitle>
      <p className="k:mt-3 k:max-w-2xl k:text-base k:leading-relaxed k:text-ink-2">
        The address may be outdated, or a component was renamed. Search the documentation for what
        you need, or start from the component gallery.
      </p>
      <div className="k:mt-6 k:flex k:flex-wrap k:items-center k:gap-3">
        <GlobalSearch />
        <Link
          to="/components"
          className="k:inline-flex k:min-h-11 k:items-center k:gap-1.5 k:text-sm k:text-accent-ink k:hover:underline"
        >
          Browse components
        </Link>
        <Link
          to="/"
          className="k:inline-flex k:min-h-11 k:items-center k:gap-1.5 k:text-sm k:text-accent-ink k:hover:underline"
        >
          <ArrowLeft className="k:size-3.5" aria-hidden="true" />
          Back home
        </Link>
      </div>
    </Page>
  );
}
