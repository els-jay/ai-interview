import { useState } from 'react'
import { motion } from 'framer-motion'
import type { ActivityFeedback } from '@/types/assessment'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

interface FeedbackPanelProps {
  feedback: ActivityFeedback
  onContinue: () => void
}

export function FeedbackPanel({ feedback, onContinue }: FeedbackPanelProps) {
  const [busy, setBusy] = useState(false)

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-4 rounded-[10px] border border-border bg-surface p-4"
    >
      <div className="space-y-2 border-b border-border pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-sm font-semibold text-ink-950">{feedback.title}</h3>
          <Badge variant="warning">Sample prototype feedback</Badge>
        </div>
        <p className="text-xs font-medium text-ink-600">{feedback.scoreLabel}</p>
      </div>
      <p className="text-sm leading-relaxed text-ink-700">{feedback.summary}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <p className="mb-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-ink-400">
            Strengths
          </p>
          <ul className="space-y-1 text-sm text-ink-700">
            {feedback.strengths.map((item) => (
              <li key={item}>— {item}</li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-ink-400">
            Improvements
          </p>
          <ul className="space-y-1 text-sm text-ink-700">
            {feedback.improvements.map((item) => (
              <li key={item}>— {item}</li>
            ))}
          </ul>
        </div>
      </div>
      <Button
        disabled={busy}
        onClick={() => {
          if (busy) return
          setBusy(true)
          onContinue()
        }}
      >
        {busy ? 'Returning to interview…' : 'Continue interview'}
      </Button>
    </motion.div>
  )
}
