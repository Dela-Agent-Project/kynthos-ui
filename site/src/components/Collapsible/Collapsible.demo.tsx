import { useState } from 'react';
import type { DemoEntry } from '@/docs/types';
import { Button, Card, Collapsible, CollapsibleContent, CollapsibleTrigger } from '@kynthos/ui';



const faqItems = [
  {
    id: 'hours',
    question: 'When is the engineering library open?',
    answer:
      'Weekdays 08:00–22:30, weekends 09:00–21:00. During exam weeks the reading rooms stay open until midnight, and the checkout machines stay available after the service desk closes.',
  },
  {
    id: 'loan',
    question: 'How long can I keep a course reserve book?',
    answer:
      'Course reserves lend for four hours inside the library. General collection books lend for thirty days; undergraduates may renew twice online unless another reader has placed a hold.',
  },
  {
    id: 'printing',
    question: 'Where can I print a lab report?',
    answer:
      'Every floor has a print station. Send the file to the campus print queue, then tap your student card on the reader next to the printer. Colour printing is on the second floor only.',
  },
];

function FaqDemo() {
  return (
    <div className="k:grid k:max-w-md k:gap-2">
      {faqItems.map((item) => (
        <Card key={item.id} variant="surface" className="k:p-0">
          <Collapsible>
            <CollapsibleTrigger>{item.question}</CollapsibleTrigger>
            <CollapsibleContent className="k:px-3 k:pb-3">{item.answer}</CollapsibleContent>
          </Collapsible>
        </Card>
      ))}
    </div>
  );
}

function DefaultOpenDemo() {
  return (
    <Card variant="surface" className="k:max-w-md k:p-0">
      <Collapsible defaultOpen>
        <CollapsibleTrigger>Workspace details</CollapsibleTrigger>
        <CollapsibleContent className="k:px-3 k:pb-3">
          <dl className="k:grid k:gap-1.5">
            <div className="k:flex k:justify-between k:gap-3">
              <dt className="k:text-ink-3">Capacity</dt>
              <dd className="k:text-ink">8 seats</dd>
            </div>
            <div className="k:flex k:justify-between k:gap-3">
              <dt className="k:text-ink-3">Booking window</dt>
              <dd className="k:text-ink">14 days</dd>
            </div>
            <div className="k:flex k:justify-between k:gap-3">
              <dt className="k:text-ink-3">Equipment</dt>
              <dd className="k:text-ink">Projector, whiteboard</dd>
            </div>
          </dl>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}

function ControlledDemo() {
  const [open, setOpen] = useState(true);

  return (
    <div className="k:grid k:max-w-md k:gap-3">
      <div className="k:flex k:flex-wrap k:items-center k:gap-2">
        <Button size="sm" variant="outline" onClick={() => setOpen((current) => !current)}>
          {open ? 'Collapse from outside' : 'Expand from outside'}
        </Button>
        <span className="k:text-xs k:text-ink-3" role="status">
          State: {open ? 'expanded' : 'collapsed'}
        </span>
      </div>
      <Card variant="surface" className="k:p-0">
        <Collapsible open={open} onOpenChange={setOpen}>
          <CollapsibleTrigger>Notification settings</CollapsibleTrigger>
          <CollapsibleContent className="k:px-3 k:pb-3">
            <p>
              The trigger and the button above both call onOpenChange. The region only follows the
              open prop, so the caller stays in control of when the change lands.
            </p>
          </CollapsibleContent>
        </Collapsible>
      </Card>
    </div>
  );
}

function DisabledDemo() {
  return (
    <div className="k:grid k:max-w-md k:gap-3">
      <Card variant="surface" className="k:p-0">
        <Collapsible disabled>
          <CollapsibleTrigger>Submit final grades</CollapsibleTrigger>
          <CollapsibleContent className="k:px-3 k:pb-3">
            Grading closes on Friday. This section is disabled until the registrar reopens it.
          </CollapsibleContent>
        </Collapsible>
      </Card>
      <Card variant="surface" className="k:p-0">
        <Collapsible disabled defaultOpen>
          <CollapsibleTrigger>Archived term · Spring 2026</CollapsibleTrigger>
          <CollapsibleContent className="k:px-3 k:pb-3">
            Disabling does not collapse an open region: the results stay readable, but the trigger
            cannot close or reopen them.
          </CollapsibleContent>
        </Collapsible>
      </Card>
      <p className="k:text-xs k:text-ink-3">
        Both triggers use the native disabled attribute, so they leave the tab order and still
        announce their expanded state.
      </p>
    </div>
  );
}

function NestedLongContentDemo() {
  return (
    <Card variant="surface" className="k:max-w-lg k:p-0">
      <Collapsible defaultOpen>
        <CollapsibleTrigger>Reading list for week 12</CollapsibleTrigger>
        <CollapsibleContent className="k:px-3 k:pb-3">
          <p>
            The week 12 seminar covers cache coherence and memory consistency. Read the assigned
            sections before class, then bring one question about a claim you could not verify from
            the lecture notes alone. The discussion will start from your questions rather than a
            summary of the reading.
          </p>
          <ul className="k:mt-2 k:list-disc k:space-y-1 k:pl-5">
            <li>Cache coherence · sections 5.1 to 5.3</li>
            <li>Memory consistency models · sections 6.1 to 6.4</li>
            <li>Paper response · one page, due Thursday at 23:59</li>
          </ul>
          <div className="k:mt-3 k:rounded-control k:bg-inset k:p-2">
            <Collapsible>
              <CollapsibleTrigger className="k:px-2">Problem set notes</CollapsibleTrigger>
              <CollapsibleContent className="k:px-2 k:pb-1">
                <p>
                  The nested disclosure keeps its own open state. Expanding it only moves the outer
                  content below the new line; the outer region does not re-measure or jump, because
                  the grid row follows whatever height the content reports.
                </p>
              </CollapsibleContent>
            </Collapsible>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'faq',
    title: 'Basic FAQ',
    description:
      'Three independent disclosures. Each trigger is a full-width button with a chevron; opening one leaves the others untouched.',
    render: FaqDemo,
  },
  {
    id: 'default-open',
    title: 'Default open',
    description:
      'defaultOpen renders the region expanded on the first paint, with no entrance animation. The trigger still announces aria-expanded=true.',
    render: DefaultOpenDemo,
  },
  {
    id: 'controlled',
    title: 'Controlled open state',
    description:
      'open and onOpenChange let an outside button read and change the same state. Clicking the trigger asks for a change; the region follows only what the caller passes back.',
    render: ControlledDemo,
  },
  {
    id: 'disabled',
    title: 'Disabled',
    description:
      'A disabled trigger uses the native disabled attribute, leaves the tab order, and cannot toggle. The second item shows that a disabled item which is already open stays open and readable.',
    render: DisabledDemo,
  },
  {
    id: 'nested-long-content',
    title: 'Nested and long content',
    description:
      'A nested collapsible and several paragraphs live inside the outer region. The grid-row transition follows the content height without measuring it, and no absolute positioning is involved.',
    render: NestedLongContentDemo,
  },
];
