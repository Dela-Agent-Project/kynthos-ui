import type { DemoEntry } from '@/docs/types';
import { Grid, GridSpan } from '@kynthos/ui';

const cell = 'k:rounded-control k:border k:border-line k:bg-surface k:p-3 k:text-sm k:text-ink';

function FixedDemo() {
  return (
    <Grid columns={3} gap={3}>
      <div className={cell}>Mon</div>
      <div className={cell}>Tue</div>
      <div className={cell}>Wed</div>
      <div className={cell}>Thu</div>
      <div className={cell}>Fri</div>
      <div className={cell}>Sat</div>
    </Grid>
  );
}

function ResponsiveDemo() {
  return (
    <Grid columns={{ minWidth: 180, max: 4 }} gap={3}>
      {['Calculus', 'Physics', 'Algorithms', 'Design systems', 'Databases'].map((title) => (
        <div key={title} className={cell}>
          {title}
        </div>
      ))}
    </Grid>
  );
}

function SpanDemo() {
  return (
    <Grid columns={4} gap={3}>
      <GridSpan columns="full">
        <div className={cell}>Full-width announcement</div>
      </GridSpan>
      <GridSpan columns={2}>
        <div className={cell}>Wide project card</div>
      </GridSpan>
      <div className={cell}>Normal</div>
      <div className={cell}>Normal</div>
    </Grid>
  );
}

function AlignmentDemo() {
  return (
    <Grid columns={2} gap={3} align="center" justify="stretch" rowHeight={72}>
      <div className="k:rounded-control k:bg-inset k:p-2 k:text-sm k:text-ink-2">Short</div>
      <div className="k:rounded-control k:bg-inset k:p-6 k:text-sm k:text-ink-2">Taller item</div>
    </Grid>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'fixed',
    title: 'Fixed columns',
    description: 'columns={3} keeps three equal tracks at every width and never reflows.',
    render: FixedDemo,
  },
  {
    id: 'responsive',
    title: 'Responsive cards',
    description:
      'minWidth sets the per-track floor and max caps the count at four. On a phone the cards drop to one column.',
    render: ResponsiveDemo,
  },
  {
    id: 'span',
    title: 'Spanning items',
    description: 'columns="full" spans the whole row; a number spans that many tracks.',
    render: SpanDemo,
  },
  {
    id: 'alignment',
    title: 'Alignment and row height',
    description: 'align centers items in a fixed row height; justify stretches each item inside its track.',
    render: AlignmentDemo,
  },
];
