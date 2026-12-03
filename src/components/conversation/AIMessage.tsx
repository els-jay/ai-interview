import { ArrowRight } from 'lucide-react'
import { motion } from 'framer-motion'
import type { InterviewMessage } from '@/types/message'
import { activityCatalog } from '@/data/interviewScenario'
import { useInterviewStore } from '@/store/interviewStore'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface AIMessageProps {
  message: InterviewMessage
}

export function AIMessage({ message }: AIMessageProps) {
  const isIntro = message.type === 'activity_intro'
  const pendingActivityId = useInterviewStore((s) => s.pendingActivityId)
  const currentActivityId = useInterviewStore((s) => s.currentActivityId)
  const startPendingActivity = useInterviewStore((s) => s.startPendingActivity)

  const canProceed =
    isIntro &&
    Boolean(message.activityId) &&
    pendingActivityId === message.activityId &&
    !currentActivityId

  const activityLabel =
    activityCatalog.find((a) => a.id === message.activityId)?.shortLabel ?? 'activity'

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-1.5"
    >
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-xs font-semibold text-ink-800">Nova</p>
        <span className="text-[11px] text-ink-400">Interviewer</span>
      </div>
      <div
        className={cn(
          'border-l-2 py-0.5 pl-3 text-sm leading-relaxed text-ink-800',
          isIntro ? 'border-brand-400' : 'border-ink-300',
        )}
      >
        {message.content.split('\n').map((line, index) => (
          <p key={index} className={index > 0 ? 'mt-2' : undefined}>
            {line}
          </p>
        ))}
        {canProceed ? (
          <div className="mt-3">
            <Button size="sm" onClick={() => startPendingActivity()}>
              Start {activityLabel.toLowerCase()}
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        ) : null}
      </div>
    </motion.div>
  )
}
