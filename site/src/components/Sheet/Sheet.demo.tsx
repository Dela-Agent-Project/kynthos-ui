import { useState } from 'react';
import type { DemoEntry } from '@/docs/types';
import { Button, Textarea, Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '@kynthos/ui';



// 任务面板形态：标题 + 说明 + 一个多行输入 + 底部操作。
// 触发器是整个演示的第一个可交互元素，visual-check 点击它截取展开态。
function CourseSettingsDemo() {
  const [notes, setNotes] = useState('Read chapter 4 before Wednesday.');

  return (
    <div className="k:grid k:justify-start k:gap-2">
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline">Open course settings</Button>
        </SheetTrigger>
        <SheetContent>
          <SheetTitle>Course settings</SheetTitle>
          <SheetDescription>
            The sheet is anchored to the bottom edge and centers itself once the viewport is wider
            than 576px. Escape, a click on the scrim, and the close button all dismiss it; focus
            returns to the trigger when it closes.
          </SheetDescription>
          <label className="k:mt-4 k:grid k:gap-1.5">
            <span className="k:text-sm k:font-medium k:text-ink">Weekly notes</span>
            <Textarea
              rows={4}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="What should you finish this week?"
            />
          </label>
          <div className="k:mt-6 k:flex k:justify-end k:gap-2">
            <SheetClose asChild>
              <Button variant="outline">Cancel</Button>
            </SheetClose>
            <SheetClose asChild>
              <Button>Save</Button>
            </SheetClose>
          </div>
        </SheetContent>
      </Sheet>
      <p className="k:text-xs k:text-ink-3">Draft length: {notes.length} characters</p>
    </div>
  );
}

// 不带 SheetDescription 的形态：可访问名仍来自 SheetTitle，
// Radix 不会写 aria-describedby，也就没有指向不存在节点的引用。
function QuickActionsDemo() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline">Open quick actions</Button>
      </SheetTrigger>
      <SheetContent>
        <SheetTitle>Quick actions</SheetTitle>
        <div className="k:mt-6 k:grid k:gap-2">
          <SheetClose asChild>
            <Button>Mark all as read</Button>
          </SheetClose>
          <SheetClose asChild>
            <Button variant="outline">Archive course</Button>
          </SheetClose>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'course-settings',
    title: 'Course settings',
    description:
      'A bottom sheet with a title, a description, a textarea, and two closing actions. Opening moves focus into the first control inside (the textarea); Tab and Shift+Tab cycle within the sheet, Escape or a click on the scrim dismisses it, and focus returns to the trigger. The sheet portals to the document root, so it leaves the local light/dark preview and follows the page theme; full-page screenshots cover both themes. It appears and disappears instantly, so there is no motion to reduce.',
    portal: true,
    openVia: 'click',
    render: CourseSettingsDemo,
  },
  {
    id: 'quick-actions',
    title: 'Without a description',
    description:
      'The same surface with only SheetTitle. No SheetDescription is rendered, so the dialog has no aria-describedby and no dangling description id; SheetTitle alone supplies the accessible name. The trigger opens it, and both actions are SheetClose buttons that return focus to the trigger.',
    portal: true,
    render: QuickActionsDemo,
  },
];
