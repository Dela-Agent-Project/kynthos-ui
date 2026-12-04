import { Globe, Server, ShieldCheck } from 'lucide-react';
import { MetadataList, MetadataListItem } from '@kynthos/ui';
import type { DemoEntry } from '@/docs/types';

function SingleDemo() {
  return (
    <div className="k:w-full k:max-w-md">
      <MetadataList title="Deployment">
        <MetadataListItem label="Environment">Production</MetadataListItem>
        <MetadataListItem label="Region">eu-west-1</MetadataListItem>
        <MetadataListItem label="Commit">4f2a9c1</MetadataListItem>
        <MetadataListItem label="Deployed">2 hours ago</MetadataListItem>
      </MetadataList>
    </div>
  );
}

function MultiDemo() {
  return (
    <div className="k:w-full k:max-w-2xl">
      <MetadataList columns="multi" title="Service">
        <MetadataListItem icon={<Server className="k:size-3.5" />} label="Runtime">
          Node 24
        </MetadataListItem>
        <MetadataListItem icon={<Globe className="k:size-3.5" />} label="Domain">
          ui.example.test
        </MetadataListItem>
        <MetadataListItem icon={<ShieldCheck className="k:size-3.5" />} label="TLS">
          Managed certificate
        </MetadataListItem>
        <MetadataListItem label="Owner">Design systems</MetadataListItem>
      </MetadataList>
    </div>
  );
}

function CollapsedDemo() {
  return (
    <div className="k:w-full k:max-w-md">
      <MetadataList columns="multi" maxNumOfItems={4} title="Request headers">
        <MetadataListItem label="Accept">application/json</MetadataListItem>
        <MetadataListItem label="Authorization">Bearer ····</MetadataListItem>
        <MetadataListItem label="Content-Type">application/json</MetadataListItem>
        <MetadataListItem label="User-Agent">Kynthos/0.1</MetadataListItem>
        <MetadataListItem label="X-Request-Id">req_8f3c2a9b1d</MetadataListItem>
        <MetadataListItem label="X-Region">eu-west-1</MetadataListItem>
      </MetadataList>
    </div>
  );
}

function HorizontalDemo() {
  return (
    <div className="k:w-full">
      <MetadataList orientation="horizontal" title="Release">
        <MetadataListItem label="Version">0.1.0</MetadataListItem>
        <MetadataListItem label="Channel">Next</MetadataListItem>
        <MetadataListItem label="Size">107.7 kB</MetadataListItem>
        <MetadataListItem label="Files">220</MetadataListItem>
      </MetadataList>
    </div>
  );
}

const demos: DemoEntry[] = [
  {
    id: 'metadata-list-single',
    title: 'Single column',
    description: 'The default: labels on the left, values on the right.',
    render: SingleDemo,
  },
  {
    id: 'metadata-list-multi',
    title: 'Multiple columns',
    description: 'A two-column grid with icons; labels move above the values automatically.',
    render: MultiDemo,
  },
  {
    id: 'metadata-list-collapsed',
    title: 'Collapsible',
    description: 'maxNumOfItems hides the rest behind a show-more control.',
    render: CollapsedDemo,
  },
  {
    id: 'metadata-list-horizontal',
    title: 'Horizontal',
    description: 'Items flow in a wrapping row for compact summaries.',
    render: HorizontalDemo,
  },
];

export { demos };
