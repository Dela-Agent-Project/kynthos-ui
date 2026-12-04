import { CopyableCode } from '@/docs/code';
import { CodeSample } from '@/docs/CodeSample';
import { OnThisPage, OnThisPageMobile, type OnThisPageItem } from '@/docs/OnThisPage';
import { PACKAGE_NAME, PACKAGE_VERSION, NPM_URL } from '@/docs/links';
import { Page, PageTitle, Panel, Section } from '@/docs/ui';
import { Link } from '@/lib/router';

const TOC: OnThisPageItem[] = [
  { id: 'install', label: 'Install the package', level: 1 },
  { id: 'styles', label: 'Import the stylesheet', level: 1 },
  { id: 'theme', label: 'Theme and brand', level: 1 },
  { id: 'usage', label: 'Render your first component', level: 1 },
  { id: 'tokens', label: 'Token overview', level: 1 },
  { id: 'next', label: 'Next steps', level: 1 },
];

const STYLES_SNIPPET = `// main.tsx — once, before any component renders
import '@kynthos/ui/kynthos.css';`;

const THEME_SNIPPET = `<!doctype html>
<html lang="en" data-kynthos-theme="light" data-kynthos-brand="dela">
  <body>
    <div id="root"></div>
  </body>
</html>`;

const BRAND_SNIPPET = `/* Tokens are scoped, so a subtree can carry its own brand and theme. */
<section data-kynthos-brand="graphite" data-kynthos-theme="dark">
  <Button variant="primary">Graphite, dark</Button>
</section>`;

const USAGE_SNIPPET = `import { Button, Card } from '${PACKAGE_NAME}';

export function Example() {
  return (
    <Card>
      <Button variant="primary">Save changes</Button>
    </Card>
  );
}`;

export function InstallationPage() {
  return (
    <Page toc={<OnThisPage items={TOC} />}>
      <OnThisPageMobile items={TOC} />
      <PageTitle>Installation</PageTitle>
      <p className="k:mt-3 k:max-w-2xl k:text-base k:leading-relaxed k:text-ink-2">
        Kynthos ships as one package: React 19 components, the token layer, and the stylesheet that
        resolves them. Install it, import the stylesheet once, and set the theme attributes on your
        root element.
      </p>

      <Section title="Install the package" id="install">
        <p className="k:text-sm k:leading-relaxed k:text-ink-2">
          {PACKAGE_NAME} is published on{' '}
          <a
            href={NPM_URL}
            target="_blank"
            rel="noreferrer"
            className="k:text-accent-ink k:hover:underline"
          >
            npm
          </a>{' '}
          (current version {PACKAGE_VERSION}). React 19 and React DOM 19 are peer dependencies.
        </p>
        <div className="k:mt-4">
          <CopyableCode code={`npm install ${PACKAGE_NAME}`} label="install command" />
        </div>
        <div className="k:mt-3">
          <CodeSample code={`pnpm add ${PACKAGE_NAME}\nyarn add ${PACKAGE_NAME}`} lang="bash" label="shell" />
        </div>
      </Section>

      <Section title="Import the stylesheet" id="styles">
        <p className="k:text-sm k:leading-relaxed k:text-ink-2">
          The stylesheet carries the reset, the token declarations, the component styles, and the
          Tailwind utilities. Import it once in your application entry, before anything renders.
          Every utility class is prefixed with <code className="k:font-mono k:text-xs">k:</code>, so
          Kynthos never collides with your own Tailwind build.
        </p>
        <div className="k:mt-4">
          <CodeSample code={STYLES_SNIPPET} lang="tsx" label="main.tsx" />
        </div>
      </Section>

      <Section title="Theme and brand" id="theme">
        <p className="k:text-sm k:leading-relaxed k:text-ink-2">
          Colors are single <code className="k:font-mono k:text-xs">light-dark()</code> values, so a
          theme is one attribute. Put <code className="k:font-mono k:text-xs">data-kynthos-theme</code>{' '}
          (<code className="k:font-mono k:text-xs">light</code> or{' '}
          <code className="k:font-mono k:text-xs">dark</code>) and{' '}
          <code className="k:font-mono k:text-xs">data-kynthos-brand</code> on your root element.
        </p>
        <div className="k:mt-4">
          <CodeSample code={THEME_SNIPPET} lang="tsx" label="index.html" />
        </div>
        <p className="k:mt-4 k:text-sm k:leading-relaxed k:text-ink-2">
          The same attributes work on any subtree, so a preview or an embedded panel can carry its
          own brand without touching the rest of the page.
        </p>
        <div className="k:mt-4">
          <CodeSample code={BRAND_SNIPPET} lang="tsx" label="Scoped brand" />
        </div>
        <p className="k:mt-4 k:text-sm k:leading-relaxed k:text-ink-2">
          Seven brands ship with the package. See{' '}
          <Link to="/themes" className="k:text-accent-ink k:hover:underline">
            Brand themes
          </Link>{' '}
          for every brand side by side and a live token editor.
        </p>
      </Section>

      <Section title="Render your first component" id="usage">
        <p className="k:text-sm k:leading-relaxed k:text-ink-2">
          Import components from the package root, or from a subpath entry when you want to keep a
          page bundle small.
        </p>
        <div className="k:mt-4">
          <CodeSample code={USAGE_SNIPPET} lang="tsx" label="Example.tsx" />
        </div>
      </Section>

      <Section title="Token overview" id="tokens">
        <p className="k:text-sm k:leading-relaxed k:text-ink-2">
          Tokens are born only in <code className="k:font-mono k:text-xs">tokens.css</code>. Components
          consume roles such as surface, ink, line, accent, and the four status sets — never raw
          colors. Two pages cover the whole layer:
        </p>
        <div className="k:mt-4 k:grid k:gap-3 k:sm:grid-cols-2">
          <Panel>
            <h3 className="k:text-sm k:font-medium">Tokens</h3>
            <p className="k:mt-1.5 k:text-sm k:leading-relaxed k:text-ink-2">
              Every token role with a live contrast audit.
            </p>
            <Link
              to="/tokens"
              className="k:mt-2 k:inline-flex k:min-h-10 k:items-center k:text-sm k:text-accent-ink k:hover:underline"
            >
              Open Tokens
            </Link>
          </Panel>
          <Panel>
            <h3 className="k:text-sm k:font-medium">Foundations</h3>
            <p className="k:mt-1.5 k:text-sm k:leading-relaxed k:text-ink-2">
              Color, type, spacing, motion, and the token layer model.
            </p>
            <Link
              to="/foundations"
              className="k:mt-2 k:inline-flex k:min-h-10 k:items-center k:text-sm k:text-accent-ink k:hover:underline"
            >
              Open Foundations
            </Link>
          </Panel>
        </div>
      </Section>

      <Section title="Next steps" id="next">
        <ul className="k:grid k:gap-2 k:text-sm k:leading-relaxed k:text-ink-2">
          <li>
            <Link to="/components" className="k:text-accent-ink k:hover:underline">
              Browse every component
            </Link>{' '}
            — each page carries live examples, props, states, accessibility notes, and theming hooks.
          </li>
          <li>
            <Link to="/themes" className="k:text-accent-ink k:hover:underline">
              Compare the seven brands
            </Link>{' '}
            and edit tokens live.
          </li>
          <li>
            <Link to="/changelog" className="k:text-accent-ink k:hover:underline">
              Read the changelog
            </Link>{' '}
            for what shipped in each milestone.
          </li>
        </ul>
      </Section>
    </Page>
  );
}
