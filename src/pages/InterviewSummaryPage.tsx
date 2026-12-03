import { ArrowLeft, RotateCcw } from 'lucide-react'
import { motion } from 'framer-motion'
import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useInterviewStore } from '@/store/interviewStore'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'

export function InterviewSummaryPage() {
  const navigate = useNavigate()
  const sessionStatus = useInterviewStore((s) => s.sessionStatus)
  const summary = useInterviewStore((s) => s.summary)
  const resetInterview = useInterviewStore((s) => s.resetInterview)

  useEffect(() => {
    if (sessionStatus !== 'completed' || !summary) {
      navigate('/')
    }
  }, [sessionStatus, summary, navigate])

  if (!summary) return null

  return (
    <div className="min-h-screen">
      <header className="border-b border-white/10 bg-stage text-on-stage">
        <div className="mx-auto flex max-w-3xl items-baseline justify-between px-5 py-3">
          <div className="flex items-baseline gap-3">
            <p className="text-sm font-semibold tracking-tight">Hireanex</p>
            <p className="text-xs text-on-stage-muted">Done</p>
          </div>
          <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-on-stage-muted">
            Sample write-up
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-8 px-5 py-12">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
          <h1 className="text-3xl font-semibold tracking-tight text-ink-950 sm:text-4xl">
            Interview notes
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-ink-500">
            {summary.closingMessage}
          </p>
        </motion.div>

        <dl className="grid gap-4 border-y border-border py-5 sm:grid-cols-3">
          <div>
            <dt className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-400">Role</dt>
            <dd className="mt-1 text-sm text-ink-800">{summary.jobTitle}</dd>
          </div>
          <div>
            <dt className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-400">Company</dt>
            <dd className="mt-1 text-sm text-ink-800">{summary.companyName}</dd>
          </div>
          <div>
            <dt className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-400">Questions</dt>
            <dd className="mt-1 text-sm text-ink-800">{summary.questionsCompleted}</dd>
          </div>
        </dl>

        <section className="space-y-3">
          <h2 className="text-[11px] font-medium uppercase tracking-[0.14em] text-ink-400">
            What you did
          </h2>
          {summary.activitiesCompleted.length === 0 ? (
            <p className="text-sm text-ink-500">Nothing submitted.</p>
          ) : (
            <ul className="space-y-1 text-sm text-ink-700">
              {summary.activitiesCompleted.map((activity) => (
                <li key={activity}>— {activity}</li>
              ))}
            </ul>
          )}
        </section>

        <section className="space-y-4">
          <h2 className="text-[11px] font-medium uppercase tracking-[0.14em] text-ink-400">
            Notes
          </h2>
          {summary.categories.map((category) => (
            <div key={category.name} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm text-ink-800">{category.name}</p>
                <p className="text-xs text-ink-400">{category.score}/100</p>
              </div>
              <Progress value={category.score} />
              <p className="text-xs text-ink-500">{category.note}</p>
            </div>
          ))}
        </section>

        <div className="grid gap-6 sm:grid-cols-2">
          <section>
            <h2 className="mb-2 text-[11px] font-medium uppercase tracking-[0.14em] text-ink-400">
              What went well
            </h2>
            <ul className="space-y-1.5 text-sm text-ink-700">
              {summary.strengths.map((item) => (
                <li key={item}>— {item}</li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="mb-2 text-[11px] font-medium uppercase tracking-[0.14em] text-ink-400">
              What to work on
            </h2>
            <ul className="space-y-1.5 text-sm text-ink-700">
              {summary.improvements.map((item) => (
                <li key={item}>— {item}</li>
              ))}
            </ul>
          </section>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button
            variant="outline"
            onClick={() => {
              resetInterview()
              navigate('/')
            }}
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
          <Button
            onClick={() => {
              resetInterview()
              useInterviewStore.getState().goToPreparation()
              navigate('/prepare')
            }}
          >
            <RotateCcw className="h-4 w-4" />
            Start again
          </Button>
        </div>
      </main>
    </div>
  )
}
