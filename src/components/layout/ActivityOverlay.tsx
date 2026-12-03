import { motion } from 'framer-motion'
import { activityCatalog } from '@/data/interviewScenario'
import { useInterviewStore } from '@/store/interviewStore'
import { ErrorBoundary } from '@/components/shared/ErrorBoundary'
import { DiagramAssessment } from '@/features/diagram-assessment/DiagramAssessment'
import { WhiteboardAssessment } from '@/features/whiteboard/WhiteboardAssessment'
import { LiveCodingAssessment } from '@/features/live-coding/LiveCodingAssessment'
import { ScenarioAssessment } from '@/features/scenario-simulation/ScenarioAssessment'
import { CodeChallengeAssessment } from '@/features/code-challenges/CodeChallengeAssessment'
import { DragDropAssessment } from '@/features/drag-drop/DragDropAssessment'
import { RoleplayAssessment } from '@/features/roleplay/RoleplayAssessment'

function ActivityBody({ activityId }: { activityId: string }) {
  switch (activityId) {
    case 'diagram-arch':
      return <DiagramAssessment />
    case 'whiteboard-url':
      return <WhiteboardAssessment />
    case 'live-coding-duplicates':
      return <LiveCodingAssessment />
    case 'scenario-login':
      return <ScenarioAssessment />
    case 'code-debug-average':
      return <CodeChallengeAssessment />
    case 'drag-drop-registration':
      return <DragDropAssessment />
    case 'roleplay-billing':
      return <RoleplayAssessment />
    default:
      return null
  }
}

export function ActivityOverlay() {
  const currentActivityId = useInterviewStore((s) => s.currentActivityId)
  const open = Boolean(currentActivityId)

  const title =
    activityCatalog.find((a) => a.id === currentActivityId)?.title ?? 'Activity'

  if (!open || !currentActivityId) return null

  return (
        <motion.div
          key={currentActivityId}
          className="fixed inset-0 z-40 flex flex-col bg-ink-50"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
        >
          <div className="border-b border-border bg-surface">
            <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 lg:px-6">
              <div className="min-w-0">
                <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-ink-400">
                  Task
                </p>
                <p className="truncate text-sm font-semibold text-ink-950">{title}</p>
              </div>
              <p className="text-xs text-ink-400">Submit when you’re done</p>
            </div>
          </div>

          <div className="mx-auto min-h-0 w-full max-w-5xl flex-1 overflow-y-auto bg-ink-50 px-4 py-4 lg:px-6 lg:py-6">
            <ErrorBoundary
              key={currentActivityId}
              fallback={
                <div className="rounded-[10px] border border-border bg-surface p-4 text-sm text-ink-600">
                  This didn’t load. Refresh the page and try again.
                </div>
              }
            >
              <ActivityBody activityId={currentActivityId} />
            </ErrorBoundary>
          </div>
        </motion.div>
  )
}

export function DemoActivityMenu() {
  const jumpToActivity = useInterviewStore((s) => s.jumpToActivity)
  const completedActivities = useInterviewStore((s) => s.completedActivities)
  const currentActivityId = useInterviewStore((s) => s.currentActivityId)

  if (currentActivityId) return null

  return (
    <details className="relative">
      <summary className="cursor-pointer list-none rounded-[10px] border border-white/15 px-2.5 py-1.5 text-[11px] font-medium text-on-stage-muted hover:bg-white/5 hover:text-on-stage">
        Demo
      </summary>
      <div className="absolute right-0 z-30 mt-2 w-52 rounded-[10px] border border-border bg-surface p-2 shadow-[0_8px_24px_rgb(0_0_0_/0.12)]">
        <p className="mb-1.5 px-1 text-[10px] font-medium uppercase tracking-[0.12em] text-ink-400">
          Skip ahead
        </p>
        <div className="flex flex-col gap-0.5">
          {activityCatalog.map((activity) => {
            const done = completedActivities.includes(activity.id)
            return (
              <button
                key={activity.id}
                type="button"
                disabled={done}
                onClick={() => jumpToActivity(activity.id)}
                className="rounded-md px-2 py-1.5 text-left text-xs text-ink-700 hover:bg-ink-50 disabled:cursor-not-allowed disabled:text-ink-400 disabled:hover:bg-transparent"
              >
                {activity.shortLabel}
                {done ? ' · submitted' : ''}
              </button>
            )
          })}
        </div>
      </div>
    </details>
  )
}
