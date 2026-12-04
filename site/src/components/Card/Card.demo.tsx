import { useState } from 'react';
import type { DemoEntry } from '@/docs/types';
import { Card } from '@kynthos/ui';

function InteractionDemo() {
  const [selected, setSelected] = useState('balanced');
  const options = [
    { id: 'fast', title: 'Fast', detail: 'Short answers, minimal context.' },
    { id: 'balanced', title: 'Balanced', detail: 'The default for everyday study.' },
    { id: 'deep', title: 'Deep', detail: 'Long explanations with sources.' },
  ];
  return (
    <div className="k:grid k:gap-3 k:sm:grid-cols-3">
      {options.map((option) => (
        <Card
          isInteractive
          isSelected={selected === option.id}
          key={option.id}
          label={`Choose the ${option.title} preset`}
          onClick={() => setSelected(option.id)}
          padding={4}
          variant="surface"
        >
          <h3 className="k:text-sm k:font-medium k:text-ink">{option.title}</h3>
          <p className="k:mt-1 k:text-xs k:leading-relaxed k:text-ink-2">{option.detail}</p>
        </Card>
      ))}
    </div>
  );
}

function DepthDemo() {
  return (
    <div className="k:grid k:gap-3 k:sm:grid-cols-3">
      <Card elevation="low" padding={4} variant="surface">
        <p className="k:text-sm k:font-medium k:text-ink">Low</p>
        <p className="k:text-xs k:text-ink-3">shadow-btn</p>
      </Card>
      <Card elevation="med" padding={4} variant="surface">
        <p className="k:text-sm k:font-medium k:text-ink">Medium</p>
        <p className="k:text-xs k:text-ink-3">shadow-card</p>
      </Card>
      <Card elevation="high" padding={4} variant="surface">
        <p className="k:text-sm k:font-medium k:text-ink">High</p>
        <p className="k:text-xs k:text-ink-3">shadow-raised</p>
      </Card>
    </div>
  );
}

function LinkCardDemo() {
  return (
    <div className="k:grid k:gap-3 k:sm:grid-cols-2">
      <Card
        href="#card-link-target"
        isInteractive
        label="Open the operating systems course"
        padding={4}
        variant="surface"
      >
        <h3 className="k:text-sm k:font-medium k:text-ink">Operating systems</h3>
        <p className="k:mt-1 k:text-sm k:leading-relaxed k:text-ink-2">
          A whole-card link: keyboard focus lands on one native link and Enter follows it.
        </p>
      </Card>
      <Card
        href="#card-link-target"
        isInteractive
        isSelected
        label="Open the databases course"
        padding={4}
        variant="surface"
      >
        <h3 className="k:text-sm k:font-medium k:text-ink">Databases</h3>
        <p className="k:mt-1 k:text-sm k:leading-relaxed k:text-ink-2">
          Selected card: the accent ring composes with elevation, and the link reports
          aria-current.
        </p>
      </Card>
    </div>
  );
}

function VariantsDemo() {
  return (
    <div className="k:grid k:gap-3 k:sm:grid-cols-3">
      <Card variant="outline">
        <div className="k:p-4">
          <h3 className="k:text-sm k:font-medium k:text-ink">outline</h3>
          <p className="k:mt-1 k:text-sm k:leading-relaxed k:text-ink-2">
            Only draws a border-line ring with no surface or padding; inner structure is entirely
            up to the caller.
          </p>
        </div>
      </Card>
      <Card variant="surface">
        <h3 className="k:text-sm k:font-medium k:text-ink">surface</h3>
        <p className="k:mt-1 k:text-sm k:leading-relaxed k:text-ink-2">
          A surface floating above the page, with built-in p-4. Use it for independent items in a
          list.
        </p>
      </Card>
      <Card variant="inset">
        <h3 className="k:text-sm k:font-medium k:text-ink">inset</h3>
        <p className="k:mt-1 k:text-sm k:leading-relaxed k:text-ink-2">
          The lowest visual weight: an inset surface for secondary grouping inside a card, such as
          metadata.
        </p>
      </Card>
    </div>
  );
}

function AsChildDemo() {
  return (
    <div className="k:grid k:gap-3 k:sm:grid-cols-2">
      <Card asChild variant="surface">
        <article>
          <h3 className="k:text-sm k:font-medium k:text-ink">Rendered as article</h3>
          <p className="k:mt-1 k:text-sm k:leading-relaxed k:text-ink-2">
            asChild merges the classes onto the article; no extra div in the DOM.
          </p>
        </article>
      </Card>
      <Card asChild variant="outline" className="k:block k:hover:border-line-strong">
        <a href="#card-as-child">
          <div className="k:p-4">
            <h3 className="k:text-sm k:font-medium k:text-ink">Rendered as a link</h3>
            <p className="k:mt-1 k:text-sm k:leading-relaxed k:text-ink-2">
              The whole card is clickable: Tab reaches it and Enter follows the native link.
            </p>
          </div>
        </a>
      </Card>
    </div>
  );
}

function CompositionDemo() {
  return (
    <Card variant="outline" className="k:max-w-md">
      <div className="k:border-b k:border-line k:px-4 k:py-3">
        <h3 className="k:text-sm k:font-medium k:text-ink">This week's study plan</h3>
        <p className="k:mt-0.5 k:text-xs k:text-ink-3">3 items left</p>
      </div>
      <div className="k:space-y-2 k:px-4 k:py-3 k:text-sm k:text-ink-2">
        <p>Mon · Finish the OS lab report</p>
        <p>Wed · Review networks chapter 3</p>
        <p>Fri · Submit the term paper</p>
      </div>
      <div className="k:border-t k:border-line k:px-4 k:py-3 k:text-xs k:text-ink-3">
        Composition: use plain elements to split header / body / footer; Card only owns the frame.
      </div>
    </Card>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'variants',
    title: 'Three variants',
    description:
      'outline is the lightest and suits content with its own structure; surface gives an independent item a surface; inset creates secondary grouping inside a card.',
    render: VariantsDemo,
  },
  {
    id: 'as-child',
    title: 'Merged into a semantic element',
    description:
      'asChild goes through Radix Slot: classes and data-* merge into the child. A clickable card must be a link or button, never a div with onClick.',
    render: AsChildDemo,
  },
  {
    id: 'composition',
    title: 'Compose your own header and footer',
    description:
      'No CardHeader / CardFooter subcomponents: borders and padding are enough, and the single-file component keeps the concept count low.',
    render: CompositionDemo,
  },
  {
    id: 'interactive-selected',
    title: 'Clickable and selectable',
    description:
      'isInteractive plus onClick renders a transparent button overlay; isSelected adds the accent ring and aria-pressed. The card stays one component instead of splitting into ClickableCard and SelectableCard.',
    render: InteractionDemo,
  },
  {
    id: 'depth',
    title: 'Elevation',
    description:
      'Three depth steps map to existing shadow tokens; padding and size props use the spacing scale or inline pixel values instead of arbitrary classes.',
    render: DepthDemo,
  },
  {
    id: 'link-card',
    title: 'Whole-card link',
    description:
      'href uses the same overlay pattern with a native anchor. The required label names the link, and target="_blank" automatically adds noopener noreferrer.',
    render: LinkCardDemo,
  },
];
