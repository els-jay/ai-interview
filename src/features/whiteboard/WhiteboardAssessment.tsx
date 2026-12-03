import { useState } from 'react'
import { useInterviewStore } from '@/store/interviewStore'
import { ActivityInstructions } from '@/components/shared/ActivityInstructions'
import { ErrorBoundary } from '@/components/shared/ErrorBoundary'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { SimpleWhiteboard } from './SimpleWhiteboard'

export function WhiteboardAssessment() {
  const completeActivity = useInterviewStore((s) => s.completeActivity)

  const [explanation, setExplanation] = useState('')
  const [elementCount, setElementCount] = useState(0)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async () => {
    if (submitting) return
    setSubmitting(true)
    await completeActivity('whiteboard-url', {
      explanation,
      elementCount,
      submitted: true,
    })
    setSubmitting(false)
  }

  return (
    <div className="flex min-h-[560px] flex-col gap-3">
      <ActivityInstructions
        title="URL shortener"
        description="Sketch how you’d build the backend. Boxes for the main pieces are enough."
        guidance="A short note is optional."
      />
      <ErrorBoundary
        fallback={
          <div className="rounded-[10px] border border-border bg-surface p-4 text-sm text-ink-600">
            The drawing board failed to load. Describe your design in the explanation field and submit.
          </div>
        }
      >
        <SimpleWhiteboard onCountChange={setElementCount} />
      </ErrorBoundary>
      <div className="space-y-2">
        <label
          className="text-xs font-semibold uppercase tracking-wide text-ink-500"
          htmlFor="design-explanation"
        >
          Anything you want to add
        </label>
        <Textarea
          id="design-explanation"
          value={explanation}
          onChange={(e) => setExplanation(e.target.value)}
          placeholder="A sentence or two is fine…"
          disabled={submitting}
        />
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs text-ink-500">{elementCount} board elements</p>
          <Button
            onClick={handleSubmit}
            disabled={submitting || (elementCount === 0 && !explanation.trim())}
          >
            {submitting ? 'Sending…' : 'Submit'}
          </Button>
        </div>
      </div>
    </div>
  )
}
