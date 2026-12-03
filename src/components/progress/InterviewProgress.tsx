import { activityCatalog } from '@/data/interviewScenario'
import { useInterviewStore } from '@/store/interviewStore'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'

export function InterviewProgress() {
  const progress = useInterviewStore((s) => s.progress)
  const completedActivities = useInterviewStore((s) => s.completedActivities)
  const currentActivityId = useInterviewStore((s) => s.currentActivityId)
  const completedQuestions = useInterviewStore((s) => s.completedQuestions)

  return (
    <div className="space-y-3 border border-border bg-surface p-3.5">
      <div className="flex items-end justify-between gap-2">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-400">
            Progress
          </p>
          <p className="text-sm text-ink-800">{progress}% · {completedQuestions.length} questions</p>
        </div>
      </div>
      <Progress value={progress} />
      <div className="space-y-1">
        {activityCatalog.map((activity) => {
          const done = completedActivities.includes(activity.id)
          const active = currentActivityId === activity.id
          return (
            <div
              key={activity.id}
              className={cn(
                'flex items-center justify-between px-1 py-1 text-xs',
                active && 'text-brand-700',
                done && 'text-ink-400',
                !done && !active && 'text-ink-600',
              )}
            >
              <span>{activity.shortLabel}</span>
              <span>{done ? 'Done' : active ? 'Active' : '—'}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
