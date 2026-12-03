import { ChevronDown, Lock } from 'lucide-react'
import { useState } from 'react'
import { activityCatalog } from '@/data/interviewScenario'
import { useInterviewStore } from '@/store/interviewStore'
import type { InterviewMessage } from '@/types/message'
import { Badge } from '@/components/ui/badge'

interface ActivitySubmissionCardProps {
  message: InterviewMessage
}

function SubmissionDetails({
  activityId,
  payload,
}: {
  activityId: string
  payload: Record<string, unknown>
}) {
  if (activityId === 'diagram-arch') {
    const issues = (payload.issues as { label: string; note: string }[]) ?? []
    if (issues.length === 0) {
      return <p className="text-sm text-ink-500">No issues recorded.</p>
    }
    return (
      <ul className="space-y-3">
        {issues.map((issue) => (
          <li key={issue.label} className="text-sm">
            <p className="font-medium text-ink-900">{issue.label}</p>
            <p className="mt-0.5 text-ink-600">{issue.note || 'No note provided.'}</p>
          </li>
        ))}
      </ul>
    )
  }

  if (activityId === 'whiteboard-url') {
    return (
      <div className="space-y-2 text-sm text-ink-700">
        <p>{String(payload.elementCount ?? 0)} board elements submitted.</p>
        {payload.explanation ? (
          <p>
            <span className="font-medium text-ink-900">Explanation: </span>
            {String(payload.explanation)}
          </p>
        ) : (
          <p className="text-ink-500">No written explanation.</p>
        )}
      </div>
    )
  }

  if (
    activityId === 'live-coding-duplicates' ||
    activityId === 'code-debug-average'
  ) {
    return (
      <pre className="max-h-48 overflow-auto rounded-md bg-ink-50 p-3 text-xs text-ink-800">
        {String(payload.code ?? '')}
      </pre>
    )
  }

  if (activityId === 'drag-drop-registration') {
    const labels = (payload.labels as string[]) ?? []
    const order = (payload.order as string[]) ?? []
    const items = labels.length > 0 ? labels : order
    return (
      <ol className="list-decimal space-y-1 pl-4 text-sm text-ink-700">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ol>
    )
  }

  if (activityId === 'scenario-login') {
    const history = (payload.history as string[]) ?? []
    return (
      <ul className="space-y-1 text-sm text-ink-700">
        {history.map((item) => (
          <li key={item}>— {item}</li>
        ))}
      </ul>
    )
  }

  if (activityId === 'roleplay-billing') {
    const messages = (payload.messages as { speaker: string; content: string }[]) ?? []
    return (
      <div className="space-y-2">
        {messages.map((msg, index) => (
          <p key={`${msg.speaker}-${index}`} className="text-sm text-ink-700">
            <span className="font-medium text-ink-900">
              {msg.speaker === 'persona' ? 'Customer' : 'Candidate'}:
            </span>{' '}
            {msg.content}
          </p>
        ))}
      </div>
    )
  }

  return (
    <pre className="overflow-auto rounded-md bg-ink-50 p-3 text-xs text-ink-700">
      {JSON.stringify(payload, null, 2)}
    </pre>
  )
}

export function ActivitySubmissionCard({ message }: ActivitySubmissionCardProps) {
  const [open, setOpen] = useState(false)
  const submission = useInterviewStore((s) =>
    message.activityId ? s.submissions[message.activityId] : undefined,
  )
  const title =
    activityCatalog.find((a) => a.id === message.activityId)?.title ?? 'Activity submission'

  return (
    <div className="rounded-[10px] border border-border bg-ink-50/80">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left"
      >
        <div className="min-w-0">
          <p className="text-sm font-medium text-ink-900">{message.content}</p>
          <p className="text-xs text-ink-500">{title}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Badge variant="secondary" className="gap-1">
            <Lock className="h-3 w-3" />
            Submitted
          </Badge>
          <ChevronDown
            className={`h-4 w-4 text-ink-400 transition ${open ? 'rotate-180' : ''}`}
          />
        </div>
      </button>
      {open ? (
        <div className="border-t border-border px-3 py-3">
          <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.12em] text-ink-400">
            What you sent
          </p>
          {submission ? (
            <SubmissionDetails
              activityId={submission.activityId}
              payload={submission.payload}
            />
          ) : (
            <p className="text-sm text-ink-500">Submission details unavailable.</p>
          )}
        </div>
      ) : null}
    </div>
  )
}
