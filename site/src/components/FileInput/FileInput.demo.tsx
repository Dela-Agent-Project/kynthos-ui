import { useState } from 'react';
import type { DemoEntry } from '@/docs/types';
import { FileInput, FormLayout } from '@kynthos/ui';

// 单选附件：accept 交给原生选择器过滤，maxSize 在组件里二次校验；
// 选中的文件名与大小写在下方，方便看到 File 对象真的传回来了。
function ResumeDemo() {
  const [file, setFile] = useState<File | null>(null);

  return (
    <div className="k:grid k:max-w-xs k:gap-3">
      <FileInput
        label="Resume"
        description="PDF or Word, up to 2 MB."
        accept=".pdf,.doc,.docx"
        maxSize={2 * 1024 * 1024}
        value={file}
        onChange={setFile}
      />
      <p role="status" className="k:text-xs k:text-ink-3">
        {file == null
          ? 'No file selected.'
          : `${file.name} · ${Math.max(1, Math.round(file.size / 1024))} KB`}
      </p>
    </div>
  );
}

// 多文件：maxFiles 限制数量，超出的文件被拒绝并显示错误。
function AttachmentsDemo() {
  const [files, setFiles] = useState<File[] | null>(null);

  return (
    <div className="k:grid k:max-w-sm k:gap-3">
      <FileInput
        label="Attachments"
        description="Up to three images."
        accept="image/*"
        isMultiple
        maxFiles={3}
        value={files}
        onChange={setFiles}
      />
      <p role="status" className="k:text-xs k:text-ink-3">
        {files == null || files.length === 0
          ? 'Nothing attached yet.'
          : files.map((item) => item.name).join(', ')}
      </p>
    </div>
  );
}

// 拖放区：空间足够时用 dropzone，拖入与点击两条路径都进入同一个校验流程。
function DropzoneDemo() {
  const [file, setFile] = useState<File | null>(null);

  return (
    <div className="k:max-w-md">
      <FileInput
        label="Design reference"
        mode="dropzone"
        accept="image/*,.pdf"
        description="PNG, JPG or PDF."
        value={file}
        onChange={setFile}
      />
    </div>
  );
}

// 状态矩阵：禁用（带原因）、加载、错误、必填。
function StatesDemo() {
  return (
    <FormLayout className="k:max-w-sm">
      <FileInput
        label="Locked upload"
        value={null}
        isDisabled
        disabledMessage="Uploads are locked until your profile is verified."
        onChange={() => {}}
      />
      <FileInput label="Uploading" value={null} isLoading onChange={() => {}} />
      <FileInput
        label="Required document"
        value={null}
        isRequired
        status={{ type: 'error', message: 'Attach your student ID to continue.' }}
        onChange={() => {}}
      />
    </FormLayout>
  );
}

export const demos: DemoEntry[] = [
  {
    id: 'resume',
    title: 'Single file',
    description:
      'accept narrows the picker, maxSize rejects oversized files with an error, and the selected File is reported through onChange.',
    render: ResumeDemo,
  },
  {
    id: 'attachments',
    title: 'Multiple files',
    description:
      'isMultiple switches value and onChange to File[]. maxFiles caps the selection and explains the rejection.',
    render: AttachmentsDemo,
  },
  {
    id: 'dropzone',
    title: 'Dropzone',
    description:
      'A taller surface that accepts dragged files; the same validation applies to drops and to the native picker.',
    render: DropzoneDemo,
  },
  {
    id: 'states',
    title: 'Disabled, loading and invalid',
    description:
      'Disabled blocks the picker and shows its reason; loading keeps focus and sets aria-busy; status error marks the trigger invalid.',
    render: StatesDemo,
  },
];
