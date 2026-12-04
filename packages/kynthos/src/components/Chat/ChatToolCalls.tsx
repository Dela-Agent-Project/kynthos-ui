import { Check, ChevronDown, CircleAlert, Clock, Loader2, Wrench } from 'lucide-react';
import * as React from 'react';
import { cn } from '../../lib/cn';
import { Badge } from '../Badge/Badge';

// 工具调用列表：单个调用直接内联展示；多个调用折叠为摘要，折叠时仍露出
// 最新的一个，展开后展示全部。每个调用可展开 resultDetail。
//
// 状态词汇与 astryx 一致：pending / running / complete / error。

export type ChatToolCallStatus = 'pending' | 'running' | 'complete' | 'error';

export interface ChatToolCallItem {
  /** 工具/函数名。 */
  name: string;
  /** @default 'complete' */
  status?: ChatToolCallStatus;
  /** 动作目标：文件路径、命令或查询。 */
  target?: string;
  /** 完成后的耗时字符串，例如 "1.2s"。 */
  duration?: string;
  /** 沙箱/节点名，渲染为中性徽章。 */
  node?: string;
  /** 新增行/字符数。 */
  additions?: number;
  /** 删除行/字符数。 */
  deletions?: number;
  /** 标签后的自由内容。 */
  stats?: React.ReactNode;
  /** error 状态的错误信息。 */
  errorMessage?: string;
  /** React key；省略时按元数据生成。 */
  key?: string;
  /** 调用方保留的任意数据。 */
  data?: unknown;
  /** 行展开时显示的内联详情（diff、终端输出等）。 */
  resultDetail?: React.ReactNode;
}

export interface ChatToolCallsProps extends React.ComponentProps<'div'> {
  calls: ChatToolCallItem[];
  /** 展开组的自定义摘要标签；省略时用调用数量。 */
  label?: string;
  /** 受控展开状态。 */
  isExpanded?: boolean;
  /** @default false */
  defaultIsExpanded?: boolean;
  onExpandedChange?: (isExpanded: boolean) => void;
}

const statusLabel: Record<ChatToolCallStatus, string> = {
  pending: 'Pending',
  running: 'Running',
  complete: 'Complete',
  error: 'Error',
};

const statusColor: Record<ChatToolCallStatus, string> = {
  pending: 'k:text-ink-3',
  running: 'k:text-accent-ink',
  complete: 'k:text-success-ink',
  error: 'k:text-danger-ink',
};

function StatusIcon({ status }: { status: ChatToolCallStatus }) {
  const className = cn('k:size-3.5 k:shrink-0', statusColor[status]);
  switch (status) {
    case 'running':
      return <Loader2 aria-hidden="true" className={cn(className, 'k:animate-spin')} />;
    case 'pending':
      return <Clock aria-hidden="true" className={className} />;
    case 'complete':
      return <Check aria-hidden="true" className={className} />;
    case 'error':
      return <CircleAlert aria-hidden="true" className={className} />;
  }
}

function callKey(call: ChatToolCallItem, index: number): string {
  // key 只能来自调用方给的稳定 id 或「原始序号 + 工具名」。status / target /
  // node 会随流式更新变化，混进 key 会让整行重挂载，展开态与焦点全部丢失。
  return call.key ?? `${index}:${call.name}`;
}

function ChatToolCalls({
  calls,
  label,
  isExpanded,
  defaultIsExpanded = false,
  onExpandedChange,
  className,
  ...rest
}: ChatToolCallsProps) {
  const [internalExpanded, setInternalExpanded] = React.useState(defaultIsExpanded);
  const expanded = isExpanded ?? internalExpanded;
  const [openDetails, setOpenDetails] = React.useState<Record<string, boolean>>({});
  const idBase = React.useId();
  const contentId = `${idBase}-content`;
  const hasMultiple = calls.length > 1;
  // 序号与 key 都基于原始 calls：折叠时只显示最后一条，也不能让其余行的
  // key 与 detail id 重新编号。
  const entries = calls.map((call, index) => ({ call, index, key: callKey(call, index) }));
  const visibleEntries = hasMultiple && !expanded ? entries.slice(-1) : entries;

  const toggleExpanded = () => {
    const next = !expanded;
    if (isExpanded === undefined) setInternalExpanded(next);
    onExpandedChange?.(next);
  };

  const toggleDetail = (key: string) => {
    setOpenDetails((current) => ({ ...current, [key]: !current[key] }));
  };

  return (
    <div
      className={cn(
        'kynthos-chat-tool-calls k:flex k:min-w-0 k:max-w-full k:flex-col k:gap-1',
        className,
      )}
      data-expanded={expanded || undefined}
      data-slot="chat-tool-calls"
      {...rest}
    >
      {hasMultiple ? (
        <button
          type="button"
          aria-controls={contentId}
          aria-expanded={expanded}
          className="k:flex k:min-h-6 k:min-w-0 k:max-w-full k:items-center k:gap-1.5 k:rounded-control k:px-1 k:py-0.5 k:text-left k:text-xs k:font-medium k:text-ink-2 k:outline-none k:hover:bg-hover k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-accent"
          data-slot="chat-tool-calls-summary"
          onClick={toggleExpanded}
        >
          <Wrench aria-hidden="true" className="k:size-3.5 k:shrink-0" />
          <span className="k:min-w-0 k:truncate">{label ?? `${calls.length} tool calls`}</span>
          <ChevronDown
            aria-hidden="true"
            className={cn(
              'k:size-3.5 k:shrink-0 k:transition-transform k:duration-base k:ease-out-strong k:motion-reduce:transition-none',
              expanded && 'k:rotate-180',
            )}
          />
        </button>
      ) : null}

      <div className="k:min-w-0 k:max-w-full" id={contentId} data-slot="chat-tool-calls-list">
        <ul className="k:m-0 k:flex k:min-w-0 k:max-w-full k:list-none k:flex-col k:gap-1 k:p-0">
          {visibleEntries.map(({ call, index, key }) => {
            const status = call.status ?? 'complete';
            const detailId = `${idBase}-detail-${index}`;
            const detailOpen = openDetails[key] === true;
            return (
              <li
                className="k:flex k:min-w-0 k:max-w-full k:flex-col k:gap-1"
                data-status={status}
                data-slot="chat-tool-call"
                key={key}
              >
                <div className="k:flex k:w-full k:min-w-0 k:max-w-full k:items-center k:gap-1.5 k:py-0.5">
                  <StatusIcon status={status} />
                  <span className="k:sr-only">{statusLabel[status]}</span>
                  {/* 工具名与 target 都允许收缩并截断，长路径不会把整行
                      推出气泡边界；状态图标与尾部读数保持完整。 */}
                  <code className="k:min-w-0 k:max-w-full k:shrink k:truncate k:font-mono k:text-xs k:font-medium k:text-ink-2">
                    {call.name}
                  </code>
                  {call.node != null ? (
                    <Badge dot={false} size="2xs" tone="neutral">
                      {call.node}
                    </Badge>
                  ) : null}
                  {call.target != null ? (
                    <span
                      className="k:min-w-0 k:max-w-full k:flex-1 k:truncate k:text-xs k:text-ink-3"
                      title={call.target}
                    >
                      {call.target}
                    </span>
                  ) : null}
                  {call.additions != null ? (
                    <span className="k:shrink-0 k:text-xs k:text-success-ink">
                      +{call.additions}
                    </span>
                  ) : null}
                  {call.deletions != null ? (
                    <span className="k:shrink-0 k:text-xs k:text-danger-ink">-{call.deletions}</span>
                  ) : null}
                  {call.stats}
                  {status === 'complete' && call.duration != null ? (
                    <span className="k:ml-auto k:shrink-0 k:text-xs k:text-ink-3">
                      {call.duration}
                    </span>
                  ) : null}
                  {call.resultDetail != null ? (
                    <button
                      type="button"
                      aria-controls={detailId}
                      aria-expanded={detailOpen}
                      aria-label={detailOpen ? `Hide details for ${call.name}` : `Show details for ${call.name}`}
                      className="k:ml-auto k:inline-flex k:size-6 k:shrink-0 k:items-center k:justify-center k:rounded-control k:text-ink-3 k:outline-none k:hover:bg-hover k:focus-visible:outline-2 k:focus-visible:outline-solid k:focus-visible:outline-accent"
                      onClick={() => toggleDetail(key)}
                    >
                      <ChevronDown
                        aria-hidden="true"
                        className={cn(
                          'k:size-3.5 k:transition-transform k:duration-base k:ease-out-strong k:motion-reduce:transition-none',
                          detailOpen && 'k:rotate-180',
                        )}
                      />
                    </button>
                  ) : null}
                </div>
                {status === 'error' && call.errorMessage != null ? (
                  <p className="k:m-0 k:max-w-full k:break-words k:pl-5 k:text-xs k:text-danger-ink">
                    {call.errorMessage}
                  </p>
                ) : null}
                {call.resultDetail != null ? (
                  <div
                    className="k:min-w-0 k:max-w-full k:overflow-x-auto k:pl-5 k:text-xs k:text-ink-2"
                    data-slot="chat-tool-call-detail"
                    hidden={!detailOpen}
                    id={detailId}
                  >
                    {call.resultDetail}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

export { ChatToolCalls };
