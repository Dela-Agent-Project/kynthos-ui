import { type DemoEntry } from '@/docs/types';
import { Button, Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@kynthos/ui';


function EditProfileDemo() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">Edit profile</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>Edit profile</DialogTitle>
        <DialogDescription>
          The account details below are read-only in this example. Cancel and Save both close the
          dialog; Escape and the built-in close button in the corner do the same.
        </DialogDescription>
        <dl className="k:mt-4 k:grid k:gap-3">
          <div className="k:rounded-control k:bg-inset k:px-3 k:py-2">
            <dt className="k:text-xs k:text-ink-3">Display name</dt>
            <dd className="k:text-sm k:text-ink">ChangYo</dd>
          </div>
          <div className="k:rounded-control k:bg-inset k:px-3 k:py-2">
            <dt className="k:text-xs k:text-ink-3">Email</dt>
            <dd className="k:text-sm k:text-ink">changyo@example.com</dd>
          </div>
        </dl>
        <div className="k:mt-6 k:flex k:justify-end k:gap-2">
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button>Save</Button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'edit-profile',
    title: 'Edit profile',
    description:
      'The dialog portals to the document root, so it leaves the local light/dark preview and follows the page theme; full-page screenshots cover both themes. Cancel and Save are DialogClose + Button.',
    portal: true,
    openVia: 'click',
    render: EditProfileDemo,
  },
];
