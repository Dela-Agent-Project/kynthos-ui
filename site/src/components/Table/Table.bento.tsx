// 首页 bento 专用的紧凑表格。卡片内容宽只有约 370px（375px 视口下约 307px），
// 而 Table.demo.tsx 是给整页宽度的文档示例，固定像素列在卡片里会被表格布局
// 压到最小内容宽，日期和课程号变成省略号。
//
// 这个文件刻意不命名为 *.demo.tsx：registry 不会把它收进 Table 文档页的示例
// 列表，只由首页直接引用；文档页的完整示例保持原样。
import { Table, proportional } from '@kynthos/ui';
import type { TableColumn } from '@kynthos/ui';

interface BentoAssignment extends Record<string, unknown> {
  id: string;
  course: string;
  title: string;
  due: string;
  points: number;
}

const rows: BentoAssignment[] = [
  { id: 'a1', course: 'CS 210', title: 'Process scheduler lab', due: 'Oct 14', points: 100 },
  { id: 'a2', course: 'CS 210', title: 'Virtual memory write-up', due: 'Oct 21', points: 60 },
  { id: 'a3', course: 'MA 152', title: 'Problem set 6', due: 'Oct 17', points: 40 },
  { id: 'a4', course: 'EN 101', title: 'Annotated bibliography', due: 'Oct 24', points: 25 },
  { id: 'a5', course: 'CS 310', title: 'Database normal forms', due: 'Oct 28', points: 80 },
];

// 比例列宽让 Course、Due、Points 保持完整；只有 Assignment 承担截断。
const columns: TableColumn<BentoAssignment>[] = [
  { key: 'course', header: 'Course', width: proportional(1.2) },
  { key: 'title', header: 'Assignment', width: proportional(1.6) },
  { key: 'due', header: 'Due', width: proportional(1) },
  { key: 'points', align: 'end', header: 'Points', width: proportional(0.8) },
];

export function TableBentoDemo() {
  return (
    <div className="k:w-full">
      <Table
        columns={columns}
        data={rows}
        density="compact"
        dividers="grid"
        hasHover
        idKey="id"
        isStriped
        label="Compact assignment list"
        textOverflow="truncate"
      />
    </div>
  );
}
