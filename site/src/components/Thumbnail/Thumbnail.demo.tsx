import { useState } from 'react';
import { Text, Thumbnail } from '@kynthos/ui';
import type { DemoEntry } from '@/docs/types';

const sunset =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' fill='%23fde68a'/%3E%3Ccircle cx='32' cy='36' r='13' fill='%23f97316'/%3E%3Cpath d='M0 46h64v18H0z' fill='%23c2410c'/%3E%3C/svg%3E";
const forest =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' fill='%23bbf7d0'/%3E%3Cpath d='M32 10l16 30H16z' fill='%2315803d'/%3E%3Crect x='29' y='38' width='6' height='18' fill='%23713f12'/%3E%3C/svg%3E";
const ocean =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' fill='%23bae6fd'/%3E%3Cpath d='M0 38q16-12 32 0t32 0v26H0z' fill='%230284c7'/%3E%3C/svg%3E";

function GalleryDemo() {
  const [lastOpened, setLastOpened] = useState('none');
  return (
    <div className="k:flex k:w-full k:flex-col k:gap-3">
      <div className="k:flex k:flex-wrap k:items-center k:gap-3">
        <Thumbnail
          alt="Sunset over the hills"
          label="sunset.png"
          onClick={() => setLastOpened('sunset.png')}
          size={96}
          src={sunset}
        />
        <Thumbnail
          alt="A pine forest"
          label="forest.png"
          onClick={() => setLastOpened('forest.png')}
          size={96}
          src={forest}
        />
        <Thumbnail
          alt="Ocean waves"
          label="ocean.png"
          onClick={() => setLastOpened('ocean.png')}
          size={96}
          src={ocean}
        />
        <Thumbnail label="empty-frame.png" size={96} />
      </div>
      <Text type="supporting">Last opened: {lastOpened}</Text>
    </div>
  );
}

function RemovableDemo() {
  const [files, setFiles] = useState([
    { id: 'sunset', alt: 'Sunset over the hills', label: 'sunset.png', src: sunset },
    { id: 'forest', alt: 'A pine forest', label: 'forest.png', src: forest },
    { id: 'ocean', alt: 'Ocean waves', label: 'ocean.png', src: ocean },
  ]);
  return (
    <div className="k:flex k:w-full k:flex-col k:gap-3">
      <div className="k:flex k:flex-wrap k:items-center k:gap-3">
        {files.map((file) => (
          <Thumbnail
            alt={file.alt}
            key={file.id}
            label={file.label}
            onRemove={() => setFiles((current) => current.filter((item) => item.id !== file.id))}
            size={88}
            src={file.src}
          />
        ))}
        {files.length === 0 ? <Text type="supporting">All attachments removed.</Text> : null}
      </div>
      <Text type="supporting">
        The remove button fades in on hover or keyboard focus and stays visible on touch screens.
      </Text>
    </div>
  );
}

function LoadingDemo() {
  return (
    <div className="k:flex k:flex-wrap k:items-center k:gap-3">
      <Thumbnail isLoading label="uploading.png" size={80} />
      <Thumbnail isLoading label="preview.jpg" size={80} src={forest} />
      <Thumbnail isDisabled label="locked.png" size={80} src={ocean} />
      <Text type="supporting">Skeleton before upload, scrim after a preview exists, disabled at the end.</Text>
    </div>
  );
}

const demos: DemoEntry[] = [
  {
    id: 'thumbnail-gallery',
    title: 'Gallery',
    description:
      'Clickable thumbnails with alt text and file labels. The image description stays separate from the attachment name used by the click overlay.',
    render: GalleryDemo,
  },
  {
    id: 'thumbnail-removable',
    title: 'Removable attachments',
    description:
      'onRemove adds a named remove button; showRemoveOn="hover" reveals it on hover, keyboard focus and coarse pointers.',
    render: RemovableDemo,
  },
  {
    id: 'thumbnail-loading',
    title: 'Loading and disabled',
    description:
      'Without a preview URL the thumbnail shows a skeleton; with one it overlays a spinner. Both states announce loading through a hidden status.',
    render: LoadingDemo,
  },
];

export { demos };
