import { useState } from 'react';
import type { DemoEntry } from '@/docs/types';
import { Button, Lightbox } from '@kynthos/ui';


// 内联 SVG 充当示例图：不引外链、不新增图片资产。
// 只用 CSS 具名颜色，避免在源码里出现裸色值；透明底让媒体层的黑色透出来。
const studyBoardArt = `data:image/svg+xml,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="960" height="640" viewBox="0 0 960 640">
  <rect x="64" y="64" width="832" height="512" rx="28" fill="none" stroke="gray" stroke-width="2"/>
  <g fill="dimgray">
    <rect x="104" y="168" width="224" height="352" rx="18"/>
    <rect x="368" y="168" width="224" height="352" rx="18"/>
    <rect x="632" y="168" width="224" height="352" rx="18"/>
  </g>
  <g fill="gainsboro">
    <rect x="128" y="200" width="176" height="12" rx="6"/>
    <rect x="128" y="228" width="148" height="12" rx="6"/>
    <rect x="128" y="272" width="176" height="52" rx="10"/>
    <rect x="128" y="340" width="148" height="12" rx="6"/>
    <rect x="128" y="368" width="176" height="12" rx="6"/>
    <rect x="392" y="200" width="176" height="12" rx="6"/>
    <rect x="392" y="228" width="120" height="12" rx="6"/>
    <rect x="392" y="272" width="176" height="52" rx="10"/>
    <rect x="392" y="340" width="148" height="12" rx="6"/>
    <rect x="656" y="200" width="176" height="12" rx="6"/>
    <rect x="656" y="228" width="132" height="12" rx="6"/>
    <rect x="656" y="272" width="176" height="52" rx="10"/>
    <rect x="656" y="340" width="148" height="12" rx="6"/>
  </g>
  <g fill="silver">
    <circle cx="128" cy="120" r="9"/>
    <rect x="156" y="112" width="164" height="16" rx="8"/>
    <circle cx="392" cy="120" r="9"/>
    <rect x="420" y="112" width="140" height="16" rx="8"/>
    <circle cx="656" cy="120" r="9"/>
    <rect x="684" y="112" width="152" height="16" rx="8"/>
  </g>
  <g fill="gold">
    <rect x="128" y="456" width="176" height="12" rx="6"/>
    <rect x="392" y="456" width="120" height="12" rx="6"/>
    <rect x="656" y="456" width="152" height="12" rx="6"/>
  </g>
</svg>`)}`;

// 带 caption 的完整形态：图片、说明与关闭按钮同时在场。
// 触发器是演示里的第一个可交互元素，visual-check 点击它截取浮层展开态。
function CaptionedLightboxDemo() {
  const [open, setOpen] = useState(false);

  return (
    <div className="k:grid k:justify-start k:gap-2">
      <Button variant="outline" onClick={() => setOpen(true)}>
        View study board
      </Button>
      <Lightbox
        open={open}
        onOpenChange={setOpen}
        src={studyBoardArt}
        alt="Illustration of a weekly study board with three columns of task cards."
        caption="A weekly study board: readings on Monday, a lab on Wednesday, and a review block on Friday."
      />
      <p className="k:text-xs k:text-ink-3">
        Use the button to open the preview; Escape, the backdrop, or the close button returns here.
      </p>
    </div>
  );
}

// 无 caption 的形态：不写 description，对话框只保留可访问名与图片 alt。
function PlainLightboxDemo() {
  const [open, setOpen] = useState(false);

  return (
    <div className="k:grid k:justify-start k:gap-2">
      <Button variant="outline" onClick={() => setOpen(true)}>
        View study board without caption
      </Button>
      <Lightbox
        open={open}
        onOpenChange={setOpen}
        src={studyBoardArt}
        alt="Illustration of a weekly study board with three columns of task cards."
      />
      <p className="k:text-xs k:text-ink-3">
        The same image without a caption, so no description is associated with the dialog.
      </p>
    </div>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'with-caption',
    title: 'With a caption',
    description:
      'A controlled viewer: the trigger opens it, focus moves into the dialog, and Escape, a click on the empty media area, or the close button in the corner dismisses it and returns focus to the trigger. Clicking the image or the caption does not close it. The caption is both visible below the image and the dialog description. The viewer portals to the document root, so it leaves the local light/dark preview; its media backing uses fixed media tokens and looks the same in both themes. It has no zoom, gallery, or entrance animation.',
    portal: true,
    openVia: 'click',
    render: CaptionedLightboxDemo,
  },
  {
    id: 'without-caption',
    title: 'Without a caption',
    description:
      'The same viewer with no caption, so the dialog has a name but no description; the image alt still carries the content. Dismissal and focus behavior are identical: Escape, a click on the empty media area, or the close button.',
    portal: true,
    render: PlainLightboxDemo,
  },
];
